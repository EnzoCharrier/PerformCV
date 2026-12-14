// Un CV. Cette page est ouverte à tout le monde, même sans compte, pour les CV publics.
// - Visiteurs et étudiants : seulement les CV publics, sans adresse e-mail (/api/public/cv/:id).
// - Administrateurs : tous les CV, avec les actions d'administration (rendre public ou non, supprimer).
// Un CV non public est introuvable pour tout le monde sauf les administrateurs (erreur 404).

import './ListeCV.css';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { appelerApi } from '../../lib/api.js';
import { lireRoleConnecte } from '../../lib/roleConnecte.js';
import { exporterEnPdf } from '../../lib/exporterPdf.js';
import ApercuCV from './ApercuCV.jsx';

export default function PageDetailCV() {
  const { id } = useParams();
  const [cv, setCv] = useState(null);
  const [estAdmin, setEstAdmin] = useState(false);
  const [messageErreur, setMessageErreur] = useState(''); // erreur de chargement de la page
  const [erreurAction, setErreurAction] = useState(''); // erreur après un clic
  const naviguer = useNavigate();

  const chargerLeCv = useCallback(async () => {
    try {
      const admin = (await lireRoleConnecte()) === 'ADMIN';

      // Un admin demande le CV complet, tous les autres la version publique
      setCv(await appelerApi(admin ? `/cv/${id}` : `/public/cv/${id}`));
      setEstAdmin(admin);
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }, [id]);

  useEffect(() => {
    chargerLeCv();
  }, [chargerLeCv]);

  async function changerVisibilite() {
    setErreurAction('');

    try {
      await appelerApi(`/cv/${cv.id}/visibilite`, {
        method: 'PATCH',
        corps: { visible: !cv.visible },
      });
      await chargerLeCv();
    } catch (erreur) {
      setErreurAction(erreur.message);
    }
  }

  async function supprimer() {
    const nomComplet = `${cv.etudiant.prenom} ${cv.etudiant.nom}`;
    if (!window.confirm(`Supprimer définitivement le CV de ${nomComplet} ?`)) return;

    setErreurAction('');

    try {
      await appelerApi(`/cv/${cv.id}`, { method: 'DELETE' });
      naviguer('/cv');
    } catch (erreur) {
      setErreurAction(erreur.message);
    }
  }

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

      {estAdmin && (
        <section className="detail-cv__admin" aria-label="Administration du CV">
          <span className={cv.visible ? 'badge badge--public' : 'badge badge--prive'}>
            {cv.visible ? 'CV public' : 'CV non public'}
          </span>
          <button type="button" className="detail-cv__bouton" onClick={changerVisibilite}>
            {cv.visible ? 'Rendre non public' : 'Rendre public'}
          </button>
          <button type="button" className="detail-cv__supprimer" onClick={supprimer}>
            Supprimer ce CV
          </button>
        </section>
      )}

      {erreurAction && <p role="alert" className="detail-cv__erreur">{erreurAction}</p>}

      <div className="detail-cv__feuille">
        <ApercuCV cv={cv} />
      </div>
    </main>
  );
}
