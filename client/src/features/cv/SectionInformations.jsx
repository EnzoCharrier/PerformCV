// Titre du CV et visibilité (apparaître ou non dans la page des CV consultables).

import { useState } from 'react';
import { appelerApi } from '../../lib/api.js';
import { THEMES, THEME_PAR_DEFAUT } from '../../lib/themesCv.js';
import { useMessageTemporaire } from '../../lib/useMessageTemporaire.js';

export default function SectionInformations({ cv, rechargerCv }) {
  const [titre, setTitre] = useState(cv.titre);
  const [visible, setVisible] = useState(cv.visible);
  const [message, setMessage] = useMessageTemporaire();
  const [messageErreur, setMessageErreur] = useState('');
  const [theme, setTheme] = useState(cv.theme || THEME_PAR_DEFAUT);

  async function enregistrer(evenement) {
  evenement.preventDefault();
  setMessage('');
  setMessageErreur('');

  try {
    await appelerApi('/cv/me', { method: 'PUT', corps: { titre, visible, theme } });
    await rechargerCv();
    setMessage('Modifications enregistrées');
  } catch (erreur) {
    setMessageErreur(erreur.message);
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
  <label htmlFor="cv-theme">Thème du CV</label>
  <select id="cv-theme" value={theme} onChange={(evenement) => setTheme(evenement.target.value)}>
    {THEMES.map((t) => (
      <option key={t.id} value={t.id}>{t.nom}</option>
    ))}
  </select>
</div>
        <div>
          <input
            id="cv-visible"
            type="checkbox"
            checked={visible}
            onChange={(evenement) => setVisible(evenement.target.checked)}
          />
          <label htmlFor="cv-visible">
            Rendre mon CV public (visible par tout le monde, avec ma photo mais sans mon e-mail)
          </label>
        </div>

        <button type="submit">Enregistrer</button>
        {message && <p role="status">{message}</p>}
        {messageErreur && <p role="alert">{messageErreur}</p>}
      </form>
    </section>
  );
}