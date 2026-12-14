/* Routes du CV :
   GET /api/cv/me : le CV complet
   PUT /api/cv/me : modifier le titre, la visibilité et le thème du CV
   PUT /api/cv/me/personnalisation : couleurs par thème et emplacement des sections
   PUT /api/cv/me/photo : envoyer la photo (recadrée et compressée par le serveur)
   DELETE /api/cv/me/photo : retirer la photo
   GET /api/cv : liste de tous les CV, publics ou non (pour l'admin)
   GET /api/cv/:id : un CV en détail (pour l'admin)
   (les CV publics, pour tout le monde, sont dans routesPublic.js)
   PATCH /api/cv/:id/visibilite : rendre un CV public ou non (pour l'admin)
   DELETE /api/cv/:id : supprimer un CV (pour l'admin)
*/

import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { baseDeDonnees } from './baseDeDonnees.js';
import { verifierConnexion, verifierRole } from './controleAcces.js';
import { trouverOuCreerCv } from './monCv.js';
import { estTexteCourt } from './validation.js';

const routeur = Router();

// Doit être la même liste que THEMES dans le front (lib/themesCv.js)
const THEMES_AUTORISES = ['classique', 'lateral', 'moderne', 'sobre', 'elegant'];
const SECTIONS_AUTORISEES = ['contact', 'competences', 'experiences', 'formations'];
const CLES_COULEURS = ['accent', 'entete', 'colonne'];

// Une couleur doit avoir la forme #rrggbb
function estCouleurValide(valeur) {
  return typeof valeur === 'string' && /^#[0-9a-fA-F]{6}$/.test(valeur);
}

// Vérifie les données reçues. Renvoie les données nettoyées, ou null si invalides.
function lirePersonnalisation(corps = {}) {
  const { couleurs, disposition } = corps;

  // Couleurs : { classique: { accent, entete, colonne }, lateral: {...}, ... }
  const couleursValides = {};
  if (couleurs) {
    if (typeof couleurs !== 'object') return null;

    for (const theme of Object.keys(couleurs)) {
      if (!THEMES_AUTORISES.includes(theme)) return null;

      couleursValides[theme] = {};
      for (const cle of CLES_COULEURS) {
        const valeur = couleurs[theme]?.[cle];
        if (valeur === undefined) continue;
        if (!estCouleurValide(valeur)) return null;
        couleursValides[theme][cle] = valeur;
      }
    }
  }

  // Disposition : chaque section doit apparaître une fois et une seule
  let dispositionValide = null;
  if (disposition) {
    const { lateral, principal } = disposition;
    if (!Array.isArray(lateral) || !Array.isArray(principal)) return null;

    const toutes = [...lateral, ...principal];
    const estComplete =
      toutes.length === SECTIONS_AUTORISEES.length &&
      SECTIONS_AUTORISEES.every((section) => toutes.includes(section));
    if (!estComplete) return null;

    dispositionValide = { lateral, principal };
  }

  return { couleurs: couleursValides, disposition: dispositionValide };
}

// Les fichiers reçus restent en mémoire, 5 Mo maximum (la photo est réduite ensuite)
const recevoirPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

// Toutes les routes exigent d'être connecté
routeur.use(verifierConnexion);

// Informations de l'étudiant jointes au CV.
// choisit les champs un par un sans le mod de passe.
const champsEtudiant = {
  select: { id: true, nom: true, prenom: true, email: true, classe: true, anneeBTS: true },
};

// Tout ce qu'y est joint aux cv et trie automatique 
const contenuDuCv = {
  etudiant: champsEtudiant,
  modele: true,
  experiences: { orderBy: { dateDebut: 'desc' } }, // les plus récentes d'abord
  formations: { orderBy: { anneeObtention: 'desc' } },
  competences: true,
};

// CV
routeur.get('/me', verifierRole('ETUDIANT'), async (req, res) => {
  const idEtudiant = req.utilisateurConnecte.id;

  // Recupère ou crée le Cv
  const cvExistant = await trouverOuCreerCv(idEtudiant);
  if (!cvExistant) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  const cv = await baseDeDonnees.cV.findUnique({
    where: { idEtudiant },
    include: contenuDuCv,
    omit: { photo: false }, // la photo n'est chargée que quand on la demande
  });

  res.json(cv);
});

routeur.put('/me', verifierRole('ETUDIANT'), async (req, res) => {
  const { titre, visible, theme } = req.body;

  if (
    !estTexteCourt(titre, 150) ||
    typeof visible !== 'boolean' ||
    !THEMES_AUTORISES.includes(theme)
  ) {
    return res.status(400).json({ error: 'Données invalides' });
  }

  const cv = await trouverOuCreerCv(req.utilisateurConnecte.id);
  if (!cv) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  const cvModifie = await baseDeDonnees.cV.update({
    where: { id: cv.id },
    data: { titre: titre.trim(), visible, theme },
  });

  res.json(cvModifie);
});

