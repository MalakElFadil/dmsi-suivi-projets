import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { routeAccueil } from '../utils/roles';

export default function ProtectedRoute({ children, rolesAutorises }) {
  const { estConnecte, utilisateur, chargement } = useAuth();

  if (chargement) {
    return <div className="chargement-page">Chargement...</div>;
  }

  if (!estConnecte) {
    return <Navigate to="/login" replace />;
  }

  if (rolesAutorises && !rolesAutorises.includes(utilisateur.role)) {
    // Toujours renvoyer vers la page d'accueil DU RÔLE, jamais vers "/" en dur :
    // sinon un admin (non autorisé sur "/") serait renvoyé vers "/" à l'infini.
    return <Navigate to={routeAccueil(utilisateur.role)} replace />;
  }

  return children;
}