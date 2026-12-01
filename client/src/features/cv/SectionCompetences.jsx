// Liste des compétences + formulaire pour en ajouter une.

import { useState } from 'react';
import { appelerApi } from '../../lib/api.js';

const FORMULAIRE_VIDE = { nom: '', niveau: '' };

export default function SectionCompetences({ competences, rechargerCv }) {
  const [formulaire, setFormulaire] = useState(FORMULAIRE_VIDE);
  const [messageErreur, setMessageErreur] = useState('');

  function modifierChamp(evenement) {
    const { name, value } = evenement.target;
    setFormulaire({ ...formulaire, [name]: value });
  }

  async function ajouter(evenement) {
    evenement.preventDefault();
    setMessageErreur('');

    try {
      await appelerApi('/cv/me/competences', {
        method: 'POST',
        corps: { ...formulaire, niveau: formulaire.niveau || null },
      });
      setFormulaire(FORMULAIRE_VIDE);
      await rechargerCv();
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }

  async function supprimer(identifiant) {
    if (!window.confirm('Supprimer cette compétence ?')) return;

    try {
      await appelerApi(`/cv/me/competences/${identifiant}`, { method: 'DELETE' });
      await rechargerCv();
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }

  return (
    <section aria-labelledby="titre-competences">
      <h2 id="titre-competences">Compétences</h2>

      {competences.length === 0 && <p>Aucune compétence pour l'instant.</p>}

      <ul>
        {competences.map((competence) => (
          <li key={competence.id}>
            <strong>{competence.nom}</strong>
            {competence.niveau && ` - ${competence.niveau}`}
            <button type="button" onClick={() => supprimer(competence.id)}>
              Supprimer
            </button>
          </li>
        ))}
      </ul>

      <h3>Ajouter une compétence</h3>
      <form onSubmit={ajouter}>
        <div>
          <label htmlFor="comp-nom">Compétence</label>
          <input id="comp-nom" name="nom" type="text" required maxLength={100}
            value={formulaire.nom} onChange={modifierChamp} />
        </div>

        <div>
          <label htmlFor="comp-niveau">Niveau</label>
          <select id="comp-niveau" name="niveau" value={formulaire.niveau} onChange={modifierChamp}>
            <option value="">Non précisé</option>
            <option value="Débutant">Débutant</option>
            <option value="Intermédiaire">Intermédiaire</option>
            <option value="Avancé">Avancé</option>
          </select>
        </div>

        {messageErreur && <p role="alert">{messageErreur}</p>}
        <button type="submit">Ajouter</button>
      </form>
    </section>
  );
}