routeur.put('/me/personnalisation', verifierRole('ETUDIANT'), async (req, res) => {
  const personnalisation = lirePersonnalisation(req.body);
  if (!personnalisation) {
    return res.status(400).json({ error: 'Données invalides' });
  }

  const cv = await trouverOuCreerCv(req.utilisateurConnecte.id);
  if (!cv) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  const cvModifie = await baseDeDonnees.cV.update({
    where: { id: cv.id },
    data: { personnalisation },
  });

  res.json(cvModifie);
});

// Envoi de la photo
routeur.put(
  '/me/photo',
  verifierRole('ETUDIANT'),
  (req, res, next) => {
    // multer renvoie une erreur si le fichier est trop lourd : on la transforme en réponse claire
    recevoirPhoto.single('photo')(req, res, (erreur) => {
      if (erreur) {
        return res.status(400).json({ error: 'Fichier invalide ou trop lourd (5 Mo maximum)' });
      }
      next();
    });
  },
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucune image reçue' });
    }

    // sharp relit l'image : un fichier qui n'est pas une vraie image est refusé
    let image;
    try {
      image = await sharp(req.file.buffer, { limitInputPixels: 24_000_000 })
        .rotate() // applique l'orientation du téléphone, puis efface les données cachées (EXIF, GPS...)
        .resize(300, 300, { fit: 'cover' }) // carré de 300 x 300, recadré au centre
        .webp({ quality: 80 })
        .toBuffer();
    } catch (erreur) {
      return res.status(400).json({ error: 'Image illisible' });
    }

    const cv = await trouverOuCreerCv(req.utilisateurConnecte.id);
    if (!cv) {
      return res.status(401).json({ error: 'Utilisateur introuvable' });
    }

    // On stocke l'image sous forme de texte, directement utilisable dans <img src="...">
    const photo = `data:image/webp;base64,${image.toString('base64')}`;
    await baseDeDonnees.cV.update({ where: { id: cv.id }, data: { photo } });

    res.status(204).end();
  },
);

// Suppression de la photo
routeur.delete('/me/photo', verifierRole('ETUDIANT'), async (req, res) => {
  const cv = await trouverOuCreerCv(req.utilisateurConnecte.id);
  if (!cv) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  await baseDeDonnees.cV.update({ where: { id: cv.id }, data: { photo: null } });
  res.status(204).end();
});

// Liste de tous les CV, publics ou non (admin).
// Les visiteurs et les autres utilisateurs passent par /api/public/cv (routesPublic.js).
routeur.get('/', verifierRole('ADMIN'), async (req, res) => {
  const listeDesCv = await baseDeDonnees.cV.findMany({
    orderBy: { dateModification: 'desc' },
    include: { etudiant: champsEtudiant },
    // La liste a besoin de la photo, mais pas de la personnalisation
    omit: { photo: false, personnalisation: true },
  });

  res.json(listeDesCv);
});

// Un CV en détail, public ou non (admin)
// Cette route est après "/me" : sinon Express croirait que "me" est un identifiant
routeur.get('/:id', verifierRole('ADMIN'), async (req, res) => {
  const identifiantCv = Number(req.params.id);

  if (!Number.isInteger(identifiantCv)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  const cv = await baseDeDonnees.cV.findUnique({
    where: { id: identifiantCv },
    include: { ...contenuDuCv, commentaires: true },
    omit: { photo: false },
  });

  if (!cv) {
    return res.status(404).json({ error: 'CV introuvable' });
  }

  res.json(cv);
});

// L'admin rend un CV public ou non public
routeur.patch('/:id/visibilite', verifierRole('ADMIN'), async (req, res) => {
  const identifiantCv = Number(req.params.id);
  const { visible } = req.body;

  if (!Number.isInteger(identifiantCv) || typeof visible !== 'boolean') {
    return res.status(400).json({ error: 'Données invalides' });
  }

  try {
    await baseDeDonnees.cV.update({ where: { id: identifiantCv }, data: { visible } });
  } catch (erreur) {
    // P2025 : aucun CV avec cet identifiant
    if (erreur.code === 'P2025') {
      return res.status(404).json({ error: 'CV introuvable' });
    }
    throw erreur;
  }

  res.status(204).end();
});

// L'admin supprime un CV (ses sections sont supprimées avec lui grâce à onDelete: Cascade).
// Le compte de l'étudiant reste : un CV vide sera recréé à sa prochaine visite.
routeur.delete('/:id', verifierRole('ADMIN'), async (req, res) => {
  const identifiantCv = Number(req.params.id);

  if (!Number.isInteger(identifiantCv)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  try {
    await baseDeDonnees.cV.delete({ where: { id: identifiantCv } });
  } catch (erreur) {
    if (erreur.code === 'P2025') {
      return res.status(404).json({ error: 'CV introuvable' });
    }
    // P2003 : des données liées empêchent la suppression (onDelete: Cascade manquant)
    if (erreur.code === 'P2003') {
      return res.status(409).json({ error: 'Suppression impossible : des données sont liées à ce CV' });
    }
    throw erreur;
  }

  res.status(204).end();
});

export default routeur;
