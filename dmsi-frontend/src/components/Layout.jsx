import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { routeAccueil } from '../utils/roles';

const LIBELLES_ROLES = {
  administrateur: 'Administrateur',
  directeur: 'Directeur',
  chef_division: 'Chef de division',
  chef_service: 'Chef de service',
  chef_equipe: "Chef d'équipe",
  membre_equipe: "Membre d'équipe",
};

const COULEURS_AVATAR = ['#0052CC', '#36B37E', '#6554C0', '#00B8D9', '#FF5630', '#FF8B00'];

function couleurAvatar(texte = '') {
  const somme = texte.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return COULEURS_AVATAR[somme % COULEURS_AVATAR.length];
}

function initiales(prenom = '', nom = '') {
  return `${prenom[0] || ''}${nom[0] || ''}`.toUpperCase();
}

export default function Layout({ children }) {
  const { utilisateur, deconnexion, estAdmin, estManager } = useAuth();
  const navigate = useNavigate();

  function gererDeconnexion() {
    deconnexion();
    navigate('/login');
  }

  return (
    <div className="layout">
      <header className="barre-principale">
        <Link to={routeAccueil(utilisateur?.role)} className="logo">
          <span className="logo-icone">D</span>
          DMSI Suivi
        </Link>

        <div className="barre-recherche">
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none">
            <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M18 18l-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input type="text" placeholder="Rechercher..." disabled />
        </div>

        <div className="barre-principale-droite">
          <span className="libelle-role">{LIBELLES_ROLES[utilisateur?.role] || utilisateur?.role}</span>
          <div className="avatar" style={{ background: couleurAvatar(utilisateur?.email || '') }}>
            {initiales(utilisateur?.prenom, utilisateur?.nom)}
          </div>
          <button className="bouton-fantome" onClick={gererDeconnexion}>
            Déconnexion
          </button>
        </div>
      </header>

      <nav className="barre-onglets">
        {estAdmin ? (
          // Rôle purement technique : aucune visibilité sur les projets/équipes.
          <NavLink to="/administration" className={({ isActive }) => (isActive ? 'onglet onglet-actif' : 'onglet')}>
            Administration
          </NavLink>
        ) : (
          <>
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'onglet onglet-actif' : 'onglet')}>
              Tableau de bord
            </NavLink>
            <NavLink to="/projets" className={({ isActive }) => (isActive ? 'onglet onglet-actif' : 'onglet')}>
              Projets
            </NavLink>
            {estManager && (
              <NavLink to="/equipes" className={({ isActive }) => (isActive ? 'onglet onglet-actif' : 'onglet')}>
                Équipes
              </NavLink>
            )}
          </>
        )}
      </nav>

      <main className="contenu">{children}</main>
    </div>
  );
}