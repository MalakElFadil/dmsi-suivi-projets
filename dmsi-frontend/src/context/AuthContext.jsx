import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

// Rôles managers : mêmes fonctionnalités de gestion des projets/sous-projets
// (voir cahier des charges — délégation hiérarchique en cascade)
export const ROLES_MANAGERS = ['directeur', 'chef_division', 'chef_service', 'chef_equipe'];

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  // Au premier chargement de l'app, on tente de restaurer la session
  // à partir du token stocké (utilisateur qui rafraîchit la page).
  useEffect(() => {
    const token = localStorage.getItem('dmsi_token');
    const utilisateurStocke = localStorage.getItem('dmsi_utilisateur');

    if (token && utilisateurStocke) {
      setUtilisateur(JSON.parse(utilisateurStocke));
      // On vérifie que le token est toujours valide auprès du serveur.
      api
        .get('/auth/me')
        .then((res) => {
          setUtilisateur(res.data.utilisateur);
          localStorage.setItem('dmsi_utilisateur', JSON.stringify(res.data.utilisateur));
        })
        .catch(() => {
          // L'intercepteur axios gère déjà la redirection en cas de 401
        })
        .finally(() => setChargement(false));
    } else {
      setChargement(false);
    }
  }, []);

  async function connexion(email, mot_de_passe) {
    const res = await api.post('/auth/login', { email, mot_de_passe });
    const { token, utilisateur: u } = res.data;
    localStorage.setItem('dmsi_token', token);
    localStorage.setItem('dmsi_utilisateur', JSON.stringify(u));
    setUtilisateur(u);
    return u;
  }

  function deconnexion() {
    localStorage.removeItem('dmsi_token');
    localStorage.removeItem('dmsi_utilisateur');
    setUtilisateur(null);
  }

  const estManager = utilisateur ? ROLES_MANAGERS.includes(utilisateur.role) : false;
  const estAdmin = utilisateur?.role === 'administrateur';
  const estMembreEquipe = utilisateur?.role === 'membre_equipe';

  const valeur = {
    utilisateur,
    chargement,
    estConnecte: !!utilisateur,
    estManager,
    estAdmin,
    estMembreEquipe,
    connexion,
    deconnexion,
  };

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexte = useContext(AuthContext);
  if (!contexte) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return contexte;
}