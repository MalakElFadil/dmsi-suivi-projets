const { Projet, SousProjet, Tache, Equipe, Utilisateur } = require('../models');

/**
 * GET /api/projets (+ ?id_equipe=X pour filtrer)
 */
exports.lister = async (req, res) => {
  try {
    const options = { include: [{ model: Equipe }] };
    if (req.query.id_equipe) {
      options.where = { id_equipe: req.query.id_equipe };
    }
    const projets = await Projet.findAll(options);
    res.json({ status: 'ok', projets });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/projets/:id
 * Inclut ses sous-projets ET ses tâches directes.
 */
exports.recuperer = async (req, res) => {
  try {
    const projet = await Projet.findByPk(req.params.id, {
      include: [
        { model: Equipe },
        { model: SousProjet },
        { model: Tache },
      ],
    });
    if (!projet) {
      return res.status(404).json({ status: 'error', message: 'Projet introuvable' });
    }
    res.json({ status: 'ok', projet });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/projets
 * Réservé aux rôles managers. Un projet n'a qu'une date de début
 * (pas de date de fin propre, voir cahier des charges).
 */
exports.creer = async (req, res) => {
  try {
    const { nom_projet, description, date_debut, id_equipe } = req.body || {};
    if (!nom_projet || !date_debut || !id_equipe) {
      return res.status(400).json({
        status: 'error',
        message: 'nom_projet, date_debut et id_equipe sont requis',
      });
    }

    const equipe = await Equipe.findByPk(id_equipe);
    if (!equipe) {
      return res.status(400).json({ status: 'error', message: "L'équipe indiquée n'existe pas" });
    }

    const projet = await Projet.create({ nom_projet, description, date_debut, id_equipe });
    res.status(201).json({ status: 'ok', projet });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/projets/:id
 * Ne permet pas de modifier le statut ni le % d'avancement directement :
 * ces champs sont recalculés automatiquement à partir des tâches.
 */
exports.modifier = async (req, res) => {
  try {
    const projet = await Projet.findByPk(req.params.id);
    if (!projet) {
      return res.status(404).json({ status: 'error', message: 'Projet introuvable' });
    }

    const { nom_projet, description, date_debut, id_equipe } = req.body || {};

    if (id_equipe) {
      const equipe = await Equipe.findByPk(id_equipe);
      if (!equipe) {
        return res.status(400).json({ status: 'error', message: "L'équipe indiquée n'existe pas" });
      }
    }

    await projet.update({
      nom_projet: nom_projet ?? projet.nom_projet,
      description: description ?? projet.description,
      date_debut: date_debut ?? projet.date_debut,
      id_equipe: id_equipe ?? projet.id_equipe,
    });
    res.json({ status: 'ok', projet });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/projets/:id
 * Cascade en base : supprime aussi ses sous-projets, tâches directes,
 * et les tâches de ses sous-projets (ON DELETE CASCADE).
 */
exports.supprimer = async (req, res) => {
  try {
    const projet = await Projet.findByPk(req.params.id);
    if (!projet) {
      return res.status(404).json({ status: 'error', message: 'Projet introuvable' });
    }
    await projet.destroy();
    res.json({ status: 'ok', message: 'Projet supprimé (ainsi que ses sous-projets et tâches)' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};