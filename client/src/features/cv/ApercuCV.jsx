// Affichage du CV tel qu'il sera imprimé : une feuille A4.
// Il reçoit un objet "cv" et l'affiche : aucun appel au serveur ici,
// ce qui permettra de le réutiliser tel quel pour l'export PDF.

import './ApercuCV.css';
import { formaterDate } from '../../lib/dates.js';

// Chaque niveau de compétence correspond à un nombre de points pleins
const POINTS_PAR_NIVEAU = {
  'Débutant': 1,
  'Intermédiaire': 2,
  'Avancé': 3,
};
const NOMBRE_DE_POINTS_MAX = 3;

// Affiche le niveau d'une compétence sous forme de 3 points (ex : ●●○)
function NiveauEnPoints({ niveau }) {
  const pointsPleins = POINTS_PAR_NIVEAU[niveau];

  // Niveau non précisé : on n'affiche rien
  if (!pointsPleins) {
    return null;
  }

  const numerosDesPoints = Array.from({ length: NOMBRE_DE_POINTS_MAX }, (_, index) => index + 1);

  return (
    // role="img" + aria-label : les lecteurs d'écran annoncent le niveau en toutes lettres
    <span className="apercu-cv__points" role="img" aria-label={`Niveau : ${niveau}`}>
      {numerosDesPoints.map((numero) => (
        <span
          key={numero}
          className={numero <= pointsPleins ? 'point point--plein' : 'point'}
        />
      ))}
    </span>
  );
}

export default function ApercuCV({ cv }) {
  const { etudiant, experiences, formations, competences } = cv;

  return (
    // Le cadre fixe la largeur de la feuille. Tout ce qui est dedans s'adapte à cette largeur.
    <div className="apercu-cv-cadre">
      <article className="apercu-cv" aria-label="Aperçu du CV">
        {/* Bandeau du haut : nom et titre du CV */}
        <header className="apercu-cv__entete">
          <h2 className="apercu-cv__nom">
            {etudiant.prenom} <strong>{etudiant.nom}</strong>
          </h2>
          <p className="apercu-cv__titre">{cv.titre}</p>
        </header>

        <div className="apercu-cv__corps">
          {/* Colonne de gauche : contact et compétences */}
          <aside className="apercu-cv__lateral">
            <section className="apercu-cv__section">
              <h3 className="apercu-cv__section-titre">Contact</h3>
              <p>
                <a href={`mailto:${etudiant.email}`}>{etudiant.email}</a>
              </p>
              <p>
                {etudiant.classe} - BTS année {etudiant.anneeBTS}
              </p>
            </section>

            {competences.length > 0 && (
              <section className="apercu-cv__section">
                <h3 className="apercu-cv__section-titre">Compétences</h3>
                <ul className="apercu-cv__competences">
                  {competences.map((competence) => (
                    <li key={competence.id}>
                      <span>{competence.nom}</span>
                      <NiveauEnPoints niveau={competence.niveau} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>

          {/* Colonne de droite : expériences et formations */}
          <div className="apercu-cv__principal">
            {experiences.length > 0 && (
              <section className="apercu-cv__section">
                <h3 className="apercu-cv__section-titre">Expériences professionnelles</h3>
                {experiences.map((experience) => (
                  <div key={experience.id} className="apercu-cv__element">
                    <h4 className="apercu-cv__element-titre">{experience.poste}</h4>
                    <p className="apercu-cv__element-lieu">{experience.entreprise}</p>
                    <p className="apercu-cv__element-dates">
                      {formaterDate(experience.dateDebut)} -{' '}
                      {experience.dateFin ? formaterDate(experience.dateFin) : "aujourd'hui"}
                    </p>
                    {experience.description && (
                      <p className="apercu-cv__element-texte">{experience.description}</p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {formations.length > 0 && (
              <section className="apercu-cv__section">
                <h3 className="apercu-cv__section-titre">Formations</h3>
                {formations.map((formation) => (
                  <div key={formation.id} className="apercu-cv__element">
                    <h4 className="apercu-cv__element-titre">{formation.diplome}</h4>
                    <p className="apercu-cv__element-lieu">{formation.etablissement}</p>
                    <p className="apercu-cv__element-dates">
                      {formation.anneeObtention ? formation.anneeObtention : 'En cours'}
                    </p>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}