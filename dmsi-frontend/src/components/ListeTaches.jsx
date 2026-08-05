import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge, { PriorityBadge } from './ui/StatusBadge';
import Avatar from './ui/Avatar';

const LIBELLES_STATUT = {
  a_faire: 'À faire',
  en_cours: 'En cours',
  terminee: 'Terminée',
  en_retard: 'En retard',
};

const STATUTS_POSSIBLES = ['a_faire', 'en_cours', 'terminee', 'en_retard'];

/**
 * Liste + gestion des tâches d'un conteneur (un Projet OU un Sous-projet,
 * jamais les deux — voir cahier des charges). Réutilisé sur la page Projet
 * (tâches directes) et la page Sous-projet.
 *
 * Props :
 *  - typeConteneur : 'projet' | 'sous_projet'
 *  - idConteneur   : id du projet ou du sous-projet
 *  - idEquipe      : équipe propriétaire (pour peupler l'affectation)
 *  - onAvancementChange : callback appelé après tout changement pouvant
 *                          affecter le % d'avancement (création, statut, suppression)
 */
export default function ListeTaches({ typeConteneur, idConteneur, idEquipe, onAvancementChange }) {
  const { estManager, estMembreEquipe, utilisateur } = useAuth();

  const [taches, setTaches] = useState([]);
  const [membresEquipe, setMembresEquipe] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [priorite, setPriorite] = useState('moyenne');
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const parametreConteneur = typeConteneur === 'projet' ? 'id_projet' : 'id_sous_projet';

  function chargerTaches() {
    return api
      .get(`/taches?${parametreConteneur}=${idConteneur}`)
      .then((res) => setTaches(res.data.taches))
      .catch(() => setErreur('Impossible de charger les tâches.'));
  }

  useEffect(() => {
    const promesses = [chargerTaches()];
    if (estManager && idEquipe) {
      promesses.push(
        api.get(`/equipes/${idEquipe}`).then((res) => setMembresEquipe(res.data.equipe.membres || []))
      );
    }
    Promise.all(promesses).finally(() => setChargement(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeConteneur, idConteneur, idEquipe, estManager]);

  async function gererCreation(e) {
    e.preventDefault();
    setErreurFormulaire('');
    setEnvoiEnCours(true);
    try {
      await api.post('/taches', {
        [parametreConteneur]: idConteneur,
        titre,
        description,
        date_debut: dateDebut,
        date_fin: dateFin,
        priorite,
      });
      setTitre('');
      setDescription('');
      setDateDebut('');
      setDateFin('');
      setPriorite('moyenne');
      await chargerTaches();
      onAvancementChange?.();
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || 'Impossible de créer la tâche.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function gererAffectation(idTache, idResponsableTache) {
    setErreur('');
    try {
      await api.put(`/taches/${idTache}/affecter`, { id_responsable_tache: idResponsableTache });
      await chargerTaches();
    } catch (err) {
      setErreur(err.response?.data?.message || "Impossible d'affecter cette tâche.");
    }
  }

  async function gererAutoAffectation(idTache) {
    setErreur('');
    try {
      await api.put(`/taches/${idTache}/auto-affecter`);
      await chargerTaches();
    } catch (err) {
      setErreur(err.response?.data?.message || "Impossible de s'auto-affecter cette tâche.");
    }
  }

  async function gererChangementStatut(idTache, statut) {
    setErreur('');
    try {
      await api.put(`/taches/${idTache}/statut`, { statut });
      await chargerTaches();
      onAvancementChange?.();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de mettre à jour le statut.');
    }
  }

  if (chargement) return <p className="text-sm text-ink-secondary">Chargement des tâches...</p>;

  return (
    <div className="mb-2">
      {erreur && <div className="alert-error mb-3">{erreur}</div>}

      {taches.length === 0 ? (
        <p className="text-sm text-ink-secondary">Aucune tâche pour le moment.</p>
      ) : (
        <div className="panel overflow-hidden overflow-x-auto">
          <table className="table-dmsi">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Priorité</th>
                <th>Statut</th>
                <th>Responsable</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {taches.map((t) => {
                const estResponsable = t.responsable?.id_utilisateur === utilisateur?.id_utilisateur;
                const peutModifierStatut = estManager || estResponsable;

                return (
                  <tr key={t.id_tache}>
                    <td className="font-medium">{t.titre}</td>
                    <td><PriorityBadge priorite={t.priorite} /></td>
                    <td><StatusBadge statut={t.statut} /></td>
                    <td>
                      {t.responsable ? (
                        <span className="flex items-center gap-2 text-ink-secondary">
                          <Avatar prenom={t.responsable.prenom} nom={t.responsable.nom} size="sm" />
                          {t.responsable.prenom} {t.responsable.nom}
                        </span>
                      ) : (
                        <span className="text-ink-muted">Non affectée</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2 flex-wrap">
                        {!t.id_responsable_tache && estManager && (
                          <SelecteurAffectation
                            membres={membresEquipe}
                            onAffecter={(id) => gererAffectation(t.id_tache, id)}
                          />
                        )}
                        {!t.id_responsable_tache && estMembreEquipe && (
                          <button onClick={() => gererAutoAffectation(t.id_tache)} className="btn-secondary">
                            S'auto-affecter
                          </button>
                        )}
                        {peutModifierStatut && t.id_responsable_tache && (
                          <select
                            className="field-input py-1 w-auto"
                            value={t.statut}
                            onChange={(e) => gererChangementStatut(t.id_tache, e.target.value)}
                          >
                            {STATUTS_POSSIBLES.map((s) => (
                              <option key={s} value={s}>
                                {LIBELLES_STATUT[s]}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {estManager && (
        <form className="panel p-5 max-w-md mt-4" onSubmit={gererCreation}>
          <h3>Créer une tâche</h3>
          {erreurFormulaire && <div className="alert-error mt-3">{erreurFormulaire}</div>}

          <label className="field-label" htmlFor={`titre-${typeConteneur}-${idConteneur}`}>Titre</label>
          <input
            id={`titre-${typeConteneur}-${idConteneur}`}
            type="text"
            className="field-input"
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            required
          />

          <label className="field-label" htmlFor={`description-${typeConteneur}-${idConteneur}`}>Description</label>
          <textarea
            id={`description-${typeConteneur}-${idConteneur}`}
            className="field-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />

          <label className="field-label" htmlFor={`date_debut-${typeConteneur}-${idConteneur}`}>Date de début</label>
          <input
            id={`date_debut-${typeConteneur}-${idConteneur}`}
            type="date"
            className="field-input"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            required
          />

          <label className="field-label" htmlFor={`date_fin-${typeConteneur}-${idConteneur}`}>Date de fin</label>
          <input
            id={`date_fin-${typeConteneur}-${idConteneur}`}
            type="date"
            className="field-input"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            required
          />

          <label className="field-label" htmlFor={`priorite-${typeConteneur}-${idConteneur}`}>Priorité</label>
          <select
            id={`priorite-${typeConteneur}-${idConteneur}`}
            className="field-input"
            value={priorite}
            onChange={(e) => setPriorite(e.target.value)}
          >
            <option value="basse">Basse</option>
            <option value="moyenne">Moyenne</option>
            <option value="haute">Haute</option>
          </select>

          <button type="submit" className="btn mt-4" disabled={envoiEnCours}>
            {envoiEnCours ? 'Création...' : 'Créer la tâche'}
          </button>
        </form>
      )}
    </div>
  );
}

function SelecteurAffectation({ membres, onAffecter }) {
  const [idSelectionne, setIdSelectionne] = useState('');

  return (
    <span className="flex items-center gap-2">
      <select
        className="field-input py-1 w-auto"
        value={idSelectionne}
        onChange={(e) => setIdSelectionne(e.target.value)}
      >
        <option value="">-- Affecter à --</option>
        {membres.map((m) => (
          <option key={m.id_utilisateur} value={m.id_utilisateur}>
            {m.prenom} {m.nom}
          </option>
        ))}
      </select>
      <button
        className="btn-secondary"
        disabled={!idSelectionne}
        onClick={() => {
          onAffecter(idSelectionne);
          setIdSelectionne('');
        }}
      >
        Affecter
      </button>
    </span>
  );
}
