import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projets from './pages/Projets';
import ProjetDetail from './pages/ProjetDetail';
import Equipes from './pages/Equipes';
import Administration from './pages/Administration';
import EquipeDetail from './pages/EquipeDetail';
import SousProjetDetail from './pages/SousProjetDetail';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/projets"
            element={
              <ProtectedRoute>
                <Projets />
              </ProtectedRoute>
            }
          />

          <Route
            path="/projets/:id"
            element={
              <ProtectedRoute>
                <ProjetDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="/sous-projets/:id"
            element={
              <ProtectedRoute>
                <SousProjetDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="/equipes"
            element={
              <ProtectedRoute rolesAutorises={['directeur', 'chef_division', 'chef_service', 'chef_equipe']}>
                <Equipes />
              </ProtectedRoute>
            }
          />

          <Route
            path="/equipes/:id"
            element={
              <ProtectedRoute rolesAutorises={['directeur', 'chef_division', 'chef_service', 'chef_equipe']}>
                <EquipeDetail />
              </ProtectedRoute>
           }
         />

          <Route
            path="/administration"
            element={
              <ProtectedRoute rolesAutorises={['administrateur']}>
                <Administration />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}