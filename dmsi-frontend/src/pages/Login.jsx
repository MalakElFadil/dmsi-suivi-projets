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
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-4">
      <form
        className="w-full max-w-sm panel bg-surface p-8"
        onSubmit={gererSoumission}
      >
        <div className="flex items-center gap-2 mb-6">
          <span className="w-2 h-7 bg-gold-400 rounded-sm" aria-hidden="true" />
          <span className="text-ink-primary font-semibold tracking-wide text-lg">DMSI</span>
        </div>

        <h1 className="text-lg">Plateforme de suivi des projets</h1>
        <p className="text-sm text-ink-secondary mb-4">Connexion à votre espace</p>

        {erreur && <div className="alert-error mb-2">{erreur}</div>}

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

        <button type="submit" className="btn w-full mt-6" disabled={envoiEnCours}>
          {envoiEnCours ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}