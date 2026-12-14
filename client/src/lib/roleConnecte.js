// Dit qui est la personne qui visite le site.
// Les pages publiques (liste des CV) s'adaptent : un visiteur, un étudiant ou un admin
// n'y voient pas la même chose.

import { appelerApi } from './api.js';
import { lireJeton } from './session.js';

// Renvoie le rôle de la personne connectée ('ETUDIANT' ou 'ADMIN'),
// ou null si personne n'est connecté (ou si la connexion a expiré).
export async function lireRoleConnecte() {
  if (!lireJeton()) return null;

  try {
    const utilisateur = await appelerApi('/auth/me');
    return utilisateur.role;
  } catch (erreur) {
    return null;
  }
}
