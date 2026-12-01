// Liste des expériences + formulaire pour en ajouter une.

import { useState } from 'react';
import { appelerApi } from '../../lib/api.js';
import { formaterDate } from '../../lib/dates.js';

const FORMULAIRE_VIDE = {
  poste: '',
  entreprise: '',
  dateDebut: '',
  dateFin: '',
  description: '',
};

export default function SectionExperiences({ experiences, rechargerCv }) {
  const [formulaire, setFormulaire] = useState(FORMULAIRE_VIDE);
  const [messageErreur, setMessageErreur] = useState('');

  // Une seule fonction pour tous les champs, grâce à l'attribut "name"
  function modifierChamp(evenement) {
    const { name, value } = evenement.target;
    setFormulaire({ ...formulaire, [name]: value });
  }

  async function ajouter(evenement) {
    evenement.preventDefault();
    setMessageErreur('');

    try {
      await appelerApi('/cv/me/experiences', {
        method: 'POST',
        // Date de fin vide = poste en cours : on envoie null
        corps: { ...formulaire, dateFin: formulaire.dateFin || null },
      });
      setFormulaire(FORMULAIRE_VIDE);
      await rechargerCv();
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }

  async function supprimer(identifiant) {
    if (!window.confirm('Supprimer cette expérience ?')) return;

    try {
      await appelerApi(`/cv/me/experiences/${identifiant}`, { method: 'DELETE' });
      await rechargerCv();
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }

  return (
    <section aria-labelledby="titre-experiences">
      <h2 id="titre-experiences">Expériences</h2>

      {experiences.length === 0 && <p>Aucune expérience pour l'instant.</p>}

      <ul>
        {experiences.map((experience) => (
          <li key={experience.id}>
            <strong>{experience.poste}</strong> - {experience.entreprise} (
            {formaterDate(experience.dateDebut)} -{' '}
            {experience.dateFin ? formaterDate(experience.dateFin) : "aujourd'hui"})
            <button type="button" onClick={() => supprimer(experience.id)}>
              Supprimer
            </button>
          </li>
        ))}
      </ul>

      <h3>Ajouter une expérience</h3>
      <form onSubmit={ajouter}>
        <div>
          <label htmlFor="exp-poste">Poste</label>
          <input id="exp-poste" name="poste" type="text" required maxLength={100}
            value={formulaire.poste} onChange={modifierChamp} />
        </div>

        <div>
          <label htmlFor="exp-entreprise">Entreprise</label>
          <input id="exp-entreprise" name="entreprise" type="text" required maxLength={100}
            value={formulaire.entreprise} onChange={modifierChamp} />
        </div>

        <div>
          <label htmlFor="exp-debut">Date de début</label>
          <input id="exp-debut" name="dateDebut" type="date" required
            value={formulaire.dateDebut} onChange={modifierChamp} />
        </div>

        <div>
          <label htmlFor="exp-fin">Date de fin (vide si en cours)</label>
          <input id="exp-fin" name="dateFin" type="date"
            value={formulaire.dateFin} onChange={modifierChamp} />
        </div>

        <div>
          <label htmlFor="exp-description">Description</label>
          <textarea id="exp-description" name="description" maxLength={2000}
            value={formulaire.description} onChange={modifierChamp} />
        </div>

        {messageErreur && <p role="alert">{messageErreur}</p>}
        <button type="submit">Ajouter</button>
      </form>
    </section>
  );
}