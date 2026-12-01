// Transforme une date du serveur ("2026-06-01T00:00:00.000Z") en "juin 2026".
// timeZone UTC : évite qu'une date glisse au jour précédent selon le fuseau horaire.
export function formaterDate(dateIso) {
  return new Date(dateIso).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}