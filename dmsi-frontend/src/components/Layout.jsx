import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LIBELLES_ROLES = {
  administrateur: 'Administrateur',
  directeur: 'Directeur',
  chef_division: 'Chef de division',
  chef_service: 'Chef de service',
  chef_equipe: "Chef d'équipe",
  membre_equipe: "Membre d'équipe",
};

export default function Layout({ children }) {
  const { utilisateur, deconnexion, estAdmin, estManager } = useAuth();
  const navigate = useNavigate();

  function gererDeconnexion() {
    deconnexion();
    navigate('/login');
  }

  return (
    <div className="layout">
      <header className="entete">
        <Link to="/" className="entete-titre">
          DMSI — Suivi des projets
        </Link>

        <nav className="entete-nav">
          <Link to="/">Tableau de bord</Link>
          <Link to="/projets">Projets</Link>
          {estManager && <Link to="/equipes">Équipes</Link>}
          {estAdmin && <Link to="/administration">Administration</Link>}
        </nav>

        <div className="entete-utilisateur">
          <span>
            {utilisateur?.prenom} {utilisateur?.nom}
            <small> — {LIBELLES_ROLES[utilisateur?.role] || utilisateur?.role}</small>
          </span>
          <button onClick={gererDeconnexion}>Déconnexion</button>
        </div>
      </header>

      <main className="contenu">{children}</main>
    </div>
  );
}