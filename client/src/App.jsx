// Liste des pages du site et de leur adresse.
// Structure commune à toutes les pages (barre de navigation) + liste des routes.

import { useEffect, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { appelerApi } from './lib/api.js';
import { lireJeton } from './lib/session.js';
import ThemeToggle from './assets/ThemeToggle.jsx';
import PageLanding from './features/accueil/PageLanding.jsx';
import PageConnexion from './features/auth/PageConnexion.jsx';
import PageInscription from './features/auth/PageInscription.jsx';
import PageAccueil from './features/auth/PageAccueil.jsx';
import PageEditionCV from './features/cv/PageEditionCV.jsx';
import PageListeCV from './features/cv/PageListeCV.jsx';
import PageDetailCV from './features/cv/PageDetailCV.jsx';
import PageAdminUtilisateurs from './features/cv/PageAdminUtilisateurs.jsx';
import PageAide from './features/cv/PageAide.jsx';

export default function App() {
  // Rôle de la personne connectée ('ETUDIANT', 'ADMIN'), ou null si personne n'est connecté
  const [roleConnecte, setRoleConnecte] = useState(null);
  const adresseActuelle = useLocation();

  // On redemande le rôle à chaque changement de page : ainsi le menu se met à jour
  // juste après une connexion ou une déconnexion, sans recharger le site.
  useEffect(() => {
    if (!lireJeton()) {
      setRoleConnecte(null);
      return;
    }

    appelerApi('/auth/me')
      .then((utilisateur) => setRoleConnecte(utilisateur.role))
      .catch(() => setRoleConnecte(null));
  }, [adresseActuelle.pathname]);

  return (
    <div>
      {/* Link remplace <a> : la navigation se fait sans recharger la page */}
      <nav>
        <Link to="/" className="logo">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>PerformCV</span>
        </Link>

        <span className="nav__divider" aria-hidden="true"></span>

        <Link to="/">Accueil</Link>
        {/* La liste des CV publics est ouverte à tout le monde ; la gestion des utilisateurs, aux admins */}
        <Link to="/cv">CV des étudiants</Link>
        {roleConnecte === 'ETUDIANT' && <Link to="/mon-cv">Mon CV</Link>}
        {roleConnecte === 'ADMIN' && <Link to="/admin/utilisateurs">Utilisateurs</Link>}
        <Link to="/aide">Aide</Link>
        <ThemeToggle />
      </nav>

      <Routes>
        <Route path="/" element={<PageLanding />} />
        <Route path="/connexion" element={<PageConnexion />} />
        <Route path="/inscription" element={<PageInscription />} />
        <Route path="/mon-compte" element={<PageAccueil />} />
        <Route path="/mon-cv" element={<PageEditionCV />} />
        <Route path="/cv" element={<PageListeCV />} />
        <Route path="/cv/:id" element={<PageDetailCV />} />
        <Route path="/admin/utilisateurs" element={<PageAdminUtilisateurs />} />
        <Route path="/aide" element={<PageAide />} />
      </Routes>
    </div>
  );
}
