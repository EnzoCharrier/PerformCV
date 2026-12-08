// Ce fichier contient LA fonction qui parle au serveur.
// Les composants ne font jamais de "fetch" eux-mêmes : ils passent par ici.
// Avantage : le jeton et la gestion des erreurs sont écrits une seule fois.

import { lireJeton } from './session.js';

// Grâce au proxy de Vite, "/api" est redirigé vers le serveur Node
const ADRESSE_API = '/api';

// Exemple : appelerApi('/auth/login', { method: 'POST', corps: { email, motDePasse } })
// Pour envoyer un fichier, "corps" est un FormData : appelerApi('/cv/me/photo', { method: 'PUT', corps: donnees })
export async function appelerApi(chemin, options = {}) {
  const jeton = lireJeton();

  // Un FormData (fichier) ne s'envoie pas en JSON : le navigateur fixe lui-même
  // le Content-Type, avec le séparateur dont le serveur a besoin pour lire le fichier.
  const envoieUnFichier = options.corps instanceof FormData;

  let corpsEnvoye;
  if (!options.corps) {
    corpsEnvoye = undefined;
  } else if (envoieUnFichier) {
    corpsEnvoye = options.corps;
  } else {
    corpsEnvoye = JSON.stringify(options.corps);
  }

  let reponse;
  try {
    reponse = await fetch(ADRESSE_API + chemin, {
      method: options.method || 'GET',
      headers: {
        ...(!envoieUnFichier && { 'Content-Type': 'application/json' }),
        // Si on est connecté, on joint le jeton à la requête
        ...(jeton && { Authorization: `Bearer ${jeton}` }),
      },
      body: corpsEnvoye,
    });
  } catch (erreur) {
    // fetch échoue seulement si le serveur est injoignable
    throw new Error('Le serveur est injoignable, réessayez plus tard');
  }

  // Le serveur répond en JSON. Si ce n'est pas le cas (réponse vide, code 204), on obtient null.
  const donnees = await reponse.json().catch(() => null);

  // Les codes 400, 401, 409... : on transforme la réponse en erreur.
  // Le serveur envoie toujours le message dans le champ "error".
  if (!reponse.ok) {
    const erreur = new Error(donnees?.error || `Erreur du serveur (code ${reponse.status})`);
    erreur.statut = reponse.status; // 401, 403, 404...
    throw erreur;
  }

  return donnees;
}