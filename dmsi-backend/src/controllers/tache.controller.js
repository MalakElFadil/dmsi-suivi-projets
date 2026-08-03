const { Op } = require('sequelize');
const { Tache, Projet, SousProjet, Utilisateur, EquipeMembre } = require('../models');
const { recalculerAvancement } = require('../services/avancement.service');

/**
 * Retourne l'id_equipe de l'équipe propriétaire du conteneur (projet ou
 * sous-projet) d'une tâche. Sert à vérifier qu'un membre appartient bien
 * à la bonne équipe avant affectation/auto-affectation.
 */
async function getEquipeDuConteneur(tache) {
  if (tache.id_projet) {
    const projet = await Projet.findByPk(tache.id_projet);
    return projet ? projet.id_equipe : null;
  }
  const sousProjet = await SousProjet.findByPk(tache.id_sous_projet);
  return sousProjet ? sousProjet.id_equipe : null;
}

/**
 * GET /api/taches
 * Filtres optionnels : ?id_projet=, ?id_sous_projet=, ?mes_taches=true
 */
exports.lister = async (req, res) => {
  try {
    const where = {};
    if (req.query.id_projet) where.id_projet = req.query.id_projet;
    if (req.query.id_sous_projet) where.id_sous_projet = req.query.id_sous_projet;
    if (req.query.mes_taches === 'true') where.id_responsable_tache = req.utilisateur.id_utilisateur;

    const taches = await Tache.findAll({
      where,
      include: [{ model: Utilisateur, as: 'responsable' }],
    });
    res.json({ status: 'ok', taches });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/taches/:id
 */
exports.recuperer = async (req, res) => {
  try {
    const tache = await Tache.findByPk(req.params.id, {
      include: [{ model: Utilisateur, as: 'responsable' }],
    });
    if (!tache) {
      return res.status(404).json({ status: 'error', message: 'Tâche introuvable' });
    }
    res.json({ status: 'ok', tache });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/taches
 * Réservé aux rôles managers. Exactement un conteneur (id_projet OU
 * id_sous_projet) doit être fourni — miroir applicatif du CHECK en base.
 */
exports.creer = async (req, res) => {
  try {
    const { id_projet, id_sous_projet, titre, description, date_debut, date_fin, priorite } = req.body || {};

    const aProjet = id_projet !== undefined && id_projet !== null;
    const aSousProjet = id_sous_projet !== undefined && id_sous_projet !== null;
    if (aProjet === aSousProjet) {
      return res.status(400).json({
        status: 'error',
        message: 'Une tâche doit appartenir à exactement un conteneur : id_projet OU id_sous_projet',
      });
    }
    if (!titre || !date_debut || !date_fin) {
      return res.status(400).json({ status: 'error', message: 'titre, date_debut et date_fin sont requis' });
    }

    if (aProjet) {
      const projet = await Projet.findByPk(id_projet);
      if (!projet) return res.status(400).json({ status: 'error', message: "Le projet indiqué n'existe pas" });
    } else {
      const sousProjet = await SousProjet.findByPk(id_sous_projet);
      if (!sousProjet) return res.status(400).json({ status: 'error', message: "Le sous-projet indiqué n'existe pas" });
    }

    const tache = await Tache.create({
      id_projet: aProjet ? id_projet : null,
      id_sous_projet: aSousProjet ? id_sous_projet : null,
      titre,
      description,
      date_debut,
      date_fin,
      priorite: priorite || 'moyenne',
    });

    await recalculerAvancement({ id_projet: tache.id_projet, id_sous_projet: tache.id_sous_projet });

    res.status(201).json({ status: 'ok', tache });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/taches/:id
 * Modifie les champs descriptifs uniquement (pas le conteneur, pas l'affectation, pas le statut).
 */
exports.modifier = async (req, res) => {
  try {
    const tache = await Tache.findByPk(req.params.id);
    if (!tache) {
      return res.status(404).json({ status: 'error', message: 'Tâche introuvable' });
    }
    const { titre, description, date_debut, date_fin, priorite } = req.body || {};
    await tache.update({
      titre: titre ?? tache.titre,
      description: description ?? tache.description,
      date_debut: date_debut ?? tache.date_debut,
      date_fin: date_fin ?? tache.date_fin,
      priorite: priorite ?? tache.priorite,
    });
    res.json({ status: 'ok', tache });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/taches/:id
 */
exports.supprimer = async (req, res) => {
  try {
    const tache = await Tache.findByPk(req.params.id);
    if (!tache) {
      return res.status(404).json({ status: 'error', message: 'Tâche introuvable' });
    }
    const conteneur = { id_projet: tache.id_projet, id_sous_projet: tache.id_sous_projet };
    await tache.destroy();
    await recalculerAvancement(conteneur);
    res.json({ status: 'ok', message: 'Tâche supprimée' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/taches/:id/affecter
 * Réservé aux rôles managers. Corps attendu : { id_responsable_tache }
 */
exports.affecter = async (req, res) => {
  try {
    const tache = await Tache.findByPk(req.params.id);
    if (!tache) {
      return res.status(404).json({ status: 'error', message: 'Tâche introuvable' });
    }
    if (tache.id_responsable_tache) {
      return res.status(409).json({ status: 'error', message: 'Cette tâche est déjà affectée' });
    }

    const { id_responsable_tache } = req.body || {};
    if (!id_responsable_tache) {
      return res.status(400).json({ status: 'error', message: 'id_responsable_tache est requis' });
    }

    const membre = await Utilisateur.findByPk(id_responsable_tache);
    if (!membre || membre.role !== 'membre_equipe') {
      return res.status(400).json({
        status: 'error',
        message: 'Seul un utilisateur ayant le rôle membre_equipe peut être affecté à une tâche',
      });
    }

    const idEquipe = await getEquipeDuConteneur(tache);
    const estMembre = await EquipeMembre.findOne({ where: { id_equipe: idEquipe, id_utilisateur: id_responsable_tache } });
    if (!estMembre) {
      return res.status(400).json({
        status: 'error',
        message: "Cet utilisateur n'appartient pas à l'équipe propriétaire de ce projet/sous-projet",
      });
    }

    await tache.update({ id_responsable_tache, type_affectation: 'affectee_par_responsable' });
    res.json({ status: 'ok', tache });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/taches/:id/auto-affecter
 * Réservé aux membre_equipe. L'utilisateur connecté s'affecte lui-même la tâche.
 */
exports.autoAffecter = async (req, res) => {
  try {
    const tache = await Tache.findByPk(req.params.id);
    if (!tache) {
      return res.status(404).json({ status: 'error', message: 'Tâche introuvable' });
    }
    if (tache.id_responsable_tache) {
      return res.status(409).json({ status: 'error', message: 'Cette tâche est déjà affectée' });
    }

    const idEquipe = await getEquipeDuConteneur(tache);
    const estMembre = await EquipeMembre.findOne({
      where: { id_equipe: idEquipe, id_utilisateur: req.utilisateur.id_utilisateur },
    });
    if (!estMembre) {
      return res.status(403).json({
        status: 'error',
        message: "Vous n'appartenez pas à l'équipe propriétaire de ce projet/sous-projet",
      });
    }

    await tache.update({
      id_responsable_tache: req.utilisateur.id_utilisateur,
      type_affectation: 'auto_affectee',
    });
    res.json({ status: 'ok', tache });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/taches/:id/statut
 * Le membre affecté à la tâche peut changer son statut ; les rôles
 * managers le peuvent aussi (délégation). Déclenche le recalcul de
 * l'avancement du sous-projet/projet concerné.
 */
exports.changerStatut = async (req, res) => {
  try {
    const tache = await Tache.findByPk(req.params.id);
    if (!tache) {
      return res.status(404).json({ status: 'error', message: 'Tâche introuvable' });
    }

    const { ROLES_MANAGERS } = require('../middleware/auth.middleware');
    const estResponsable = tache.id_responsable_tache === req.utilisateur.id_utilisateur;
    const estManager = ROLES_MANAGERS.includes(req.utilisateur.role);
    if (!estResponsable && !estManager) {
      return res.status(403).json({
        status: 'error',
        message: 'Seul le responsable de cette tâche (ou un responsable hiérarchique) peut modifier son statut',
      });
    }

    const { statut } = req.body || {};
    const statutsValides = ['a_faire', 'en_cours', 'terminee', 'en_retard'];
    if (!statut || !statutsValides.includes(statut)) {
      return res.status(400).json({ status: 'error', message: `statut doit être l'un de : ${statutsValides.join(', ')}` });
    }

    await tache.update({ statut });
    await recalculerAvancement({ id_projet: tache.id_projet, id_sous_projet: tache.id_sous_projet });

    res.json({ status: 'ok', tache });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};