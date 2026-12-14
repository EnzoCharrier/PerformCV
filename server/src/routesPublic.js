/* Routes publiques : accessibles à tout le monde, sans être connecté.
   GET /api/public/cv      : la liste des CV que leurs auteurs ont rendus publics
   GET /api/public/cv/:id  : un CV public en détail
   Un CV non public n'existe pas pour ces routes (erreur 404).
   Les adresses e-mail ne sont JAMAIS envoyées ici, ni les commentaires.
*/

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { baseDeDonnees } from './baseDeDonnees.js';

const routeur = Router();

// Anti-aspiration : 200 requêtes maximum par adresse IP toutes les 15 minutes
const limiteRequetes = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  message: { error: 'Trop de requêtes, réessayez plus tard' },
});

routeur.use(limiteRequetes);

// Les seules informations de l'étudiant visibles publiquement : pas d'e-mail
const champsEtudiantPublic = {
  select: { id: true, nom: true, prenom: true, classe: true, anneeBTS: true },
};

// Liste des CV publics
routeur.get('/cv', async (req, res) => {
  const listeDesCv = await baseDeDonnees.cV.findMany({
    where: { visible: true },
    orderBy: { dateModification: 'desc' },
    include: { etudiant: champsEtudiantPublic },
    // La liste a besoin de la photo, mais pas de la personnalisation
    omit: { photo: false, personnalisation: true },
  });

  res.json(listeDesCv);
});

// Un CV public en détail
routeur.get('/cv/:id', async (req, res) => {
  const identifiantCv = Number(req.params.id);

  if (!Number.isInteger(identifiantCv)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  const cv = await baseDeDonnees.cV.findUnique({
    where: { id: identifiantCv },
    include: {
      etudiant: champsEtudiantPublic,
      experiences: { orderBy: { dateDebut: 'desc' } }, // les plus récentes d'abord
      formations: { orderBy: { anneeObtention: 'desc' } },
      competences: true,
    },
    omit: { photo: false },
  });

  // Un CV non public est introuvable pour le public
  if (!cv || !cv.visible) {
    return res.status(404).json({ error: 'CV introuvable' });
  }

  res.json(cv);
});

export default routeur;
