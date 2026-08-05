import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protège une route : redirige vers /login si l'utilisateur n'est pas connecté.
 * Optionnellement, restreint l'accès à une liste de rôles autorisés via `rolesAutorises`.
 *
 * Usage :
 *   <ProtectedRoute><Dashboard /></ProtectedRoute>
 *   <ProtectedRoute rolesAutorises={['administrateur']}><GestionComptes /></ProtectedRoute>
 */
export default function ProtectedRoute({ children, rolesAutorises }) {
  const { estConnecte, utilisateur, chargement } = useAuth();

  if (chargement) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center text-ink-secondary text-sm">
        Chargement...
      </div>
    );
  }

  if (!estConnecte) {
    return <Navigate to="/login" replace />;
  }

  if (rolesAutorises && !rolesAutorises.includes(utilisateur.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
