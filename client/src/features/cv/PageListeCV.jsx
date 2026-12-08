// Liste des CV rendus visibles par leurs auteurs (page réservée aux enseignants).
// Le serveur ne renvoie que les CV visibles : le filtre se fait donc côté serveur.
// Ici, on ajoute seulement une recherche et un filtre par année de BTS.

import './ListeCV.css';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { appelerApi } from '../../lib/api.js';
import { supprimerJeton } from '../../lib/session.js';

export default function PageListeCV() {
  const [listeDesCv, setListeDesCv] = useState(null);
  const [messageErreur, setMessageErreur] = useState('');
  const [recherche, setRecherche] = useState('');
  const [anneeChoisie, setAnneeChoisie] = useState('');
  const naviguer = useNavigate();

  useEffect(() => {
    async function chargerLaListe() {
      try {
        setListeDesCv(await appelerApi('/cv'));
      } catch (erreur) {
        if (erreur.statut === 401) {
          // Pas de jeton, ou jeton expiré : retour à la connexion
          supprimerJeton();
          naviguer('/connexion');
          return;
        }
        if (erreur.statut === 403) {
          setMessageErreur('Cette page est réservée aux enseignants.');
          return;
        }
        setMessageErreur(erreur.message);
      }
    }

    chargerLaListe();
  }, [naviguer]);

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

    return correspondALaRecherche && correspondALAnnee;
  });

  return (
    <main className="liste-cv">
      <header className="liste-cv__entete">
        <h1>CV des étudiants</h1>
        <p className="liste-cv__compteur">
          {cvAffiches.length} CV sur {listeDesCv.length}
        </p>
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
      </div>

      {listeDesCv.length === 0 && (
        <p className="liste-cv__vide">Aucun étudiant n'a encore rendu son CV visible.</p>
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
