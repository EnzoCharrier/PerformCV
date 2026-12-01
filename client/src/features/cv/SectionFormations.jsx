// Liste des formations + formulaire pour en ajouter une.

import { useState } from 'react';
import { appelerApi } from '../../lib/api.js';

const FORMULAIRE_VIDE = { diplome: '', etablissement: '', anneeObtention: '' };

export default function SectionFormations({ formations, rechargerCv }) {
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
      await appelerApi('/cv/me/formations', {
        method: 'POST',
        corps: {
          ...formulaire,
          // Le champ donne du texte : on envoie un nombre, ou null si vide
          anneeObtention: formulaire.anneeObtention ? Number(formulaire.anneeObtention) : null,
        },
      });
      setFormulaire(FORMULAIRE_VIDE);
      await rechargerCv();
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }

  async function supprimer(identifiant) {
    if (!window.confirm('Supprimer cette formation ?')) return;

    try {
      await appelerApi(`/cv/me/formations/${identifiant}`, { method: 'DELETE' });
      await rechargerCv();
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }

  return (
    <section aria-labelledby="titre-formations">
      <h2 id="titre-formations">Formations</h2>

      {formations.length === 0 && <p>Aucune formation pour l'instant.</p>}

      <ul>
        {formations.map((formation) => (
          <li key={formation.id}>
            <strong>{formation.diplome}</strong> - {formation.etablissement}
            {formation.anneeObtention ? ` (${formation.anneeObtention})` : ' (en cours)'}
            <button type="button" onClick={() => supprimer(formation.id)}>
              Supprimer
            </button>
          </li>
        ))}
      </ul>

      <h3>Ajouter une formation</h3>
      <form onSubmit={ajouter}>
        <div>
          <label htmlFor="for-diplome">Diplôme</label>
          <input id="for-diplome" name="diplome" type="text" required maxLength={150}
            value={formulaire.diplome} onChange={modifierChamp} />
        </div>

        <div>
          <label htmlFor="for-etablissement">Établissement</label>
          <input id="for-etablissement" name="etablissement" type="text" required maxLength={150}
            value={formulaire.etablissement} onChange={modifierChamp} />
        </div>

        <div>
          <label htmlFor="for-annee">Année d'obtention (vide si en cours)</label>
          <input id="for-annee" name="anneeObtention" type="number" min="1950" max="2100"
            value={formulaire.anneeObtention} onChange={modifierChamp} />
        </div>

        {messageErreur && <p role="alert">{messageErreur}</p>}
        <button type="submit">Ajouter</button>
      </form>
    </section>
  );
}