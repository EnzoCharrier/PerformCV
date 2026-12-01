/* Routes du CV :
   GET /api/cv/me : le CV complet
   PUT /api/cv/me : modifier le titre et la visibilité du CV
   GET /api/cv : liste de tous les CV (pour l'admin)
   GET /api/cv/:id : un CV en détail, (pour l'admin)
*/

import { Router } from 'express';
import { baseDeDonnees } from './baseDeDonnees.js';
import { verifierConnexion, verifierRole } from './controleAcces.js';
import { trouverOuCreerCv } from './monCv.js';
import { estTexteCourt } from './validation.js';

const routeur = Router();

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
  });

  res.json(cv);
});

routeur.put('/me', verifierRole('ETUDIANT'), async (req, res) => {
  const { titre, visible } = req.body;

  if (!estTexteCourt(titre, 150) || typeof visible !== 'boolean') {
    return res.status(400).json({ error: 'Données invalides' });
  }

  const cv = await trouverOuCreerCv(req.utilisateurConnecte.id);
  if (!cv) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  const cvModifie = await baseDeDonnees.cV.update({
    where: { id: cv.id },
    data: { titre: titre.trim(), visible },
  });

  res.json(cvModifie);
});

// liste des cv pour l'admin 
routeur.get('/', verifierRole('ADMIN'), async (req, res) => {
  const listeDesCv = await baseDeDonnees.cV.findMany({ // retourne tout les CV de la bdd
    orderBy: { dateModification: 'desc' },
    include: { etudiant: champsEtudiant },
  });

  res.json(listeDesCv);
});

// affiche du cv pour l'admin 
// Cette route est après "/me" : sinon Express croirait que "me" est un identifiant
routeur.get('/:id', verifierRole('ADMIN'), async (req, res) => {
  const identifiantCv = Number(req.params.id);

  if (!Number.isInteger(identifiantCv)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  const cv = await baseDeDonnees.cV.findUnique({
    where: { id: identifiantCv },
    include: { ...contenuDuCv, commentaires: true },
  });

  if (!cv) {
    return res.status(404).json({ error: 'CV introuvable' });
  }

  res.json(cv);
});

export default routeur;