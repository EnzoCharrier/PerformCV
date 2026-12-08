// Liste des thèmes de CV : "id" est la valeur enregistrée en base,
// "nom" est ce que l'étudiant voit dans la liste déroulante.
// Un nouveau thème = une ligne ici + une ligne dans COULEURS_PAR_THEME
// + son id dans THEMES_AUTORISES (routesCV.js) + un bloc de mise en page dans ApercuCV.css.
export const THEMES = [
  { id: 'classique', nom: 'Classique (colonne à gauche)', lateral: 'gauche' },
  { id: 'lateral', nom: 'Latéral (colonne colorée)', lateral: 'gauche' },
  { id: 'moderne', nom: 'Moderne (colonne à droite)', lateral: 'droite' },
  { id: 'sobre', nom: 'Sobre (une colonne)', lateral: 'bas' },
  { id: 'elegant', nom: 'Élégant (colonne à droite, titre centré)', lateral: 'droite' },
];

export const THEME_PAR_DEFAUT = 'classique';

// Couleurs de départ de chaque thème.
// null = "même couleur que la couleur principale".
export const COULEURS_PAR_THEME = {
  classique: { accent: '#3f5694', entete: null, colonne: '#f1f3f8' },
  lateral: { accent: '#1f6f6b', entete: '#ffffff', colonne: null },
  moderne: { accent: '#c2410c', entete: '#1f2430', colonne: '#fdf1e9' },
  sobre: { accent: '#374151', entete: '#ffffff', colonne: '#ffffff' },
  elegant: { accent: '#7c3aed', entete: '#ffffff', colonne: '#f5f3ff' },
};

// Où se trouve chaque section au départ
export const DISPOSITION_PAR_DEFAUT = {
  lateral: ['contact', 'competences'],
  principal: ['experiences', 'formations'],
};

export const NOMS_SECTIONS = {
  contact: 'Contact',
  competences: 'Compétences',
  experiences: 'Expériences',
  formations: 'Formations',
};

// Une couleur est "sombre" si le texte dessus doit être blanc
function estSombre(couleur) {
  const rouge = parseInt(couleur.slice(1, 3), 16);
  const vert = parseInt(couleur.slice(3, 5), 16);
  const bleu = parseInt(couleur.slice(5, 7), 16);
  return 0.299 * rouge + 0.587 * vert + 0.114 * bleu < 140;
}

// Couleurs réellement utilisées : celles du thème, remplacées par celles
// que l'étudiant a choisies (enregistrées dans personnalisation.couleurs[thème])
export function lireCouleurs(theme, personnalisation) {
  const depart = COULEURS_PAR_THEME[theme] || COULEURS_PAR_THEME[THEME_PAR_DEFAUT];
  const choisies = personnalisation?.couleurs?.[theme] || {};
  const couleurs = { ...depart, ...choisies };

  return {
    accent: couleurs.accent,
    entete: couleurs.entete || couleurs.accent,
    colonne: couleurs.colonne || couleurs.accent,
  };
}

// Variables CSS à poser sur la feuille du CV
export function calculerStyleCv(theme, personnalisation) {
  const couleurs = lireCouleurs(theme, personnalisation);
  const colonneSombre = estSombre(couleurs.colonne);

  return {
    '--cv-accent': couleurs.accent,
    '--cv-entete-fond': couleurs.entete,
    '--cv-entete-texte': estSombre(couleurs.entete) ? '#ffffff' : '#1f2430',
    '--cv-fond-lateral': couleurs.colonne,
    '--cv-lateral-texte': colonneSombre ? '#ffffff' : '#1f2430',
    '--cv-lateral-titre': colonneSombre ? '#ffffff' : couleurs.accent,
  };
}