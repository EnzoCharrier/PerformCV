// Un CV vu par un enseignant : la feuille A4, avec un bouton d'export en PDF.
// Le serveur refuse les CV que l'étudiant n'a pas rendus visibles (erreur 404).

import './ListeCV.css';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { appelerApi } from '../../lib/api.js';
import { supprimerJeton } from '../../lib/session.js';
import { exporterEnPdf } from '../../lib/exporterPdf.js';
import ApercuCV from './ApercuCV.jsx';

export default function PageDetailCV() {
  const { id } = useParams();
  const [cv, setCv] = useState(null);
  const [messageErreur, setMessageErreur] = useState('');
  const naviguer = useNavigate();

  useEffect(() => {
    async function chargerLeCv() {
      try {
        setCv(await appelerApi(`/cv/${id}`));
      } catch (erreur) {
        if (erreur.statut === 401) {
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

    chargerLeCv();
  }, [id, naviguer]);

  if (messageErreur) {
    return (
      <main className="detail-cv">
        <p role="alert">{messageErreur}</p>
        <Link to="/cv" className="detail-cv__retour">← Retour à la liste</Link>
      </main>
    );
  }

  if (!cv) {
    return (
      <main className="detail-cv">
        <p>Chargement...</p>
      </main>
    );
  }

  return (
    <main className="detail-cv">
      <header className="detail-cv__entete">
        <Link to="/cv" className="detail-cv__retour">← Retour à la liste</Link>
        <button
          type="button"
          className="detail-cv__pdf"
          onClick={() => exporterEnPdf(`CV ${cv.etudiant.prenom} ${cv.etudiant.nom}`)}
        >
          Exporter en PDF
        </button>
      </header>

      <div className="detail-cv__feuille">
        <ApercuCV cv={cv} />
      </div>
    </main>
  );
}
