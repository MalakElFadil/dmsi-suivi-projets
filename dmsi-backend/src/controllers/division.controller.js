const { Division, Service } = require('../models');

/**
 * GET /api/divisions
 * Accessible à tout utilisateur authentifié (utile pour les listes déroulantes).
 * Query optionnelle : ?avecServices=true pour inclure les services de chaque division.
 */
exports.lister = async (req, res) => {
  try {
    const options = {};
    if (req.query.avecServices === 'true') {
      options.include = [{ model: Service }];
    }
    const divisions = await Division.findAll(options);
    res.json({ status: 'ok', divisions });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/divisions/:id
 */
exports.recuperer = async (req, res) => {
  try {
    const division = await Division.findByPk(req.params.id, {
      include: [{ model: Service }],
    });
    if (!division) {
      return res.status(404).json({ status: 'error', message: 'Division introuvable' });
    }
    res.json({ status: 'ok', division });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/divisions
 * Réservé à l'administrateur.
 */
exports.creer = async (req, res) => {
  try {
    const { nom_division, description } = req.body || {};
    if (!nom_division) {
      return res.status(400).json({ status: 'error', message: 'nom_division est requis' });
    }
    const division = await Division.create({ nom_division, description });
    res.status(201).json({ status: 'ok', division });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/divisions/:id
 * Réservé à l'administrateur.
 */
exports.modifier = async (req, res) => {
  try {
    const division = await Division.findByPk(req.params.id);
    if (!division) {
      return res.status(404).json({ status: 'error', message: 'Division introuvable' });
    }
    const { nom_division, description } = req.body || {};
    await division.update({
      nom_division: nom_division ?? division.nom_division,
      description: description ?? division.description,
    });
    res.json({ status: 'ok', division });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/divisions/:id
 * Réservé à l'administrateur. Bloqué (409) si des services ou utilisateurs
 * y sont encore rattachés (contrainte ON DELETE RESTRICT en base).
 */
exports.supprimer = async (req, res) => {
  try {
    const division = await Division.findByPk(req.params.id);
    if (!division) {
      return res.status(404).json({ status: 'error', message: 'Division introuvable' });
    }
    await division.destroy();
    res.json({ status: 'ok', message: 'Division supprimée' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        status: 'error',
        message: 'Impossible de supprimer cette division : des services ou utilisateurs y sont encore rattachés.',
      });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};
