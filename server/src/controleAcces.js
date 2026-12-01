/* middleware qui vérifie que le client a le droit 
   d'accéder à une route. On les place devant les routes à protéger.
*/

import jwt from 'jsonwebtoken'; // biblio de token

// vérifie que l'utilisateur est connecté.
// Le client doit envoyer l'en-tête : Authorization: Bearer <token>
export function verifierConnexion(req, res, next) {
  // On récupère le token en retirant le mot "Bearer " au début
  const enteteAuthorization = req.headers.authorization || ''; // recupère l'entête 
  const jeton = enteteAuthorization.replace('Bearer ', ''); // ne garde que le token

  try {
    /* jwt.verify() vérifie que le token est encore bon sinon renvoie une erreur
      on stocke ceci dans l'objet req partagé entre tous les middlewares */
    req.utilisateurConnecte = jwt.verify(jeton, process.env.JWT_SECRET);

  
    next();
  } catch (erreur) {
    // erreur si le token n'est pas bon
    res.status(401).json({ error: 'Non connecté' });
  }
}

// middleware qui vérifie que l'utilisateur a le bon rôle(que l'utilisateur est bien un admin ou un etudiant).
// Exemple : router.get('/admin', verifierConnexion, verifierRole('ADMIN'), ...)
export function verifierRole(roleAutorise) {
  return (req, res, next) => {
    const roleDeLUtilisateur = req.utilisateurConnecte.role;

    if (roleDeLUtilisateur !== roleAutorise) {
      // Connecté, mais pas le droit d'accéder à cette route
      return res.status(403).json({ error: 'Accès interdit' });
    }

    next();
  };
}