// Gestion des utilisateurs (page réservée aux administrateurs) :
// voir tous les comptes, changer un rôle, supprimer un compte, ouvrir le CV d'un étudiant.

import './ListeCV.css';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { appelerApi } from '../../lib/api.js';
import { supprimerJeton } from '../../lib/session.js';
import { useMessageTemporaire } from '../../lib/useMessageTemporaire.js';

const ROLES = [
  { id: 'ETUDIANT', nom: 'Étudiant' },
  { id: 'ADMIN', nom: 'Administrateur' },
];

export default function PageAdminUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState(null);
  const [monIdentifiant, setMonIdentifiant] = useState(null);
  const [messageErreur, setMessageErreur] = useState(''); // erreur de chargement de la page
  const [erreurAction, setErreurAction] = useState(''); // erreur après un clic (rôle, suppression)
  const [message, setMessage] = useMessageTemporaire();
  const [recherche, setRecherche] = useState('');
  const naviguer = useNavigate();

  const charger = useCallback(async () => {
    try {
      // On charge aussi son propre profil, pour interdire les actions sur son propre compte
      const [liste, moi] = await Promise.all([
        appelerApi('/admin/utilisateurs'),
        appelerApi('/auth/me'),
      ]);
      setUtilisateurs(liste);
      setMonIdentifiant(moi.id);
    } catch (erreur) {
      if (erreur.statut === 401) {
        supprimerJeton();
        naviguer('/connexion');
        return;
      }
      if (erreur.statut === 403) {
        setMessageErreur('Cette page est réservée aux administrateurs.');
        return;
      }
      setMessageErreur(erreur.message);
    }
  }, [naviguer]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function changerRole(utilisateur, nouveauRole) {
    if (nouveauRole === utilisateur.role) return;

    const nomComplet = `${utilisateur.prenom} ${utilisateur.nom}`;
    const question =
      nouveauRole === 'ADMIN'
        ? `Donner les droits d'administrateur à ${nomComplet} ?`
        : `Retirer les droits d'administrateur à ${nomComplet} ?`;
    if (!window.confirm(question)) return;

    setMessage('');
    setErreurAction('');

    try {
      await appelerApi(`/admin/utilisateurs/${utilisateur.id}/role`, {
        method: 'PATCH',
        corps: { role: nouveauRole },
      });
      await charger();
      setMessage('Rôle modifié');
    } catch (erreur) {
      setErreurAction(erreur.message);
    }
  }

  async function supprimer(utilisateur) {
    const nomComplet = `${utilisateur.prenom} ${utilisateur.nom}`;
    if (!window.confirm(`Supprimer le compte de ${nomComplet} et son CV ? Cette action est définitive.`)) {
      return;
    }

    setMessage('');
    setErreurAction('');

    try {
      await appelerApi(`/admin/utilisateurs/${utilisateur.id}`, { method: 'DELETE' });
      await charger();
      setMessage('Compte supprimé');
    } catch (erreur) {
      setErreurAction(erreur.message);
    }
  }

  if (messageErreur) {
    return (
      <main className="admin-utilisateurs">
        <p role="alert">{messageErreur}</p>
      </main>
    );
  }

  if (!utilisateurs) {
    return (
      <main className="admin-utilisateurs">
        <p>Chargement...</p>
      </main>
    );
  }

  const texteCherche = recherche.trim().toLowerCase();
  const utilisateursAffiches = utilisateurs.filter((utilisateur) =>
    `${utilisateur.prenom} ${utilisateur.nom} ${utilisateur.email} ${utilisateur.classe}`
      .toLowerCase()
      .includes(texteCherche),
  );

  return (
    <main className="admin-utilisateurs">
      <header className="liste-cv__entete">
        <h1>Utilisateurs</h1>
        <Link to="/cv" className="liste-cv__lien">Voir les CV</Link>
      </header>

      <div className="liste-cv__outils">
        <div>
          <label htmlFor="recherche-utilisateur">Rechercher</label>
          <input
            id="recherche-utilisateur"
            type="search"
            placeholder="Nom, e-mail, classe..."
            value={recherche}
            onChange={(evenement) => setRecherche(evenement.target.value)}
          />
        </div>
      </div>

      {message && <p role="status" className="admin-utilisateurs__message">{message}</p>}
      {erreurAction && <p role="alert" className="admin-utilisateurs__message">{erreurAction}</p>}

      <div className="admin-utilisateurs__zone">
        <table>
          <thead>
            <tr>
              <th scope="col">Nom</th>
              <th scope="col">E-mail</th>
              <th scope="col">Classe</th>
              <th scope="col">Rôle</th>
              <th scope="col">CV</th>
              <th scope="col"><span className="admin-utilisateurs__cache">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {utilisateursAffiches.map((utilisateur) => {
              const estMonCompte = utilisateur.id === monIdentifiant;

              return (
                <tr key={utilisateur.id}>
                  <td>
                    {utilisateur.prenom} {utilisateur.nom}
                    {estMonCompte && <span className="admin-utilisateurs__moi"> (vous)</span>}
                  </td>
                  <td>{utilisateur.email}</td>
                  <td>
                    {utilisateur.classe}
                    {utilisateur.anneeBTS ? ` - année ${utilisateur.anneeBTS}` : ''}
                  </td>
                  <td>
                    <select
                      aria-label={`Rôle de ${utilisateur.prenom} ${utilisateur.nom}`}
                      value={utilisateur.role}
                      disabled={estMonCompte}
                      onChange={(evenement) => changerRole(utilisateur, evenement.target.value)}
                    >
                      {ROLES.map((role) => (
                        <option key={role.id} value={role.id}>{role.nom}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {utilisateur.cv ? (
                      <>
                        <span className={utilisateur.cv.visible ? 'badge badge--public' : 'badge badge--prive'}>
                          {utilisateur.cv.visible ? 'Public' : 'Non public'}
                        </span>{' '}
                        <Link to={`/cv/${utilisateur.cv.id}`}>Voir</Link>
                      </>
                    ) : (
                      <span className="admin-utilisateurs__aucun">Aucun CV</span>
                    )}
                  </td>
                  <td>
                    {!estMonCompte && (
                      <button
                        type="button"
                        className="admin-utilisateurs__supprimer"
                        onClick={() => supprimer(utilisateur)}
                      >
                        Supprimer
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {utilisateursAffiches.length === 0 && (
          <p className="liste-cv__vide admin-utilisateurs__vide">Aucun utilisateur ne correspond.</p>
        )}
      </div>
    </main>
  );
}
