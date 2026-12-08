// COnnexion a la BDD

// Charge les variables du fichier .env et les stocke dans process.env
import 'dotenv/config'; 
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';


// découpe pour récupérer chaque information séparément .host .port .username etc
const adresseBaseDeDonnees = new URL(process.env.DATABASE_URL);

// L'adaptateur fait le lien entre Prisma et MariaDB
const adaptateurMariaDb = new PrismaMariaDb({
  host: adresseBaseDeDonnees.hostname, // adresse de la mariadb
  port: Number(adresseBaseDeDonnees.port), // port mariadb
  user: decodeURIComponent(adresseBaseDeDonnees.username), // le user 
  password: decodeURIComponent(adresseBaseDeDonnees.password), // le mot de passe
  database: adresseBaseDeDonnees.pathname.slice(1), // nom de la DB, enlève le "/" au début avec slice
});

// Un seul client partagé dans toute l'application une seule connexion.
export const baseDeDonnees = new PrismaClient({
  adapter: adaptateurMariaDb,
  // La photo n'est jamais chargée, sauf si une requête la demande (omit: { photo: false })
  omit: { cV: { photo: true } },
});