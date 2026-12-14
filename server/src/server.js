// Point d'entrée : c'est ce fichier qu'on lance avec "npm run dev".
// Il configure le serveur Express et branche les routes.

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routesAuthentification from './routesAuthentification.js';
import routesCV from './routesCV.js';
import routesSections from './routesSections.js';
import routesAdmin from './routesAdmin.js';
import routesPublic from './routesPublic.js';

// Le serveur refuse de démarrer sans clé secrète pour signer les jetons
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET manquant dans le fichier .env');
  process.exit(1);
}

const application = express();

// ---------- 1. RÉGLAGES GÉNÉRAUX ----------
// Ils doivent venir AVANT les routes : Express lit ce fichier de haut en bas.

// Ajoute des en-têtes HTTP de sécurité
application.use(helmet());

// N'autorise que le site React (CLIENT_URL) à appeler cette API
application.use(cors({ origin: process.env.CLIENT_URL }));

// Permet de lire le JSON envoyé par le client, avec une taille maximale
application.use(express.json({ limit: '10kb' }));

// ---------- 2. ROUTES ----------

// Route de test : sert à vérifier que le serveur fonctionne
application.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

application.use('/api/auth', routesAuthentification);

// Les sections (/api/cv/me/experiences...) AVANT le CV (/api/cv/me),
// sinon Express s'arrête à la route la plus générale
application.use('/api/cv/me', routesSections);
application.use('/api/cv', routesCV);
application.use('/api/admin', routesAdmin);
application.use('/api/public', routesPublic);

// ---------- 3. ERREURS ----------
// Dernier filet de sécurité : on ne montre jamais les détails d'une erreur au client
application.use((erreur, req, res, next) => {
  console.error(erreur);
  res.status(500).json({ error: 'Erreur serveur' });
});

// ---------- DÉMARRAGE ----------
const port = process.env.PORT || 3000;

application.listen(port, () => {
  console.log(`API disponible sur http://localhost:${port}`);
});