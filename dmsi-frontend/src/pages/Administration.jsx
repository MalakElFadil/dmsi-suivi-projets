import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';

const LIBELLES_ROLES = {
  administrateur: 'Administrateur',
  directeur: 'Directeur',
  chef_division: 'Chef de division',
  chef_service: 'Chef de service',
  chef_equipe: "Chef d'équipe",
  membre_equipe: "Membre d'équipe",
};

export default function Administration() {
  const [onglet, setOnglet] = useState('utilisateurs');

  const [divisions, setDivisions] = useState([]);
  const [services, setServices] = useState([]);
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  function chargerTout() {
    setChargement(true);
    return Promise.all([
      api.get('/divisions'),
      api.get('/services'),
      api.get('/utilisateurs'),
    ])
      .then(([resDiv, resServ, resUtil]) => {
        setDivisions(resDiv.data.divisions);
        setServices(resServ.data.services);
        setUtilisateurs(resUtil.data.utilisateurs);
        setErreur('');
      })
      .catch(() => setErreur('Impossible de charger les données d\'administration.'))
      .finally(() => setChargement(false));
  }

  useEffect(() => {
    chargerTout();
  }, []);

  return (
    <Layout>
      <div className="entete-page">
        <h1>Administration</h1>
        <p className="sous-titre-page">
          Gestion des comptes utilisateurs, des divisions et des services.
        </p>
      </div>

      {erreur && <div className="alert-error">{erreur}</div>}

      <div className="barre-onglets" style={{ marginBottom: 20, padding: 0 }}>
        <button
          className={onglet === 'utilisateurs' ? 'onglet onglet-actif' : 'onglet bouton-fantome'}
          onClick={() => setOnglet('utilisateurs')}
        >
          Utilisateurs ({utilisateurs.length})
        </button>
        <button
          className={onglet === 'divisions' ? 'onglet onglet-actif' : 'onglet bouton-fantome'}
          onClick={() => setOnglet('divisions')}
        >
          Divisions ({divisions.length})
        </button>
        <button
          className={onglet === 'services' ? 'onglet onglet-actif' : 'onglet bouton-fantome'}
          onClick={() => setOnglet('services')}
        >
          Services ({services.length})
        </button>
      </div>

      {chargement && <p className="sous-titre-page">Chargement...</p>}

      {!chargement && onglet === 'utilisateurs' && (
        <PanneauUtilisateurs
          utilisateurs={utilisateurs}
          divisions={divisions}
          services={services}
          onChange={chargerTout}
        />
      )}
      {!chargement && onglet === 'divisions' && (
        <PanneauDivisions divisions={divisions} onChange={chargerTout} />
      )}
      {!chargement && onglet === 'services' && (
        <PanneauServices services={services} divisions={divisions} onChange={chargerTout} />
      )}
    </Layout>
  );
}

/* ============================================================
   Utilisateurs
   ============================================================ */
