// Liste des CV du site. Cette page est ouverte à tout le monde, même sans compte.
// - Visiteurs et étudiants : les CV rendus publics, sans adresse e-mail (/api/public/cv).
// - Administrateurs : tous les CV, avec une pastille "Non public" sur ceux qui ne le sont pas.
// Ici : une recherche, un filtre par année de BTS et (admin) un filtre par visibilité.

import './ListeCV.css';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appelerApi } from '../../lib/api.js';
import { lireRoleConnecte } from '../../lib/roleConnecte.js';

export default function PageListeCV() {
  const [listeDesCv, setListeDesCv] = useState(null);
  const [estAdmin, setEstAdmin] = useState(false);
  const [messageErreur, setMessageErreur] = useState('');
  const [recherche, setRecherche] = useState('');
  const [anneeChoisie, setAnneeChoisie] = useState('');
  const [visibiliteChoisie, setVisibiliteChoisie] = useState('');

  useEffect(() => {
    async function chargerLaListe() {
      try {
        const admin = (await lireRoleConnecte()) === 'ADMIN';

        // Un admin demande la liste complète, tous les autres la liste publique
        setListeDesCv(await appelerApi(admin ? '/cv' : '/public/cv'));
        setEstAdmin(admin);
      } catch (erreur) {
        setMessageErreur(erreur.message);
      }
    }

    chargerLaListe();
  }, []);

  if (messageErreur) {
    return (
      <main className="liste-cv">
        <p role="alert">{messageErreur}</p>
      </main>
    );
  }

  if (!listeDesCv) {
    return (
      <main className="liste-cv">
        <p>Chargement...</p>
      </main>
    );
  }

  // Recherche dans le nom, la classe et le titre du CV (sans tenir compte des majuscules)
  const texteCherche = recherche.trim().toLowerCase();

  const cvAffiches = listeDesCv.filter((cv) => {
    const { prenom, nom, classe, anneeBTS } = cv.etudiant;
    const contenu = `${prenom} ${nom} ${classe} ${cv.titre}`.toLowerCase();

    const correspondALaRecherche = contenu.includes(texteCherche);
    const correspondALAnnee = anneeChoisie === '' || String(anneeBTS) === anneeChoisie;
    const correspondALaVisibilite =
      visibiliteChoisie === '' || (visibiliteChoisie === 'public') === cv.visible;

    return correspondALaRecherche && correspondALAnnee && correspondALaVisibilite;
  });

  return (
    <main className="liste-cv">
      <header className="liste-cv__entete">
        <h1>CV des étudiants</h1>
        <div className="liste-cv__entete-droite">
          <p className="liste-cv__compteur">
            {cvAffiches.length} CV sur {listeDesCv.length}
          </p>
          {estAdmin && (
            <Link to="/admin/utilisateurs" className="liste-cv__lien">Gérer les utilisateurs</Link>
          )}
        </div>
      </header>

      <div className="liste-cv__outils">
        <div>
          <label htmlFor="recherche-cv">Rechercher</label>
          <input
            id="recherche-cv"
            type="search"
            placeholder="Nom, classe, titre du CV..."
            value={recherche}
            onChange={(evenement) => setRecherche(evenement.target.value)}
          />
        </div>

        <div>
          <label htmlFor="filtre-annee">Année de BTS</label>
          <select
            id="filtre-annee"
            value={anneeChoisie}
            onChange={(evenement) => setAnneeChoisie(evenement.target.value)}
          >
            <option value="">Toutes</option>
            <option value="1">1re année</option>
            <option value="2">2e année</option>
          </select>
        </div>

        {estAdmin && (
          <div>
            <label htmlFor="filtre-visibilite">Visibilité</label>
            <select
              id="filtre-visibilite"
              value={visibiliteChoisie}
              onChange={(evenement) => setVisibiliteChoisie(evenement.target.value)}
            >
              <option value="">Tous</option>
              <option value="public">Publics</option>
              <option value="prive">Non publics</option>
            </select>
          </div>
        )}
      </div>

      {listeDesCv.length === 0 && (
        <p className="liste-cv__vide">
          {estAdmin ? "Aucun CV n'a encore été créé." : "Aucun CV public pour l'instant."}
        </p>
      )}

      {listeDesCv.length > 0 && cvAffiches.length === 0 && (
        <p className="liste-cv__vide">Aucun CV ne correspond à votre recherche.</p>
      )}

      <ul className="liste-cv__grille">
        {cvAffiches.map((cv) => {
          const { prenom, nom, classe, anneeBTS } = cv.etudiant;
          const initiales = `${prenom[0] || ''}${nom[0] || ''}`.toUpperCase();

          return (
            <li key={cv.id}>
              <Link to={`/cv/${cv.id}`} className="liste-cv__carte">
                {!cv.visible && <span className="badge badge--prive">Non public</span>}
                {cv.photo ? (
                  <img className="liste-cv__photo" src={cv.photo} alt="" />
                ) : (
                  <span className="liste-cv__initiales" aria-hidden="true">{initiales}</span>
                )}
                <span className="liste-cv__nom">{prenom} {nom}</span>
                <span className="liste-cv__titre">{cv.titre}</span>
                <span className="liste-cv__infos">{classe} - BTS année {anneeBTS}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
