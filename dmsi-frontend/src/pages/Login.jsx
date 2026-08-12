import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { routeAccueil } from '../utils/roles';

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
      const utilisateur = await connexion(email, motDePasse);
      navigate(routeAccueil(utilisateur.role));
    } catch (err) {
      const message = err.response?.data?.message || 'Impossible de se connecter. Réessayez.';
      setErreur(message);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <div className="page-connexion">
      <form className="carte-connexion" onSubmit={gererSoumission}>
        <div className="carte-connexion-logo">
          <span className="logo-icone">D</span>
          <span className="logo" style={{ fontSize: '1.05rem' }}>DMSI Suivi</span>
        </div>

        <p className="carte-connexion-titre">Plateforme de suivi des projets</p>
        <p className="carte-connexion-soustitre">Connexion à votre espace</p>

        {erreur && <div className="alert-error">{erreur}</div>}

        <label className="field-label" htmlFor="email">E-mail</label>
        <input
          id="email"
          type="email"
          className="field-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />

        <label className="field-label" htmlFor="mot_de_passe">Mot de passe</label>
        <input
          id="mot_de_passe"
          type="password"
          className="field-input"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          required
        />

        <button type="submit" className="btn" style={{ width: '100%', marginTop: 20 }} disabled={envoiEnCours}>
          {envoiEnCours ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}