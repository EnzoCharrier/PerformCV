// Page d'aide : les questions fréquentes sur PerformCV.
// Les rubriques fonctionnent en accordéon : une seule est ouverte à la fois.
// Un clic sur la rubrique déjà ouverte la referme.

import './PageAide.css';
import { useState } from 'react';

// Une rubrique : un bouton (le titre) et un panneau qui se déplie en douceur
function Rubrique({ id, titre, ouverte, onBasculer, children }) {
  return (
    <section className={ouverte ? 'aide__rubrique aide__rubrique--ouverte' : 'aide__rubrique'}>
      <h2 className="aide__titre">
        <button
          type="button"
          id={`aide-bouton-${id}`}
          className="aide__bouton"
          aria-expanded={ouverte}
          aria-controls={`aide-panneau-${id}`}
          onClick={() => onBasculer(id)}
        >
          <span>{titre}</span>
          <span className="aide__chevron" aria-hidden="true"></span>
        </button>
      </h2>

      <div
        id={`aide-panneau-${id}`}
        className="aide__panneau"
        role="region"
        aria-labelledby={`aide-bouton-${id}`}
      >
        <div className="aide__contenu">{children}</div>
      </div>
    </section>
  );
}

export default function PageAide() {
  // Identifiant de la rubrique ouverte (null = tout est fermé)
  const [rubriqueOuverte, setRubriqueOuverte] = useState('compte');

  function basculer(id) {
    setRubriqueOuverte((actuelle) => (actuelle === id ? null : id));
  }

  // Les propriétés communes à toutes les rubriques
  function proprietes(id, titre) {
    return { id, titre, ouverte: rubriqueOuverte === id, onBasculer: basculer };
  }

  return (
    <main className="aide">
      <header className="aide__entete">
        <h1>Aide</h1>
        <p>
          Tout ce qu'il faut savoir pour créer, personnaliser et exporter votre CV avec
          PerformCV.
        </p>
      </header>

      <Rubrique {...proprietes('compte', 'Créer un compte et se connecter')}>
        <ol>
          <li>
            Remplissez le formulaire d'inscription : nom, prénom, adresse e-mail, classe, année
            de BTS (1re ou 2e année) et mot de passe.
          </li>
          <li>Le mot de passe doit contenir entre 8 et 72 caractères.</li>
          <li>Une fois le compte créé, vous êtes connecté et vous pouvez ouvrir « Mon CV ».</li>
        </ol>
        <p>
          Votre connexion dure 2 heures. Ensuite, le site vous renvoie vers la page de connexion :
          reconnectez-vous, tout ce que vous aviez enregistré est toujours là.
        </p>
        <p className="aide__astuce">
          Après 10 tentatives de connexion en 15 minutes, vous devez attendre un peu avant de
          pouvoir réessayer.
        </p>
      </Rubrique>

      <Rubrique {...proprietes('remplir', 'Remplir mon CV')}>
        <p>La page « Mon CV » contient quatre sections, avec l'aperçu de la feuille A4 à droite.</p>
        <ul>
          <li>
            <strong>Informations</strong> : le titre de votre CV, son thème et sa visibilité.
            Cliquez sur « Enregistrer » pour valider.
          </li>
          <li>
            <strong>Expériences</strong> : poste, entreprise, dates et description. Laissez la
            date de fin vide si l'expérience est en cours.
          </li>
          <li>
            <strong>Formations</strong> : diplôme, établissement et année d'obtention. Laissez
            l'année vide si la formation est en cours.
          </li>
          <li>
            <strong>Compétences</strong> : le nom de la compétence et son niveau (Débutant,
            Intermédiaire ou Avancé), affiché sur le CV sous forme de trois points.
          </li>
        </ul>
        <p>
          Les expériences, formations et compétences sont ajoutées dès que vous cliquez sur
          « Ajouter ». Pour corriger l'une d'elles, supprimez-la puis ajoutez-la de nouveau.
        </p>
        <p className="aide__astuce">
          Votre adresse e-mail, votre classe et votre année de BTS viennent de votre compte : ils
          apparaissent automatiquement dans la rubrique « Contact » du CV. Une section vide
          (par exemple sans compétence) n'apparaît pas sur la feuille.
        </p>
      </Rubrique>

      <Rubrique {...proprietes('theme', 'Choisir un thème et personnaliser mon CV')}>
        <ul>
          <li>
            <strong>Le thème</strong> se choisit dans la section « Informations » : Classique,
            Latéral, Moderne, Sobre ou Élégant. Chacun change les couleurs et la disposition de la
            page. Cliquez sur « Enregistrer » pour l'appliquer.
          </li>
          <li>
            <strong>Les couleurs</strong> se règlent dans la section « Personnalisation » : couleur
            principale, fond de l'en-tête et fond de la colonne latérale. Chaque thème garde ses
            propres couleurs, et le texte passe automatiquement en blanc ou en sombre pour rester
            lisible.
          </li>
          <li>
            <strong>L'emplacement des sections</strong> : glissez « Contact », « Compétences »,
            « Expériences » et « Formations » pour les réorganiser, y compris d'une colonne à
            l'autre. Dans le thème Sobre, la colonne latérale est placée sous la colonne principale.
          </li>
          <li>
            Les boutons « Réinitialiser les couleurs » et « Réinitialiser l'emplacement »
            rétablissent les réglages d'origine du thème.
          </li>
        </ul>
        <p className="aide__astuce">
          L'aperçu change tout de suite, mais rien n'est conservé tant que vous n'avez pas cliqué
          sur « Enregistrer la personnalisation ».
        </p>
      </Rubrique>

      <Rubrique {...proprietes('photo', 'Ajouter une photo')}>
        <ol>
          <li>Dans la section « Photo », cliquez sur « Choisir une photo ».</li>
          <li>
            Une fenêtre s'ouvre : faites glisser l'image pour la placer dans le cercle et réglez le
            zoom avec le curseur.
          </li>
          <li>Cliquez sur « Enregistrer la photo ». Elle apparaît à côté de votre nom.</li>
        </ol>
        <p>
          Les formats acceptés sont JPG, PNG et WebP (20 Mo maximum). La photo est réduite et
          compressée automatiquement. Le bouton « Retirer » la supprime de votre CV.
        </p>
      </Rubrique>

      <Rubrique {...proprietes('pdf', 'Exporter mon CV en PDF')}>
        <ol>
          <li>Sur la page « Mon CV », cliquez sur « Exporter en PDF ».</li>
          <li>Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF » comme destination.</li>
          <li>Réglez les marges sur « Aucune » pour que la feuille occupe toute la page.</li>
        </ol>
        <p>
          Le PDF reproduit exactement l'aperçu, avec le texte sélectionnable et l'adresse e-mail
          cliquable.
        </p>
        <p className="aide__astuce">
          Dans Firefox, cochez « Imprimer les arrière-plans », sinon l'en-tête et la colonne
          perdent leur couleur.
        </p>
      </Rubrique>

      <Rubrique {...proprietes('visibilite', 'Qui peut voir mon CV ? Voir les CV des autres')}>
        <p>
          Cela dépend de la case « Rendre mon CV public », dans la section « Informations ».
        </p>
        <ul>
          <li>
            <strong>Cochée</strong> : votre CV est public. Tout le monde peut le consulter dans la
            liste « CV des étudiants », même sans compte : votre photo, votre nom, votre titre,
            votre classe, vos expériences, formations et compétences sont alors visibles.
            Votre adresse e-mail n'est jamais affichée sur un CV public.
          </li>
          <li>
            <strong>Décochée</strong> : votre CV est non public. Il n'apparaît pas dans la liste,
            seuls les administrateurs du site peuvent encore le consulter.
          </li>
        </ul>
        <p>
          Pour consulter les CV publics, ouvrez « CV des étudiants » dans le menu. Vous pouvez
          chercher par nom, classe ou titre, filtrer par année de BTS, et exporter un CV en PDF.
        </p>
        <p className="aide__astuce">
          Pensez à cliquer sur « Enregistrer » après avoir changé cette case. Retirez la coche à
          tout moment pour que votre CV disparaisse de la liste.
        </p>
      </Rubrique>

      <Rubrique {...proprietes('probleme', "J'ai un problème")}>
        <dl>
          <dt>« Non connecté » ou retour à la page de connexion</dt>
          <dd>Votre connexion de 2 heures a expiré. Reconnectez-vous.</dd>

          <dt>« Données invalides »</dt>
          <dd>Un champ est vide ou trop long. Vérifiez ce que vous avez saisi et recommencez.</dd>

          <dt>« Image illisible » ou « Fichier invalide ou trop lourd »</dt>
          <dd>
            Choisissez une image JPG, PNG ou WebP. Les photos au format HEIC (certains iPhone) ne
            sont pas acceptées : convertissez-les en JPG ou faites-en une capture d'écran.
          </dd>

          <dt>« Le serveur est injoignable »</dt>
          <dd>Le site ne répond pas pour le moment. Patientez quelques instants et réessayez.</dd>

          <dt>Mes modifications n'apparaissent pas</dt>
          <dd>
            Vérifiez que vous avez cliqué sur « Enregistrer » (pour les informations) ou sur
            « Enregistrer la personnalisation », puis rechargez la page.
          </dd>
        </dl>
      </Rubrique>

      <Rubrique {...proprietes('admin', 'Pour les administrateurs')}>
        <p>
          Un compte administrateur voit tous les CV, publics ou non, et peut gérer les comptes.
        </p>
        <ul>
          <li>
            <strong>CV des étudiants</strong> : les CV non publics portent une pastille « Non
            public », et un filtre permet de n'afficher que les publics ou les non publics.
          </li>
          <li>
            <strong>Page d'un CV</strong> : rendez-le public ou non public, ou supprimez-le. Le
            compte de l'étudiant reste : un CV vide sera recréé à sa prochaine visite.
          </li>
          <li>
            <strong>Utilisateurs</strong> (réservé aux administrateurs) : la liste de tous les
            comptes. Vous pouvez changer le rôle d'un compte (étudiant ou administrateur) ou le
            supprimer avec son CV. Vous ne pouvez pas modifier ni supprimer votre propre compte.
          </li>
        </ul>
        <p className="aide__astuce">
          Un changement de rôle s'applique à la prochaine connexion de la personne concernée.
        </p>
      </Rubrique>
    </main>
  );
}