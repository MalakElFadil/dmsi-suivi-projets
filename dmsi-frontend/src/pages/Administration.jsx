import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';

export default function Administration() {
  const [divisions, setDivisions] = useState([]);
  const [services, setServices] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    Promise.all([api.get('/divisions'), api.get('/services')])
      .then(([resDiv, resServ]) => {
        setDivisions(resDiv.data.divisions);
        setServices(resServ.data.services);
      })
      .catch(() => setErreur('Impossible de charger les données d\'administration.'))
      .finally(() => setChargement(false));
  }, []);

  return (
    <Layout>
      <h1>Administration</h1>

      {chargement && <p className="text-ink-secondary mt-4">Chargement...</p>}
      {erreur && <div className="alert-error mt-4">{erreur}</div>}

      <h2>Divisions</h2>
      <div className="panel divide-y divide-line">
        {divisions.map((d) => (
          <div key={d.id_division} className="px-4 py-2.5 text-sm text-ink-primary">
            {d.nom_division}
          </div>
        ))}
        {divisions.length === 0 && !chargement && (
          <p className="px-4 py-3 text-sm text-ink-secondary">Aucune division.</p>
        )}
      </div>

      <h2>Services</h2>
      <div className="panel divide-y divide-line">
        {services.map((s) => (
          <div key={s.id_service} className="px-4 py-2.5 text-sm text-ink-primary flex justify-between">
            <span>{s.nom_service}</span>
            <span className="text-ink-secondary">{s.Division?.nom_division}</span>
          </div>
        ))}
        {services.length === 0 && !chargement && (
          <p className="px-4 py-3 text-sm text-ink-secondary">Aucun service.</p>
        )}
      </div>

      <p className="note mt-6">
        La gestion des comptes utilisateurs sera ajoutée dans une prochaine étape.
      </p>
    </Layout>
  );
}
