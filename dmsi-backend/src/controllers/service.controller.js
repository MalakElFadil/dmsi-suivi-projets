const { Service, Division } = require('../models');

/**
 * GET /api/services
 * Accessible à tout utilisateur authentifié.
 * Query optionnelle : ?id_division=3 pour filtrer les services d'une division.
 */
exports.lister = async (req, res) => {
  try {
    const options = { include: [{ model: Division }] };
    if (req.query.id_division) {
      options.where = { id_division: req.query.id_division };
    }
    const services = await Service.findAll(options);
    res.json({ status: 'ok', services });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/services/:id
 */
exports.recuperer = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id, {
      include: [{ model: Division }],
    });
    if (!service) {
      return res.status(404).json({ status: 'error', message: 'Service introuvable' });
    }
    res.json({ status: 'ok', service });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/services
 * Réservé à l'administrateur.
 */
exports.creer = async (req, res) => {
  try {
    const { nom_service, description, id_division } = req.body || {};
    if (!nom_service || !id_division) {
      return res.status(400).json({ status: 'error', message: 'nom_service et id_division sont requis' });
    }

    const division = await Division.findByPk(id_division);
    if (!division) {
      return res.status(400).json({ status: 'error', message: 'La division indiquée n\'existe pas' });
    }

    const service = await Service.create({ nom_service, description, id_division });
    res.status(201).json({ status: 'ok', service });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/services/:id
 * Réservé à l'administrateur.
 */
exports.modifier = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ status: 'error', message: 'Service introuvable' });
    }

    const { nom_service, description, id_division } = req.body || {};

    if (id_division) {
      const division = await Division.findByPk(id_division);
      if (!division) {
        return res.status(400).json({ status: 'error', message: 'La division indiquée n\'existe pas' });
      }
    }

    await service.update({
      nom_service: nom_service ?? service.nom_service,
      description: description ?? service.description,
      id_division: id_division ?? service.id_division,
    });
    res.json({ status: 'ok', service });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/services/:id
 * Réservé à l'administrateur. Bloqué (409) si des utilisateurs y sont
 * encore rattachés (contrainte ON DELETE RESTRICT en base).
 */
exports.supprimer = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ status: 'error', message: 'Service introuvable' });
    }
    await service.destroy();
    res.json({ status: 'ok', message: 'Service supprimé' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        status: 'error',
        message: 'Impossible de supprimer ce service : des utilisateurs y sont encore rattachés.',
      });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};
