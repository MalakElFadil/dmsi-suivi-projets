const { SousProjet, Projet, Tache, Equipe } = require('../models');
const { recalculerAvancementProjet } = require('../services/avancement.service');

/**
 * GET /api/sous-projets (+ ?id_projet=X pour filtrer)
 */
exports.lister = async (req, res) => {
  try {
    const options = { include: [{ model: Equipe }, { model: Projet }] };
    if (req.query.id_projet) {
      options.where = { id_projet: req.query.id_projet };
    }
    const sousProjets = await SousProjet.findAll(options);
    res.json({ status: 'ok', sous_projets: sousProjets });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/sous-projets/:id
 */
exports.recuperer = async (req, res) => {
  try {
    const sousProjet = await SousProjet.findByPk(req.params.id, {
      include: [{ model: Equipe }, { model: Projet }, { model: Tache }],
    });
    if (!sousProjet) {
      return res.status(404).json({ status: 'error', message: 'Sous-projet introuvable' });
    }
    res.json({ status: 'ok', sous_projet: sousProjet });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/sous-projets
 * Réservé aux rôles managers.
 */
exports.creer = async (req, res) => {
  try {
    const { id_projet, nom_sous_projet, description, date_debut, date_fin_prevue, id_equipe } = req.body || {};
    if (!id_projet || !nom_sous_projet || !date_debut || !date_fin_prevue || !id_equipe) {
      return res.status(400).json({
        status: 'error',
        message: 'id_projet, nom_sous_projet, date_debut, date_fin_prevue et id_equipe sont requis',
      });
    }

    const projet = await Projet.findByPk(id_projet);
    if (!projet) {
      return res.status(400).json({ status: 'error', message: "Le projet parent n'existe pas" });
    }
    const equipe = await Equipe.findByPk(id_equipe);
    if (!equipe) {
      return res.status(400).json({ status: 'error', message: "L'équipe indiquée n'existe pas" });
    }

    const sousProjet = await SousProjet.create({
      id_projet, nom_sous_projet, description, date_debut, date_fin_prevue, id_equipe,
    });

    // Un nouveau sous-projet (sans tâche) ne change pas les totaux de tâches,
    // mais on recalcule quand même le projet par cohérence/simplicité.
    await recalculerAvancementProjet(id_projet);

    res.status(201).json({ status: 'ok', sous_projet: sousProjet });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/sous-projets/:id
 */
exports.modifier = async (req, res) => {
  try {
    const sousProjet = await SousProjet.findByPk(req.params.id);
    if (!sousProjet) {
      return res.status(404).json({ status: 'error', message: 'Sous-projet introuvable' });
    }

    const { nom_sous_projet, description, date_debut, date_fin_prevue, date_fin_reelle, id_equipe } = req.body || {};

    if (id_equipe) {
      const equipe = await Equipe.findByPk(id_equipe);
      if (!equipe) {
        return res.status(400).json({ status: 'error', message: "L'équipe indiquée n'existe pas" });
      }
    }

    await sousProjet.update({
      nom_sous_projet: nom_sous_projet ?? sousProjet.nom_sous_projet,
      description: description ?? sousProjet.description,
      date_debut: date_debut ?? sousProjet.date_debut,
      date_fin_prevue: date_fin_prevue ?? sousProjet.date_fin_prevue,
      date_fin_reelle: date_fin_reelle ?? sousProjet.date_fin_reelle,
      id_equipe: id_equipe ?? sousProjet.id_equipe,
    });
    res.json({ status: 'ok', sous_projet: sousProjet });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/sous-projets/:id
 * Cascade en base sur ses tâches. Recalcule l'avancement du projet parent après coup.
 */
exports.supprimer = async (req, res) => {
  try {
    const sousProjet = await SousProjet.findByPk(req.params.id);
    if (!sousProjet) {
      return res.status(404).json({ status: 'error', message: 'Sous-projet introuvable' });
    }
    const idProjet = sousProjet.id_projet;
    await sousProjet.destroy();
    await recalculerAvancementProjet(idProjet);
    res.json({ status: 'ok', message: 'Sous-projet supprimé (ainsi que ses tâches)' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};