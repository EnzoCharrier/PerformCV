// CV de l'étudiant connecté
// CV créé par défaut sur le site

import { baseDeDonnees } from './baseDeDonnees.js';

// Cherche le CV de l'étudiant on le crée si il n'existe pas.
export async function trouverOuCreerCv(idEtudiant) {
  const cvExistant = await baseDeDonnees.cV.findUnique({ where: { idEtudiant: idEtudiant } }); // cherche si le cv existe avec le clé etrangère idEtudiant
  if (cvExistant) {
    return cvExistant; // si le cv existe on le retourne 
  }

  const etudiant = await baseDeDonnees.utilisateur.findUnique({ where: { id: idEtudiant } });
  if (!etudiant) {
    return null; // on vérifie que l'étudiant existe si non on retourne null
  }

  try {
    // si l'etudiant existe et n'a pas de CV on lui en crée un par défaut  
    return await baseDeDonnees.cV.create({
      data: { titre: `CV de ${etudiant.prenom} ${etudiant.nom}`, idEtudiant },
    });
  } catch (erreur) {
    // code PRISMA au cas ou React crée deux fois le meme CV
    if (erreur.code === 'P2002') {
      return baseDeDonnees.cV.findUnique({ where: { idEtudiant } });
    }
    throw erreur;
  }
}

// middleware qui charge le CV de l'étudiant connecté et le stocke dans req.cv
// id vient du token pas le json
export async function chargerMonCv(req, res, next) {
  const cv = await trouverOuCreerCv(req.utilisateurConnecte.id);

  if (!cv) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  req.cv = cv;
  next();
}