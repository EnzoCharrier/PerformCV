// Page d'aide : les questions fréquentes sur PerformCV.
// Chaque rubrique est un <details> : le navigateur gère tout seul l'ouverture et la fermeture.

import './PageAide.css';

export default function PageAide() {
  return (
    <main className="aide">
      <header className="aide__entete">
        <h1>Aide</h1>
        <p>
          Tout ce qu'il faut savoir pour créer, personnaliser et exporter votre CV avec
          PerformCV.
        </p>
      </header>

      <details className="aide__rubrique" open>
        <summary>Créer un compte et se connecter</summary>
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
      </details>

      <details className="aide__rubrique">
        <summary>Remplir mon CV</summary>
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
      </details>

      <details className="aide__rubrique">
        <summary>Choisir un thème et personnaliser mon CV</summary>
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
      </details>

      <details className="aide__rubrique">
        <summary>Ajouter une photo</summary>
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
      </details>

      <details className="aide__rubrique">
        <summary>Exporter mon CV en PDF</summary>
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
      </details>

      <details className="aide__rubrique">
        <summary>Qui peut voir mon CV ?</summary>
        <p>
          Cela dépend de la case « Rendre mon CV visible par les enseignants », dans la section
          « Informations ».
        </p>
        <ul>
          <li>
            <strong>Cochée</strong> : votre CV apparaît dans la liste « CV des étudiants »,
            consultable par les enseignants.
          </li>
          <li>
            <strong>Décochée</strong> : personne d'autre que vous ne peut le voir.
          </li>
        </ul>
        <p className="aide__astuce">Pensez à cliquer sur « Enregistrer » après avoir changé cette case.</p>
      </details>

      <details className="aide__rubrique">
        <summary>J'ai un problème</summary>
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
      </details>

      <details className="aide__rubrique">
        <summary>Pour les enseignants</summary>
        <p>
          La page « CV des étudiants » est réservée aux comptes enseignants. Elle liste les CV que
          les étudiants ont rendus visibles.
        </p>
        <ul>
          <li>Recherchez par nom, classe ou titre de CV, et filtrez par année de BTS.</li>
          <li>Cliquez sur une carte pour ouvrir le CV complet.</li>
          <li>Le bouton « Exporter en PDF » de la page d'un CV enregistre la feuille en PDF.</li>
        </ul>
      </details>
    </main>
  );
}
