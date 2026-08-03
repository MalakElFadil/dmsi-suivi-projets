import axios from 'axios';

// L'URL de l'API backend. En dev, WampServer/Node tourne sur le port 5000.
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Ajoute automatiquement le token JWT (stocké après connexion) à chaque requête.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dmsi_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si le serveur répond 401 (token invalide/expiré), on déconnecte proprement
// et on renvoie vers la page de connexion.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('dmsi_token');
      localStorage.removeItem('dmsi_utilisateur');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;