// Ouvre la fenêtre d'impression du navigateur : on choisit "Enregistrer au format PDF".
// Le titre de la page devient le nom proposé pour le fichier, puis revient à la normale.
// Utilisation : exporterEnPdf(`CV ${etudiant.prenom} ${etudiant.nom}`)

export function exporterEnPdf(nomDuFichier) {
  const ancienTitre = document.title;
  document.title = nomDuFichier;

  window.addEventListener('afterprint', () => { document.title = ancienTitre; }, { once: true });
  window.print();
}
