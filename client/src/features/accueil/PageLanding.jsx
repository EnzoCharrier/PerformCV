// Page d'accueil publique : présente le site et invite à s'inscrire.

import { Link } from 'react-router-dom';

export default function PageLanding() {
  return (
  <main>
     <section className="hero">
  <div>
    <h1>Créez votre CV pour votre stage en quelques minutes</h1>
    <p className="hero__text">Un CV propre, à jour et cohérent, prêt à être exporté en PDF.</p>

    <div className="hero__actions">
      <Link to="/mon-cv" className="btn btn--primary">Commencer mon CV</Link>
      <Link to="/connexion" className="btn btn--secondary">Se connecter</Link>
    </div>
  </div>

  <figure className="hero__visual">
    <img
      src="/apercu-cv-760.png"
      srcSet="/apercu-cv-760.png 1x, /apercu-cv-1520.png 2x, /apercu-cv-1653.png 3x"
      width="380"
      alt="Aperçu d'un CV généré par PerformCV"
    />
  </figure>
</section>

    <section className="steps">
      <article className="steps__item">
        <span className="steps__num">1</span>
        <h2>Remplissez</h2>
        <p>Ajoutez vos expériences, formations et compétences en quelques clics.</p>
      </article>
      <article className="steps__item">
        <span className="steps__num">2</span>
        <h2>Visualisez</h2>
        <p>Votre CV se met en forme automatiquement, propre et cohérent.</p>
      </article>
      <article className="steps__item">
        <span className="steps__num">3</span>
        <h2>Exportez</h2>
        <p>Téléchargez-le en PDF, prêt à envoyer pour votre stage.</p>
      </article>
    </section>
 </main>
);
}