function PanneauUtilisateurs({ utilisateurs, divisions, services, onChange }) {
  const vide = { nom: '', prenom: '', email: '', mot_de_passe: '', role: 'membre_equipe', id_division: '', id_service: '' };
  const [enEdition, setEnEdition] = useState(null); // null = fermé, 'nouveau' ou id_utilisateur
  const [form, setForm] = useState(vide);
  const [erreurForm, setErreurForm] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  function ouvrirCreation() {
    setForm(vide);
    setErreurForm('');
    setEnEdition('nouveau');
  }

  function ouvrirEdition(u) {
    setForm({
      nom: u.nom, prenom: u.prenom, email: u.email, mot_de_passe: '',
      role: u.role, id_division: u.id_division ?? '', id_service: u.id_service ?? '',
    });
    setErreurForm('');
    setEnEdition(u.id_utilisateur);
  }

  async function soumettre(e) {
    e.preventDefault();
    setErreurForm('');
    setEnvoiEnCours(true);
    const payload = {
      ...form,
      id_division: form.id_division || null,
      id_service: form.id_service || null,
    };
    try {
      if (enEdition === 'nouveau') {
        if (!payload.mot_de_passe) {
          setErreurForm('Le mot de passe est requis à la création.');
          setEnvoiEnCours(false);
          return;
        }
        await api.post('/auth/register', payload);
      } else {
        if (!payload.mot_de_passe) delete payload.mot_de_passe;
        await api.put(`/utilisateurs/${enEdition}`, payload);
      }
      setEnEdition(null);
      onChange();
    } catch (err) {
      setErreurForm(err.response?.data?.message || 'Une erreur est survenue.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function supprimer(u) {
    if (!confirm(`Supprimer le compte de ${u.prenom} ${u.nom} ?`)) return;
    try {
      await api.delete(`/utilisateurs/${u.id_utilisateur}`);
      onChange();
    } catch (err) {
      alert(err.response?.data?.message || 'Suppression impossible.');
    }
  }

  return (
    <div className="panneau">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ marginTop: 0 }}>Utilisateurs</h2>
        {enEdition === null && <button className="btn" onClick={ouvrirCreation}>+ Nouvel utilisateur</button>}
      </div>

      {enEdition !== null && (
        <form className="formulaire" onSubmit={soumettre} style={{ marginBottom: 20 }}>
          {erreurForm && <div className="alert-error">{erreurForm}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <div>
              <label className="field-label">Prénom</label>
              <input className="field-input" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required />
            </div>
            <div>
              <label className="field-label">Nom</label>
              <input className="field-input" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
            </div>
          </div>

          <label className="field-label">E-mail</label>
          <input className="field-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />

          <label className="field-label">Mot de passe {enEdition !== 'nouveau' && '(laisser vide pour ne pas changer)'}</label>
          <input className="field-input" type="password" value={form.mot_de_passe} onChange={(e) => setForm({ ...form, mot_de_passe: e.target.value })} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
            <div>
              <label className="field-label">Rôle</label>
              <select className="field-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {Object.entries(LIBELLES_ROLES).map(([valeur, libelle]) => (
                  <option key={valeur} value={valeur}>{libelle}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Division</label>
              <select className="field-input" value={form.id_division} onChange={(e) => setForm({ ...form, id_division: e.target.value })}>
                <option value="">—</option>
                {divisions.map((d) => (
                  <option key={d.id_division} value={d.id_division}>{d.nom_division}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Service</label>
              <select className="field-input" value={form.id_service} onChange={(e) => setForm({ ...form, id_service: e.target.value })}>
                <option value="">—</option>
                {services.map((s) => (
                  <option key={s.id_service} value={s.id_service}>{s.nom_service}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn" type="submit" disabled={envoiEnCours}>
              {envoiEnCours ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button type="button" className="bouton-fantome" onClick={() => setEnEdition(null)}>Annuler</button>
          </div>
        </form>
      )}

      <table className="tableau-simple">
        <thead>
          <tr>
            <th>Nom</th>
            <th>E-mail</th>
            <th>Rôle</th>
            <th>Division / Service</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {utilisateurs.map((u) => (
            <tr key={u.id_utilisateur}>
              <td>{u.prenom} {u.nom}</td>
              <td>{u.email}</td>
              <td>{LIBELLES_ROLES[u.role] || u.role}</td>
              <td>
                {divisions.find((d) => d.id_division === u.id_division)?.nom_division || '—'}
                {' / '}
                {services.find((s) => s.id_service === u.id_service)?.nom_service || '—'}
              </td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                <button className="bouton-fantome" onClick={() => ouvrirEdition(u)}>Modifier</button>
                <button className="bouton-fantome" onClick={() => supprimer(u)}>Supprimer</button>
              </td>
            </tr>
          ))}
          {utilisateurs.length === 0 && (
            <tr><td colSpan={5} className="sous-titre-page">Aucun utilisateur.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================
   Divisions
   ============================================================ */
function PanneauDivisions({ divisions, onChange }) {
  const vide = { nom_division: '', description: '' };
  const [enEdition, setEnEdition] = useState(null);
  const [form, setForm] = useState(vide);
  const [erreurForm, setErreurForm] = useState('');

  async function soumettre(e) {
    e.preventDefault();
    setErreurForm('');
    try {
      if (enEdition === 'nouveau') {
        await api.post('/divisions', form);
      } else {
        await api.put(`/divisions/${enEdition}`, form);
      }
      setEnEdition(null);
      onChange();
    } catch (err) {
      setErreurForm(err.response?.data?.message || 'Une erreur est survenue.');
    }
  }

  async function supprimer(d) {
    if (!confirm(`Supprimer la division "${d.nom_division}" ?`)) return;
    try {
      await api.delete(`/divisions/${d.id_division}`);
      onChange();
    } catch (err) {
      alert(err.response?.data?.message || 'Suppression impossible.');
    }
  }

  return (
    <div className="panneau">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ marginTop: 0 }}>Divisions</h2>
        {enEdition === null && (
          <button className="btn" onClick={() => { setForm(vide); setErreurForm(''); setEnEdition('nouveau'); }}>
            + Nouvelle division
          </button>
        )}
      </div>

      {enEdition !== null && (
        <form className="formulaire" onSubmit={soumettre} style={{ marginBottom: 20 }}>
          {erreurForm && <div className="alert-error">{erreurForm}</div>}
          <label className="field-label">Nom de la division</label>
          <input className="field-input" value={form.nom_division} onChange={(e) => setForm({ ...form, nom_division: e.target.value })} required />
          <label className="field-label">Description</label>
          <textarea className="field-input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn" type="submit">Enregistrer</button>
            <button type="button" className="bouton-fantome" onClick={() => setEnEdition(null)}>Annuler</button>
          </div>
        </form>
      )}

      <table className="tableau-simple">
        <thead>
          <tr><th>Nom</th><th>Description</th><th></th></tr>
        </thead>
        <tbody>
          {divisions.map((d) => (
            <tr key={d.id_division}>
              <td>{d.nom_division}</td>
              <td className="sous-titre-page">{d.description || '—'}</td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                <button
                  className="bouton-fantome"
                  onClick={() => { setForm({ nom_division: d.nom_division, description: d.description || '' }); setErreurForm(''); setEnEdition(d.id_division); }}
                >
                  Modifier
                </button>
                <button className="bouton-fantome" onClick={() => supprimer(d)}>Supprimer</button>
              </td>
            </tr>
          ))}
          {divisions.length === 0 && (
            <tr><td colSpan={3} className="sous-titre-page">Aucune division.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================
   Services
   ============================================================ */
function PanneauServices({ services, divisions, onChange }) {
  const vide = { nom_service: '', description: '', id_division: '' };
  const [enEdition, setEnEdition] = useState(null);
  const [form, setForm] = useState(vide);
  const [erreurForm, setErreurForm] = useState('');

  async function soumettre(e) {
    e.preventDefault();
    setErreurForm('');
    if (!form.id_division) {
      setErreurForm('La division est requise.');
      return;
    }
    try {
      if (enEdition === 'nouveau') {
        await api.post('/services', form);
      } else {
        await api.put(`/services/${enEdition}`, form);
      }
      setEnEdition(null);
      onChange();
    } catch (err) {
      setErreurForm(err.response?.data?.message || 'Une erreur est survenue.');
    }
  }

  async function supprimer(s) {
    if (!confirm(`Supprimer le service "${s.nom_service}" ?`)) return;
    try {
      await api.delete(`/services/${s.id_service}`);
      onChange();
    } catch (err) {
      alert(err.response?.data?.message || 'Suppression impossible.');
    }
  }

  return (
    <div className="panneau">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ marginTop: 0 }}>Services</h2>
        {enEdition === null && (
          <button className="btn" onClick={() => { setForm(vide); setErreurForm(''); setEnEdition('nouveau'); }}>
            + Nouveau service
          </button>
        )}
      </div>

      {enEdition !== null && (
        <form className="formulaire" onSubmit={soumettre} style={{ marginBottom: 20 }}>
          {erreurForm && <div className="alert-error">{erreurForm}</div>}
          <label className="field-label">Nom du service</label>
          <input className="field-input" value={form.nom_service} onChange={(e) => setForm({ ...form, nom_service: e.target.value })} required />
          <label className="field-label">Division de rattachement</label>
          <select className="field-input" value={form.id_division} onChange={(e) => setForm({ ...form, id_division: e.target.value })} required>
            <option value="">Sélectionner...</option>
            {divisions.map((d) => (
              <option key={d.id_division} value={d.id_division}>{d.nom_division}</option>
            ))}
          </select>
          <label className="field-label">Description</label>
          <textarea className="field-input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn" type="submit">Enregistrer</button>
            <button type="button" className="bouton-fantome" onClick={() => setEnEdition(null)}>Annuler</button>
          </div>
        </form>
      )}

      <table className="tableau-simple">
        <thead>
          <tr><th>Nom</th><th>Division</th><th>Description</th><th></th></tr>
        </thead>
        <tbody>
          {services.map((s) => (
            <tr key={s.id_service}>
              <td>{s.nom_service}</td>
              <td>{s.Division?.nom_division || '—'}</td>
              <td className="sous-titre-page">{s.description || '—'}</td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                <button
                  className="bouton-fantome"
                  onClick={() => { setForm({ nom_service: s.nom_service, description: s.description || '', id_division: s.id_division }); setErreurForm(''); setEnEdition(s.id_service); }}
                >
                  Modifier
                </button>
                <button className="bouton-fantome" onClick={() => supprimer(s)}>Supprimer</button>
              </td>
            </tr>
          ))}
          {services.length === 0 && (
            <tr><td colSpan={4} className="sous-titre-page">Aucun service.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}