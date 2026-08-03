import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import ListeTaches from '../components/ListeTaches';

export default function SousProjetDetail() {
  const { id } = useParams();
  const [sousProjet, setSousProjet] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  function chargerSousProjet() {
    return api
      .get(`/sous-projets/${id}`)
      .then((res) => setSousProjet(res.data.sous_projet))
      .catch(() => setErreur('Impossible de charger ce sous-projet.'));
  }

  useEffect(() => {
    setChargement(true);
    chargerSousProjet().finally(() => setChargement(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (chargement) return <Layout><p>Chargement...</p></Layout>;
  if (erreur) return <Layout><div className="message-erreur">{erreur}</div></Layout>;
  if (!sousProjet) return null;

  return (
    <Layout>
      <p>
        <Link to={`/projets/${sousProjet.id_projet}`}>&larr; Retour au projet</Link>
      </p>
      <h1>{sousProjet.nom_sous_projet}</h1>
      <p>{sousProjet.description}</p>
      <p>
        Statut :{' '}
        <span className={`badge-statut badge-statut-${sousProjet.statut}`}>{sousProjet.statut}</span>
        {' — '}Avancement : <strong>{sousProjet.pourcentage_avancement}%</strong>
      </p>
      <p>Équipe : {sousProjet.Equipe?.nom_equipe}</p>
      <p>
        Du {sousProjet.date_debut} au {sousProjet.date_fin_prevue}
        {sousProjet.date_fin_reelle && ` (terminé le ${sousProjet.date_fin_reelle})`}
      </p>

      <h2>Tâches</h2>
      <ListeTaches
        typeConteneur="sous_projet"
        idConteneur={sousProjet.id_sous_projet}
        idEquipe={sousProjet.id_equipe}
        onAvancementChange={chargerSousProjet}
      />
    </Layout>
  );
}