// Titre du CV et visibilité (apparaître ou non dans la page des CV consultables).

import { useState } from 'react';
import { appelerApi } from '../../lib/api.js';

export default function SectionInformations({ cv, rechargerCv }) {
  const [titre, setTitre] = useState(cv.titre);
  const [visible, setVisible] = useState(cv.visible);
  const [message, setMessage] = useState('');

  async function enregistrer(evenement) {
    evenement.preventDefault();
    setMessage('');

    try {
      await appelerApi('/cv/me', { method: 'PUT', corps: { titre, visible } });
      await rechargerCv();
      setMessage('Modifications enregistrées');
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  return (
    <section aria-labelledby="titre-informations">
      <h2 id="titre-informations">Informations</h2>

      <form onSubmit={enregistrer}>
        <div>
          <label htmlFor="cv-titre">Titre du CV</label>
          <input
            id="cv-titre"
            type="text"
            required
            maxLength={150}
            value={titre}
            onChange={(evenement) => setTitre(evenement.target.value)}
          />
        </div>

        <div>
          <input
            id="cv-visible"
            type="checkbox"
            checked={visible}
            onChange={(evenement) => setVisible(evenement.target.checked)}
          />
          <label htmlFor="cv-visible">Rendre mon CV visible par les enseignants</label>
        </div>

        <button type="submit">Enregistrer</button>
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}