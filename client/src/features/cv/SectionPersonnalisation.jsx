// Couleurs du thème et emplacement des sections du CV.
// À chaque changement, on prévient la page (surChangement) pour que l'aperçu
// bouge tout de suite. Rien n'est enregistré avant le clic sur "Enregistrer".

import { useState } from 'react';
import { appelerApi } from '../../lib/api.js';
import {
  THEMES,
  THEME_PAR_DEFAUT,
  DISPOSITION_PAR_DEFAUT,
  NOMS_SECTIONS,
  lireCouleurs,
} from '../../lib/themesCv.js';

export default function SectionPersonnalisation({ cv, rechargerCv, surChangement }) {
  const theme = THEMES.some((t) => t.id === cv.theme) ? cv.theme : THEME_PAR_DEFAUT;
  const [personnalisation, setPersonnalisation] = useState(cv.personnalisation || {});
  const [message, setMessage] = useState('');

  // Nom de la section qu'on est en train de faire glisser
  const [sectionDeplacee, setSectionDeplacee] = useState(null);

  const couleurs = lireCouleurs(theme, personnalisation);
  const disposition = personnalisation.disposition || DISPOSITION_PAR_DEFAUT;

  // Met à jour l'état ET l'aperçu
  function modifier(nouvellePersonnalisation) {
    setPersonnalisation(nouvellePersonnalisation);
    surChangement(nouvellePersonnalisation);
  }

  function changerCouleur(evenement) {
    const { name, value } = evenement.target;
    const couleursDuTheme = { ...personnalisation.couleurs?.[theme], [name]: value };

    modifier({
      ...personnalisation,
      couleurs: { ...personnalisation.couleurs, [theme]: couleursDuTheme },
    });
  }

  // Retire les couleurs choisies pour ce thème : il retrouve ses couleurs de départ
  function reinitialiserCouleurs() {
    const { [theme]: retire, ...autresThemes } = personnalisation.couleurs || {};
    modifier({ ...personnalisation, couleurs: autresThemes });
  }

  // Dépose la section déplacée dans une colonne, juste avant "nomCible".
  // Si nomCible vaut null, elle va à la fin de la colonne.
  // colonneCible peut aussi valoir 'fin' (thème à une colonne) : fin de la feuille.
  function deposer(colonneCible, nomCible) {
    if (!sectionDeplacee || sectionDeplacee === nomCible) return;

    // 1. On retire la section de sa colonne actuelle
    const nouvelleDisposition = {
      lateral: disposition.lateral.filter((nom) => nom !== sectionDeplacee),
      principal: disposition.principal.filter((nom) => nom !== sectionDeplacee),
    };

    // 'fin' : tout en bas de la feuille, c'est-à-dire à la fin de la colonne latérale
    // (qui est sous la principale), ou de la principale si la latérale est vide
    let colonne = colonneCible;
    if (colonne === 'fin') {
      colonne = nouvelleDisposition.lateral.length > 0 ? 'lateral' : 'principal';
    }

    // 2. On la replace avant la section visée (ou à la fin)
    const position = nomCible
      ? nouvelleDisposition[colonne].indexOf(nomCible)
      : nouvelleDisposition[colonne].length;
    nouvelleDisposition[colonne].splice(position, 0, sectionDeplacee);

    modifier({ ...personnalisation, disposition: nouvelleDisposition });
    setSectionDeplacee(null);
  }

  function reinitialiserDisposition() {
    modifier({ ...personnalisation, disposition: null });
  }

  async function enregistrer() {
    setMessage('');

    try {
      await appelerApi('/cv/me/personnalisation', { method: 'PUT', corps: personnalisation });
      await rechargerCv();
      setMessage('Personnalisation enregistrée');
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  // Où se trouve la colonne latérale sur la feuille, pour le thème choisi
  const placeLateral = THEMES.find((t) => t.id === theme)?.lateral || 'gauche';

  // "bas" = thème à une seule colonne : on n'affiche qu'une zone
  const uneSeuleColonne = placeLateral === 'bas';

  // Les colonnes sont affichées dans le même ordre que sur la feuille
  const ordreColonnes =
    placeLateral === 'gauche' ? ['lateral', 'principal'] : ['principal', 'lateral'];

  const titresColonnes = {
    lateral: 'Colonne latérale',
    principal: 'Colonne principale',
  };

  // Ce qu'on affiche : une seule zone avec toutes les sections dans l'ordre de la feuille
  // (principale puis latérale), ou les deux colonnes.
  const zones = uneSeuleColonne
    ? [
        {
          cle: 'unique',
          titre: 'Sections du CV',
          sections: [...disposition.principal, ...disposition.lateral],
        },
      ]
    : ordreColonnes.map((colonne) => ({
        cle: colonne,
        titre: titresColonnes[colonne],
        sections: disposition[colonne],
      }));

  // Dans quelle colonne (de l'enregistrement) se trouve une section
  function colonneDe(nom) {
    return disposition.principal.includes(nom) ? 'principal' : 'lateral';
  }

  return (
    <section aria-labelledby="titre-personnalisation">
      <h2 id="titre-personnalisation">Personnalisation</h2>

      <h3>Couleurs du thème</h3>
      <div className="personnalisation__couleurs">
        <div>
          <label htmlFor="couleur-accent">Couleur principale</label>
          <input id="couleur-accent" name="accent" type="color"
            value={couleurs.accent} onChange={changerCouleur} />
        </div>
        <div>
          <label htmlFor="couleur-entete">Fond de l'en-tête</label>
          <input id="couleur-entete" name="entete" type="color"
            value={couleurs.entete} onChange={changerCouleur} />
        </div>
        <div>
          <label htmlFor="couleur-colonne">Fond de la colonne latérale</label>
          <input id="couleur-colonne" name="colonne" type="color"
            value={couleurs.colonne} onChange={changerCouleur} />
        </div>
      </div>
      <div className="personnalisation__actions">
        <button type="button" onClick={reinitialiserCouleurs}>
          Réinitialiser les couleurs
        </button>
      </div>

      <h3>Emplacement des sections</h3>
      <p>
        {uneSeuleColonne
          ? 'Glissez les sections pour changer leur ordre.'
          : "Glissez les sections pour les déplacer, y compris d'une colonne à l'autre."}
      </p>
      <div className={`personnalisation__colonnes personnalisation__colonnes--${placeLateral}`}>
        {zones.map((zone) => (
          <div
            key={zone.cle}
            className="personnalisation__colonne"
            // preventDefault autorise le dépôt sur cette zone
            onDragOver={(evenement) => evenement.preventDefault()}
            onDrop={() => deposer(uneSeuleColonne ? 'fin' : zone.cle, null)}
          >
            <h4>{zone.titre}</h4>

            {zone.sections.length === 0 && <p>Déposez une section ici</p>}

            {zone.sections.map((nom) => (
              <div
                key={nom}
                className={
                  sectionDeplacee === nom
                    ? 'personnalisation__ligne personnalisation__ligne--deplacee'
                    : 'personnalisation__ligne'
                }
                draggable
                onDragStart={(evenement) => {
                  // Firefox exige qu'une donnée soit définie, sinon le glissement ne démarre pas
                  evenement.dataTransfer.setData('text/plain', nom);
                  evenement.dataTransfer.effectAllowed = 'move';
                  setSectionDeplacee(nom);
                }}
                onDragEnd={() => setSectionDeplacee(null)}
                onDragOver={(evenement) => evenement.preventDefault()}
                onDrop={(evenement) => {
                  // stopPropagation : sinon la zone recevrait aussi le dépôt (et irait à la fin)
                  evenement.stopPropagation();
                  deposer(colonneDe(nom), nom);
                }}
              >
                <span aria-hidden="true">⠿</span>
                <span>{NOMS_SECTIONS[nom]}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="personnalisation__actions">
        <button type="button" onClick={reinitialiserDisposition}>
          Réinitialiser l'emplacement
        </button>
      </div>

      <div className="personnalisation__actions">
        <button type="button" className="personnalisation__enregistrer" onClick={enregistrer}>
          Enregistrer la personnalisation
        </button>
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}