/* Routes des trois sections du CV :
   /api/cv/me/experiences
   /api/cv/me/formations
   /api/cv/me/competences
*/

import { Router } from 'express';
import { baseDeDonnees } from './baseDeDonnees.js';
import { verifierConnexion, verifierRole } from './controleAcces.js';
import { chargerMonCv } from './monCv.js';
import { estTexteCourt, estDateValide } from './validation.js';

// ---------- VÉRIFICATION DES DONNÉES ----------
// Chaque fonction renvoie les données nettoyées, ou null si elles sont invalides.

function lireExperience(corps = {}) {
  const { poste, entreprise, dateDebut, dateFin, description } = corps;

  if (!estTexteCourt(poste, 100)) return null;
  if (!estTexteCourt(entreprise, 100)) return null;
  if (!estDateValide(dateDebut)) return null;

  // dateFin vide = poste en cours
  if (dateFin && !estDateValide(dateFin)) return null;
  if (dateFin && Date.parse(dateFin) < Date.parse(dateDebut)) return null;

  if (description && (typeof description !== 'string' || description.length > 2000)) return null;

  return {
    poste: poste.trim(),
    entreprise: entreprise.trim(),
    dateDebut: new Date(dateDebut),
    dateFin: dateFin ? new Date(dateFin) : null,
    description: description ? description.trim() : null,
  };
}

function lireFormation(corps = {}) {
  const { diplome, etablissement, anneeObtention } = corps;

  if (!estTexteCourt(diplome, 150)) return null;
  if (!estTexteCourt(etablissement, 150)) return null;

  // L'année est facultative (formation en cours)
  const anneeFournie = anneeObtention !== null && anneeObtention !== undefined;
  if (anneeFournie) {
    const anneeValide =
      Number.isInteger(anneeObtention) && anneeObtention >= 1950 && anneeObtention <= 2100;
    if (!anneeValide) return null;
  }

  return {
    diplome: diplome.trim(),
    etablissement: etablissement.trim(),
    anneeObtention: anneeFournie ? anneeObtention : null,
  };
}

const NIVEAUX_AUTORISES = ['Débutant', 'Intermédiaire', 'Avancé'];

function lireCompetence(corps = {}) {
  const { nom, niveau } = corps;

  if (!estTexteCourt(nom, 100)) return null;
  if (niveau && !NIVEAUX_AUTORISES.includes(niveau)) return null;

  return { nom: nom.trim(), niveau: niveau || null };
}

// ---------- FABRIQUE DE ROUTES ----------
// nomDuModele : le nom de la table côté Prisma ("experience", "formation", "competence")
// lireDonnees : la fonction de vérification de la section
function creerRoutesSection(nomDuModele, lireDonnees) {
  const routeur = Router();
  const table = baseDeDonnees[nomDuModele];

  // Lit l'identifiant de la ligne dans l'adresse. Renvoie null si ce n'est pas un entier.
  function lireIdLigne(req) {
    const idLigne = Number(req.params.idLigne);
    return Number.isInteger(idLigne) ? idLigne : null;
  }

  // Ajouter une ligne
  routeur.post('/', async (req, res) => {
    const donnees = lireDonnees(req.body);
    if (!donnees) {
      return res.status(400).json({ error: 'Données invalides' });
    }

    // idCV vient du CV de l'utilisateur connecté, jamais du client
    const ligne = await table.create({ data: { ...donnees, idCV: req.cv.id } });
    res.status(201).json(ligne);
  });

  // Modifier une ligne
  routeur.put('/:idLigne', async (req, res) => {
    const idLigne = lireIdLigne(req);
    const donnees = lireDonnees(req.body);
    if (idLigne === null || !donnees) {
      return res.status(400).json({ error: 'Données invalides' });
    }

    // "where" contient aussi idCV : impossible de modifier la ligne d'un autre CV
    const resultat = await table.updateMany({
      where: { id: idLigne, idCV: req.cv.id },
      data: donnees,
    });

    if (resultat.count === 0) {
      return res.status(404).json({ error: 'Élément introuvable' });
    }
    res.status(204).end();
  });

  // Supprimer une ligne
  routeur.delete('/:idLigne', async (req, res) => {
    const idLigne = lireIdLigne(req);
    if (idLigne === null) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const resultat = await table.deleteMany({
      where: { id: idLigne, idCV: req.cv.id },
    });

    if (resultat.count === 0) {
      return res.status(404).json({ error: 'Élément introuvable' });
    }
    res.status(204).end();
  });

  return routeur;
}

// ---------- BRANCHEMENT ----------
const routeur = Router();

// Les trois gardiens s'appliquent à chaque section :
// connecté -> étudiant -> son CV chargé dans req.cv
const gardiens = [verifierConnexion, verifierRole('ETUDIANT'), chargerMonCv];

routeur.use('/experiences', ...gardiens, creerRoutesSection('experience', lireExperience));
routeur.use('/formations', ...gardiens, creerRoutesSection('formation', lireFormation));
routeur.use('/competences', ...gardiens, creerRoutesSection('competence', lireCompetence));

export default routeur;