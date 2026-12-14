/* Routes d'administration (réservées au rôle ADMIN) :
   GET    /api/admin/utilisateurs           : tous les utilisateurs, avec l'état de leur CV
   PATCH  /api/admin/utilisateurs/:id/role  : changer le rôle d'un utilisateur
   DELETE /api/admin/utilisateurs/:id       : supprimer un utilisateur (et son CV)
   La gestion des CV (liste, visibilité, suppression) est dans routesCV.js.
*/

import { Router } from 'express';
import { baseDeDonnees } from './baseDeDonnees.js';
import { verifierConnexion, verifierRole } from './controleAcces.js';

const routeur = Router();

// Toutes les routes de ce fichier exigent d'être connecté ET administrateur
routeur.use(verifierConnexion, verifierRole('ADMIN'));

const ROLES_AUTORISES = ['ETUDIANT', 'ADMIN'];

// Lit l'identifiant dans l'adresse. Renvoie null si ce n'est pas un entier.
function lireIdentifiant(req) {
  const identifiant = Number(req.params.id);
  return Number.isInteger(identifiant) ? identifiant : null;
}

// Liste des utilisateurs (sans mot de passe)
routeur.get('/utilisateurs', async (req, res) => {
  const utilisateurs = await baseDeDonnees.utilisateur.findMany({
    orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      classe: true,
      anneeBTS: true,
      role: true,
    },
  });

  // On cherche les CV à part, puis on les rattache à leur auteur
  const listeDesCv = await baseDeDonnees.cV.findMany({
    select: { id: true, idEtudiant: true, visible: true },
  });
  const cvParEtudiant = new Map(listeDesCv.map((cv) => [cv.idEtudiant, cv]));

  res.json(
    utilisateurs.map((utilisateur) => ({
      ...utilisateur,
      cv: cvParEtudiant.get(utilisateur.id) || null,
    })),
  );
});

// Changer le rôle d'un utilisateur
routeur.patch('/utilisateurs/:id/role', async (req, res) => {
  const identifiant = lireIdentifiant(req);
  const { role } = req.body;

  if (identifiant === null || !ROLES_AUTORISES.includes(role)) {
    return res.status(400).json({ error: 'Données invalides' });
  }

  // Évite qu'un admin se retire lui-même ses droits (et que plus personne ne puisse administrer)
  if (identifiant === req.utilisateurConnecte.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas modifier votre propre rôle' });
  }

  try {
    await baseDeDonnees.utilisateur.update({ where: { id: identifiant }, data: { role } });
  } catch (erreur) {
    // P2025 : aucun utilisateur avec cet identifiant
    if (erreur.code === 'P2025') {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }
    throw erreur;
  }

  res.status(204).end();
});

// Supprimer un utilisateur : son CV et ses sections sont supprimés avec lui
// (grâce à onDelete: Cascade dans schema.prisma)
routeur.delete('/utilisateurs/:id', async (req, res) => {
  const identifiant = lireIdentifiant(req);

  if (identifiant === null) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  if (identifiant === req.utilisateurConnecte.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
  }

  try {
    await baseDeDonnees.utilisateur.delete({ where: { id: identifiant } });
  } catch (erreur) {
    if (erreur.code === 'P2025') {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }
    // P2003 : des données liées empêchent la suppression (onDelete: Cascade manquant)
    if (erreur.code === 'P2003') {
      return res.status(409).json({ error: 'Suppression impossible : des données sont liées à ce compte' });
    }
    throw erreur;
  }

  res.status(204).end();
});

export default routeur;
