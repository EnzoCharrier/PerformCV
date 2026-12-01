// POST /api/auth/register : créer un compte étudiant
// POST /api/auth/login :  se connecter
// GET  /api/auth/me : récupérer son propre profil

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { baseDeDonnees } from './baseDeDonnees.js';
import { verifierConnexion } from './controleAcces.js';

const routeur = Router();

// Anti force brute : 10 tentatives de connexion maximum
// par adresse IP toutes les 15 minutes(en miliseconde )
const limiteTentativesConnexion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: 'Trop de tentatives, réessayez plus tard' },
});

// Crée le token qui prouve que l'utilisateur est connecté.
// Il contient son id de l'util en db et son rôle, il expire au bout de 2 heures.
function creerJetonConnexion(utilisateur) {
  const informationsDuJeton = { id: utilisateur.id, role: utilisateur.role };

  return jwt.sign(informationsDuJeton, process.env.JWT_SECRET, { // signe le token avec JWT_SECRET du .env
    expiresIn: '2h',
  });
}

// Retire le mot de passe (même haché) avant d'envoyer l'utilisateur au client
function retirerMotDePasse(utilisateur) {
  const { motDePasse, ...utilisateurSansMotDePasse } = utilisateur; // le mot de passe est enregistré dans la variable motDePass
  return utilisateurSansMotDePasse;
}

// Vérifie que la valeur est un string et qu'il n'est pas vide
function estTexteNonVide(valeur) {
  return typeof valeur === 'string' && valeur.trim() !== '';
}

// Inscription 
routeur.post('/register', async (req, res) => { // asynchrone pour eviter de ralentir l'execution du programme
  // Données envoyées par le formulaire d'inscription
  const { nom, prenom, email, motDePasse, classe, anneeBTS } = req.body;

  // Vérif des données reçues
  const lesDonneesSontValides =
    estTexteNonVide(nom) &&
    estTexteNonVide(prenom) &&
    estTexteNonVide(email) &&
    estTexteNonVide(classe) &&
    typeof motDePasse === 'string' &&
    motDePasse.length >= 8 &&
    motDePasse.length <= 72 && // 72 = longueur maximale acceptée par bcrypt
    [1, 2].includes(anneeBTS); // L'année de BTS ne peut être que 1 ou 2

  if (!lesDonneesSontValides) {
    return res.status(400).json({ error: 'Données invalides' });
  }

  try {
    // Création de l'util dans la base
    const nouvelUtilisateur = await baseDeDonnees.utilisateur.create({ // await utilisé pour attendre une promesse de connexion a la bdd
      data: {
        nom: nom.trim(), // trim() sert a retirer les espaces en début et fin de phrase
        prenom: prenom.trim(),
        email: email.trim().toLowerCase(), // toLowerCase() permet de mettre le texte en minuscule"MAIL@TEST.FR" = "mail@test.fr"
        classe: classe.trim(),
        anneeBTS,
        motDePasse: await bcrypt.hash(motDePasse, 12), // hash le mdp
        role: 'ETUDIANT', // toujours étudiant, le client ne choisit jamais son rôle
      },
    });

    // On renvoie le token (utilisateur connecté d'office) et son profil
    res.status(201).json({
      token: creerJetonConnexion(nouvelUtilisateur),
      user: retirerMotDePasse(nouvelUtilisateur),
    });
  } catch (erreur) {
    // P2002 est le code Prisma si la valeur existe déja (le mail)
    if (erreur.code === 'P2002') {
      return res.status(409).json({ error: 'Email déjà utilisé' });
    }

    // Si autre erreur throw un code 500
    throw erreur;
  }
});

// Connexion
routeur.post('/login', limiteTentativesConnexion, async (req, res) => {
  const { email, motDePasse } = req.body;

  // Vérif des données
  if (!estTexteNonVide(email) || !estTexteNonVide(motDePasse)) {
    return res.status(400).json({ error: 'Données invalides' });
  }

  // Recherche de l'util en fonction de l'email
  const utilisateur = await baseDeDonnees.utilisateur.findUnique({ // return un utilisateur en fonction de son mail
    where: { email: email.trim().toLowerCase() },
  });

  // Comparaison du mdp saisi avec le mdp en base
  const motDePasseCorrect =
    utilisateur && (await bcrypt.compare(motDePasse, utilisateur.motDePasse)); // comme le mdp est hashé on hash le mdp saisi et on le compare avec celui en base

  // renvoie une erreur si le mail ou le mdp est incorrect
  if (!motDePasseCorrect) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  }

  // Connexion réussie : on renvoie le token et le profil utilisateur
  res.json({
    token: creerJetonConnexion(utilisateur),
    user: retirerMotDePasse(utilisateur),
  });
});

// Profil de l'utilisateur
// verifierConnexion s'exécute avant 
routeur.get('/me', verifierConnexion, async (req, res) => {
  const utilisateur = await baseDeDonnees.utilisateur.findUnique({
    where: { id: req.utilisateurConnecte.id },
  });

  // si utilisateur n'existe pas et que le token est bon renvoie une erreur
  if (!utilisateur) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  res.json(retirerMotDePasse(utilisateur));
});

export default routeur;