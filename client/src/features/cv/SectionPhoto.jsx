// Photo du CV : choisir une image, la recadrer à la main, ou retirer la photo.
// Le recadrage se fait ici, dans le navigateur : on n'envoie au serveur que la zone choisie,
// déjà réduite. Le serveur la compresse ensuite une dernière fois.

import { useEffect, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import { appelerApi } from '../../lib/api.js';
import { useMessageTemporaire } from '../../lib/useMessageTemporaire.js';

const POIDS_MAX_EN_OCTETS = 20 * 1024 * 1024; // limite large : seule la zone recadrée est envoyée
const TAILLE_SORTIE = 600; // la photo envoyée fait au plus 600 x 600 pixels

// Découpe la zone choisie dans l'image et renvoie un fichier carré (Blob)
function decouperImage(urlImage, zone) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const taille = Math.min(TAILLE_SORTIE, Math.round(zone.width));
      const canvas = document.createElement('canvas');
      canvas.width = taille;
      canvas.height = taille;

      const contexte = canvas.getContext('2d');
      // Fond blanc : une image PNG transparente ne devient pas noire en JPEG
      contexte.fillStyle = '#ffffff';
      contexte.fillRect(0, 0, taille, taille);
      contexte.drawImage(image, zone.x, zone.y, zone.width, zone.height, 0, 0, taille, taille);

      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Le recadrage a échoué'))),
        'image/jpeg',
        0.92,
      );
    };

    image.onerror = () => reject(new Error('Image illisible'));
    image.src = urlImage;
  });
}

export default function SectionPhoto({ photo, rechargerCv }) {
  const [message, setMessage] = useMessageTemporaire();
  const [messageErreur, setMessageErreur] = useState('');

  // Recadrage : l'image choisie (adresse temporaire), la position, le zoom, la zone retenue
  const [urlImage, setUrlImage] = useState(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [zoneRetenue, setZoneRetenue] = useState(null);
  const [enCours, setEnCours] = useState(false);

  const boiteDialogue = useRef(null);

  // Ouvre la fenêtre de recadrage dès qu'une image est choisie
  useEffect(() => {
    if (urlImage && !boiteDialogue.current?.open) {
      boiteDialogue.current?.showModal();
    }
  }, [urlImage]);

  function choisirFichier(evenement) {
    const fichier = evenement.target.files[0];
    // Permet de re-choisir le même fichier plus tard
    evenement.target.value = '';
    if (!fichier) return;

    setMessage('');
    setMessageErreur('');

    if (!fichier.type.startsWith('image/')) {
      setMessageErreur('Le fichier doit être une image (JPG, PNG ou WebP).');
      return;
    }
    if (fichier.size > POIDS_MAX_EN_OCTETS) {
      setMessageErreur('Image trop lourde : 20 Mo maximum.');
      return;
    }

    setPosition({ x: 0, y: 0 });
    setZoom(1);
    setZoneRetenue(null);
    setUrlImage(URL.createObjectURL(fichier));
  }

  // Ferme la fenêtre de recadrage sans rien enregistrer
  function fermer() {
    if (urlImage) URL.revokeObjectURL(urlImage);
    setUrlImage(null);
    setZoneRetenue(null);
  }

  async function valider() {
    if (!zoneRetenue) return;

    setEnCours(true);
    setMessageErreur('');

    try {
      const imageDecoupee = await decouperImage(urlImage, zoneRetenue);

      // Un fichier ne s'envoie pas en JSON : on utilise FormData
      const donnees = new FormData();
      donnees.append('photo', imageDecoupee, 'photo.jpg');

      await appelerApi('/cv/me/photo', { method: 'PUT', corps: donnees });
      await rechargerCv();
      fermer();
      setMessage('Photo enregistrée');
    } catch (erreur) {
      setMessageErreur(erreur.message);
    } finally {
      setEnCours(false);
    }
  }

  async function retirer() {
    if (!window.confirm('Retirer la photo ?')) return;

    setMessage('');
    setMessageErreur('');

    try {
      await appelerApi('/cv/me/photo', { method: 'DELETE' });
      await rechargerCv();
      setMessage('Photo retirée');
    } catch (erreur) {
      setMessageErreur(erreur.message);
    }
  }

  return (
    <section aria-labelledby="titre-photo">
      <h2 id="titre-photo">Photo</h2>

      <div className="photo-cv">
        {photo ? (
          <img className="photo-cv__image" src={photo} alt="Votre photo actuelle" />
        ) : (
          <p className="photo-cv__vide">Aucune photo</p>
        )}

        <div>
          <div className="photo-cv__actions">
            {/* L'input est caché : c'est le label stylé qui sert de bouton */}
            <input
              id="photo-fichier"
              className="photo-cv__fichier"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={choisirFichier}
            />
            <label htmlFor="photo-fichier" className="photo-cv__bouton">
              {photo ? 'Changer la photo' : 'Choisir une photo'}
            </label>

            {photo && (
              <button type="button" className="photo-cv__retirer" onClick={retirer}>
                Retirer
              </button>
            )}
          </div>

          <p className="photo-cv__aide">
            JPG, PNG ou WebP. Vous pourrez recadrer la photo avant de l'enregistrer.
          </p>
        </div>
      </div>

      {message && <p role="status">{message}</p>}
      {!urlImage && messageErreur && <p role="alert">{messageErreur}</p>}

      {urlImage && (
        <dialog
          ref={boiteDialogue}
          className="photo-recadrage"
          aria-labelledby="titre-recadrage"
          onClose={fermer}
        >
          <h3 id="titre-recadrage">Recadrer la photo</h3>

          <div className="photo-recadrage__zone">
            <Cropper
              image={urlImage}
              crop={position}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setPosition}
              onZoomChange={setZoom}
              onCropComplete={(zoneEnPourcent, zoneEnPixels) => setZoneRetenue(zoneEnPixels)}
            />
          </div>

          <p className="photo-recadrage__aide">Faites glisser l'image pour la placer.</p>

          <label htmlFor="photo-zoom">Zoom</label>
          <input
            id="photo-zoom"
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={zoom}
            onChange={(evenement) => setZoom(Number(evenement.target.value))}
          />

          {messageErreur && <p role="alert">{messageErreur}</p>}

          <div className="personnalisation__actions">
            <button type="button" onClick={fermer}>Annuler</button>
            <button
              type="button"
              className="personnalisation__enregistrer"
              onClick={valider}
              disabled={enCours}
            >
              {enCours ? 'Envoi...' : 'Enregistrer la photo'}
            </button>
          </div>
        </dialog>
      )}
    </section>
  );
}