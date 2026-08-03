import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const { connexion } = useAuth();
  const navigate = useNavigate();

  async function gererSoumission(e) {
    e.preventDefault();
    setErreur('');
    setEnvoiEnCours(true);
    try {
      await connexion(email, motDePasse);
      navigate('/');
    } catch (err) {
      const message = err.response?.data?.message || 'Impossible de se connecter. Réessayez.';
      setErreur(message);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <div className="page-login">
      <form className="carte-login" onSubmit={gererSoumission}>
        <h1>Plateforme de suivi des projets</h1>
        <p className="sous-titre">DMSI — Connexion</p>

        {erreur && <div className="message-erreur">{erreur}</div>}

        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />

        <label htmlFor="mot_de_passe">Mot de passe</label>
        <input
          id="mot_de_passe"
          type="password"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          required
        />

        <button type="submit" disabled={envoiEnCours}>
          {envoiEnCours ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}