// Page où l'étudiant construit son CV.
// Le CV est chargé une seule fois ici, puis transmis aux sections.
// Après chaque modification, on le recharge depuis le serveur :
// l'écran et la base de données ne peuvent donc jamais se contredire.

import './PageEditionCV.css';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { appelerApi } from '../../lib/api.js';
import { supprimerJeton } from '../../lib/session.js';
import SectionInformations from './SectionInformations.jsx';
import SectionExperiences from './SectionExperiences.jsx';
import SectionFormations from './SectionFormations.jsx';
import SectionCompetences from './SectionCompetences.jsx';
import ApercuCV from './ApercuCV.jsx';
import SectionPersonnalisation from './SectionPersonnalisation.jsx';
import SectionPhoto from './SectionPhoto.jsx';

export default function PageEditionCV() {
  const [cv, setCv] = useState(null);
  const [messageErreur, setMessageErreur] = useState('');
  const naviguer = useNavigate();
  // Personnalisation en cours de modification, pas encore enregistrée
  const [brouillon, setBrouillon] = useState(null);

  // Demande le CV au serveur. Les sections appellent aussi cette fonction après chaque modification.
  const chargerCv = useCallback(async () => {
    try {
      setCv(await appelerApi('/cv/me'));
    } catch (erreur) {
      if (erreur.statut === 401) {
        // Pas de jeton, ou jeton expiré : retour à la connexion
        supprimerJeton();
        naviguer('/connexion');
        return;
      }
      setMessageErreur(erreur.message);
    }
  }, [naviguer]);

  useEffect(() => {
    chargerCv();
  }, [chargerCv]);

  if (messageErreur) {
    return <p role="alert">{messageErreur}</p>;
  }

  if (!cv) {
    return <p>Chargement...</p>;
  }
  // Ouvre la fenêtre d'impression : on choisit "Enregistrer au format PDF".
// Le titre de la page devient le nom proposé pour le fichier.
function exporterEnPdf() {
  const ancienTitre = document.title;
  document.title = `CV ${cv.etudiant.prenom} ${cv.etudiant.nom}`;

  window.addEventListener('afterprint', () => { document.title = ancienTitre; }, { once: true });
  window.print();
}
  return (
    <main className="edition-cv">
      <header className="edition-cv__entete">
  <h1>Mon CV</h1>
  <div className="edition-cv__actions">
    <button type="button" className="edition-cv__pdf" onClick={exporterEnPdf}>
      Exporter en PDF
    </button>
    <Link to="/mon-compte" className="edition-cv__retour">
      ← Retour à mon compte
    </Link>
  </div>
</header>

      <div className="edition-cv__colonnes">
        {/* Colonne de gauche : les formulaires */}
        <div className="edition-cv__formulaires">
          <SectionInformations cv={cv} rechargerCv={chargerCv} />
          <SectionPhoto photo={cv.photo} rechargerCv={chargerCv} />
          <SectionPersonnalisation cv={cv} rechargerCv={chargerCv} surChangement={setBrouillon} />
          <SectionExperiences experiences={cv.experiences} rechargerCv={chargerCv} />
          <SectionFormations formations={cv.formations} rechargerCv={chargerCv} />
          <SectionCompetences competences={cv.competences} rechargerCv={chargerCv} />
        </div>

        {/* Colonne de droite : la feuille A4, qui reste visible pendant qu'on défile */}
        <div className="edition-cv__apercu">
          <ApercuCV cv={brouillon ? { ...cv, personnalisation: brouillon } : cv} />
          <p className="edition-cv__legende">Aperçu A4, mis à jour à chaque modification</p>
        </div>
      </div>
    </main>
  );
}