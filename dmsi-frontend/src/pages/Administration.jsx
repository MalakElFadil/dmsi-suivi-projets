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

      {chargement && <p>Chargement...</p>}
      {erreur && <div className="message-erreur">{erreur}</div>}

      <h2>Divisions</h2>
      <ul>
        {divisions.map((d) => (
          <li key={d.id_division}>{d.nom_division}</li>
        ))}
      </ul>

      <h2>Services</h2>
      <ul>
        {services.map((s) => (
          <li key={s.id_service}>
            {s.nom_service} ({s.Division?.nom_division})
          </li>
        ))}
      </ul>

      <p className="note">
        La gestion des comptes utilisateurs sera ajoutée dans une prochaine étape.
      </p>
    </Layout>
  );
}