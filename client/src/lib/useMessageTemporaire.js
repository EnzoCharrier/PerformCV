// Un message qui disparaît tout seul après quelques secondes.
// Utilisation : const [message, setMessage] = useMessageTemporaire();
//               setMessage('Enregistré')  ->  affiché, puis effacé au bout de 4 secondes

import { useEffect, useState } from 'react';

export function useMessageTemporaire(dureeEnMs = 4000) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;

    const minuteur = setTimeout(() => setMessage(''), dureeEnMs);
    // Si un nouveau message arrive avant la fin, on repart de zéro
    return () => clearTimeout(minuteur);
  }, [message, dureeEnMs]);

  return [message, setMessage];
}
