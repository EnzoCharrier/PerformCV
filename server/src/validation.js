// vérification partagées par toutes les routes, contrôle le type des valeurs, le client peut envoyer n'importe quoi dans le JSON.

// Un texte qui n'est pas vide
export function estTexteNonVide(valeur) {
    // vérifie que le type recupéré est bien un string et vérifie que la chaine n'est pas vide en retirant les espaces
  return typeof valeur === 'string' && valeur.trim() !== ''; 
}


export function estTexteCourt(valeur, longueurMax) {
    // Vérifie que le texte ne depasse pas la longueur maximal
  return estTexteNonVide(valeur) && valeur.trim().length <= longueurMax;
}

// Une date écrite en texte, par exemple "2026-06-01"
export function estDateValide(valeur) {
  return typeof valeur === 'string' && !Number.isNaN(Date.parse(valeur));
}