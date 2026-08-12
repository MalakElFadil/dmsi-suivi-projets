import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge } from './ui/StatusBadge';
import Avatar from './ui/Avatar';

const COLONNES = [
  { statut: 'a_faire', libelle: 'À faire' },
  { statut: 'en_cours', libelle: 'En cours' },
  { statut: 'en_retard', libelle: 'En retard' },
  { statut: 'terminee', libelle: 'Terminée' },
];

/**
 * Tableau Kanban des tâches d'un conteneur (un Projet OU un Sous-projet,
 * jamais les deux — voir cahier des charges). Cartes glissables entre
 * colonnes de statut, façon tableau de sprint Jira.
 *
 * Props :
 *  - typeConteneur : 'projet' | 'sous_projet'
 *  - idConteneur   : id du projet ou du sous-projet
 *  - idEquipe      : équipe propriétaire (pour peupler l'affectation)
 *  - onAvancementChange : callback appelé après tout changement pouvant
 *                          affecter le % d'avancement (création, statut)
 */
export default function ListeTaches({ typeConteneur, idConteneur, idEquipe, onAvancementChange }) {
  const { estManager, estMembreEquipe, utilisateur } = useAuth();

  const [taches, setTaches] = useState([]);
  const [membresEquipe, setMembresEquipe] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [recherche, setRecherche] = useState('');
  const [filtrePriorite, setFiltrePriorite] = useState('');
  const [colonneSurvolee, setColonneSurvolee] = useState(null);
  const [carteEnGlissement, setCarteEnGlissement] = useState(null);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [statutParDefaut, setStatutParDefaut] = useState('a_faire');

  const parametreConteneur = typeConteneur === 'projet' ? 'id_projet' : 'id_sous_projet';

  function chargerTaches() {
    return api
      .get(`/taches?${parametreConteneur}=${idConteneur}`)
      .then((res) => setTaches(res.data.taches))
      .catch(() => setErreur('Impossible de charger les tâches.'));
  }

  useEffect(() => {
    const promesses = [chargerTaches()];
    if (idEquipe) {
      promesses.push(
        api.get(`/equipes/${idEquipe}`).then((res) => setMembresEquipe(res.data.equipe.membres || [])).catch(() => {})
      );
    }
    Promise.all(promesses).finally(() => setChargement(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeConteneur, idConteneur, idEquipe]);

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

  function gererDepot(statutCible) {
    setColonneSurvolee(null);
    if (!carteEnGlissement) return;
    const tache = taches.find((t) => t.id_tache === carteEnGlissement);
    setCarteEnGlissement(null);
    if (!tache || tache.statut === statutCible) return;

    const estResponsable = tache.responsable?.id_utilisateur === utilisateur?.id_utilisateur;
    if (!(estManager || estResponsable)) return; // pas de droit de déplacer cette carte

    gererChangementStatut(tache.id_tache, statutCible);
  }

  function ouvrirCreationPourColonne(statut) {
    setStatutParDefaut(statut);
    setFormulaireOuvert(true);
  }

  const tachesFiltrees = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return taches.filter((t) => {
      const correspondRecherche = !q || t.titre.toLowerCase().includes(q);
      const correspondPriorite = !filtrePriorite || t.priorite === filtrePriorite;
      return correspondRecherche && correspondPriorite;
    });
  }, [taches, recherche, filtrePriorite]);

  const colonnesAvecTaches = useMemo(() => {
    return COLONNES.map((c) => ({
      ...c,
      taches: tachesFiltrees.filter((t) => t.statut === c.statut),
    }));
  }, [tachesFiltrees]);

  if (chargement) return <p className="sous-titre-page">Chargement des tâches...</p>;

  return (
    <div>
      {erreur && <div className="alert-error">{erreur}</div>}

      <div className="barre-outils-kanban">
        <div className="recherche-kanban">
          <svg viewBox="0 0 20 20" width="14" height="14" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M18 18l-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Rechercher un ticket..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>

        {membresEquipe.length > 0 && (
          <div className="pile-avatars">
            {membresEquipe.slice(0, 6).map((m) => (
              <Avatar key={m.id_utilisateur} prenom={m.prenom} nom={m.nom} size="sm" />
            ))}
          </div>
        )}

        <select
          className="filtre-kanban"
          value={filtrePriorite}
          onChange={(e) => setFiltrePriorite(e.target.value)}
        >
          <option value="">Toutes priorités</option>
          <option value="haute">Haute</option>
          <option value="moyenne">Moyenne</option>
          <option value="basse">Basse</option>
        </select>

        {estManager && (
          <button className="btn" onClick={() => { setStatutParDefaut('a_faire'); setFormulaireOuvert((v) => !v); }}>
            {formulaireOuvert ? 'Fermer' : '+ Créer un ticket'}
          </button>
        )}
      </div>

      {formulaireOuvert && (
        <FormulaireCreationTache
          typeConteneur={typeConteneur}
          idConteneur={idConteneur}
          parametreConteneur={parametreConteneur}
          statutInitial={statutParDefaut}
          onCree={async () => {
            setFormulaireOuvert(false);
            await chargerTaches();
            onAvancementChange?.();
          }}
        />
      )}

      <div className="tableau-kanban">
        {colonnesAvecTaches.map((colonne) => (
          <div
            key={colonne.statut}
            className={`colonne-kanban ${colonneSurvolee === colonne.statut ? 'survolee' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setColonneSurvolee(colonne.statut); }}
            onDragLeave={() => setColonneSurvolee((c) => (c === colonne.statut ? null : c))}
            onDrop={(e) => { e.preventDefault(); gererDepot(colonne.statut); }}
          >
            <div className="colonne-kanban-entete">
              <span>{colonne.libelle}</span>
              <span className="colonne-kanban-compteur">{colonne.taches.length}</span>
            </div>

            {colonne.taches.map((t) => {
              const estResponsable = t.responsable?.id_utilisateur === utilisateur?.id_utilisateur;
              const peutDeplacer = estManager || estResponsable;

              return (
                <div
                  key={t.id_tache}
                  className={`carte-tache ${carteEnGlissement === t.id_tache ? 'en-glissement' : ''}`}
                  draggable={peutDeplacer}
                  onDragStart={() => setCarteEnGlissement(t.id_tache)}
                  onDragEnd={() => setCarteEnGlissement(null)}
                  style={{ cursor: peutDeplacer ? 'grab' : 'default' }}
                >
                  <PriorityBadge priorite={t.priorite} className="w-fit" />
                  <span className="carte-tache-titre">{t.titre}</span>
                  <div className="carte-tache-pied">
                    <span className="carte-tache-id">TACHE-{t.id_tache}</span>
                    {t.responsable ? (
                      <Avatar prenom={t.responsable.prenom} nom={t.responsable.nom} size="sm" />
                    ) : estMembreEquipe ? (
                      <button className="bouton-fantome" style={{ fontSize: '0.72rem', padding: '2px 6px' }} onClick={() => gererAutoAffectation(t.id_tache)}>
                        S'affecter
                      </button>
                    ) : (
                      <span className="sous-titre-page" style={{ fontSize: '0.72rem' }}>Non affectée</span>
                    )}
                  </div>
                </div>
              );
            })}

            {estManager && (
              <button className="lien-creer-ticket-colonne" onClick={() => ouvrirCreationPourColonne(colonne.statut)}>
                + Créer un ticket
              </button>
            )}
            {!estManager && colonne.taches.length === 0 && (
              <p style={{ fontSize: '0.78rem', padding: '4px 6px', color: 'rgba(255,255,255,0.85)' }}>
                Aucun ticket
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function FormulaireCreationTache({ typeConteneur, idConteneur, parametreConteneur, statutInitial, onCree }) {
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [priorite, setPriorite] = useState('moyenne');
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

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
      await onCree();
      void statutInitial; // remarque : la création se fait toujours en "à faire" côté API ; on ajuste le statut ensuite si besoin en glissant la carte
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || 'Impossible de créer le ticket.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <form className="panneau" onSubmit={gererCreation} style={{ marginBottom: 16 }}>
      {erreurFormulaire && <div className="alert-error">{erreurFormulaire}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0 16px' }}>
        <div>
          <label className="field-label" htmlFor={`titre-${typeConteneur}-${idConteneur}`}>Titre</label>
          <input
            id={`titre-${typeConteneur}-${idConteneur}`}
            className="field-input"
            type="text"
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            required
          />
        </div>
        <div>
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
        </div>
      </div>

      <label className="field-label" htmlFor={`description-${typeConteneur}-${idConteneur}`}>Description</label>
      <textarea
        id={`description-${typeConteneur}-${idConteneur}`}
        className="field-input"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
        <div>
          <label className="field-label" htmlFor={`date_debut-${typeConteneur}-${idConteneur}`}>Date de début</label>
          <input
            id={`date_debut-${typeConteneur}-${idConteneur}`}
            className="field-input"
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`date_fin-${typeConteneur}-${idConteneur}`}>Date de fin</label>
          <input
            id={`date_fin-${typeConteneur}-${idConteneur}`}
            className="field-input"
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            required
          />
        </div>
      </div>

      <button className="btn" type="submit" style={{ marginTop: 16 }} disabled={envoiEnCours}>
        {envoiEnCours ? 'Création...' : 'Créer le ticket'}
      </button>
    </form>
  );
}