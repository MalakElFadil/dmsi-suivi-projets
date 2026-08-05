import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import ListeTaches from '../components/ListeTaches';
import StatusBadge from '../components/ui/StatusBadge';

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
  }, [id]);

  if (chargement) return <Layout><p className="sous-titre-page">Chargement...</p></Layout>;
  if (erreur) return <Layout><div className="message-erreur">{erreur}</div></Layout>;
  if (!sousProjet) return null;

  return (
    <Layout>
      <Link to={`/projets/${sousProjet.id_projet}`} style={{ fontSize: '0.85rem', fontWeight: 500 }}>
        &larr; Retour au projet principal
      </Link>

      <div className="entete-page" style={{ marginTop: '12px' }}>
        <h1>{sousProjet.nom_sous_projet}</h1>
        <p className="sous-titre-page">{sousProjet.description}</p>

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center', marginTop: '12px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <strong>Statut :</strong> <StatusBadge statut={sousProjet.statut} />
          </span>
          <span><strong>Avancement :</strong> {sousProjet.pourcentage_avancement}%</span>
          <span><strong>Équipe :</strong> {sousProjet.Equipe?.nom_equipe}</span>
          <span>
            <strong>Période :</strong> Du {sousProjet.date_debut} au {sousProjet.date_fin_prevue}
            {sousProjet.date_fin_reelle && ` (Clôturé le ${sousProjet.date_fin_reelle})`}
          </span>
        </div>
      </div>

      <h2>Tâches associées</h2>
      <ListeTaches
        typeConteneur="sous_projet"
        idConteneur={sousProjet.id_sous_projet}
        idEquipe={sousProjet.id_equipe}
        onAvancementChange={chargerSousProjet}
      />
    </Layout>
  );
}