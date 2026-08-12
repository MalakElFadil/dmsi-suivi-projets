import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import ListeTaches from '../components/ListeTaches';
import StatusBadge from '../components/ui/StatusBadge';
import MetaBar from '../components/ui/MetaBar';
import { IconeStatut, IconeAvancement, IconeEquipe, IconeCalendrier } from '../components/ui/icones';

const COULEURS_STATUT = {
  planifie: '#5E6C84',
  en_cours: '#0052CC',
  en_retard: '#DE350B',
  termine: '#36B37E',
};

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

        <MetaBar
          items={[
            { icone: IconeStatut, label: 'Statut', valeur: <StatusBadge statut={sousProjet.statut} /> },
            { icone: IconeAvancement, label: 'Avancement', valeur: `${sousProjet.pourcentage_avancement}%` },
            { icone: IconeEquipe, label: 'Équipe', valeur: sousProjet.Equipe?.nom_equipe },
            {
              icone: IconeCalendrier,
              label: sousProjet.date_fin_reelle ? 'Clôturé le' : 'Période',
              valeur: sousProjet.date_fin_reelle
                ? sousProjet.date_fin_reelle
                : `${sousProjet.date_debut} → ${sousProjet.date_fin_prevue}`,
            },
          ]}
        />

        <div className="barre-progression" style={{ marginTop: '14px', maxWidth: '480px' }}>
          <div
            className="barre-progression-remplissage"
            style={{
              width: `${sousProjet.pourcentage_avancement}%`,
              background: COULEURS_STATUT[sousProjet.statut] || '#0052CC',
            }}
          />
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
