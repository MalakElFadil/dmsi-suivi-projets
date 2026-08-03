const { Equipe, EquipeMembre, Utilisateur, Tache, Projet, SousProjet } = require('../models');
const { Op } = require('sequelize');

/**
 * GET /api/equipes
 */
exports.lister = async (req, res) => {
  try {
    const equipes = await Equipe.findAll({
      include: [
        { model: Utilisateur, as: 'chefEquipe' },
        { model: Utilisateur, as: 'membres' },
      ],
    });
    res.json({ status: 'ok', equipes });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/equipes/:id
 */
exports.recuperer = async (req, res) => {
  try {
    const equipe = await Equipe.findByPk(req.params.id, {
      include: [
        { model: Utilisateur, as: 'chefEquipe' },
        { model: Utilisateur, as: 'membres' },
      ],
    });
    if (!equipe) {
      return res.status(404).json({ status: 'error', message: 'Équipe introuvable' });
    }
    res.json({ status: 'ok', equipe });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/equipes/:id/taches?non_affectees=true
 * Liste les tâches de tous les projets/sous-projets de l'équipe.
 * Utilisé pour l'écran d'auto-affectation d'un membre.
 */
exports.listerTaches = async (req, res) => {
  try {
    const idEquipe = req.params.id;

    const projets = await Projet.findAll({ where: { id_equipe: idEquipe }, attributes: ['id_projet'] });
    const sousProjets = await SousProjet.findAll({ where: { id_equipe: idEquipe }, attributes: ['id_sous_projet'] });
    const idsProjets = projets.map((p) => p.id_projet);
    const idsSousProjets = sousProjets.map((sp) => sp.id_sous_projet);

    const where = {
      [Op.or]: [
        { id_projet: { [Op.in]: idsProjets.length ? idsProjets : [-1] } },
        { id_sous_projet: { [Op.in]: idsSousProjets.length ? idsSousProjets : [-1] } },
      ],
    };

    if (req.query.non_affectees === 'true') {
      where.id_responsable_tache = null;
    }

    const taches = await Tache.findAll({ where });
    res.json({ status: 'ok', taches });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/equipes
 * Réservé aux rôles managers. id_chef_equipe doit être un utilisateur
 * ayant le rôle chef_equipe (vérifié ici + par trigger en base, en filet).
 */
exports.creer = async (req, res) => {
  try {
    const { nom_equipe, description, id_chef_equipe } = req.body || {};
    if (!nom_equipe || !id_chef_equipe) {
      return res.status(400).json({ status: 'error', message: 'nom_equipe et id_chef_equipe sont requis' });
    }

    const chef = await Utilisateur.findByPk(id_chef_equipe);
    if (!chef || chef.role !== 'chef_equipe') {
      return res.status(400).json({
        status: 'error',
        message: "Le chef d'équipe doit être un utilisateur ayant le rôle chef_equipe",
      });
    }

    const equipe = await Equipe.create({ nom_equipe, description, id_chef_equipe });
    res.status(201).json({ status: 'ok', equipe });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * PUT /api/equipes/:id
 */
exports.modifier = async (req, res) => {
  try {
    const equipe = await Equipe.findByPk(req.params.id);
    if (!equipe) {
      return res.status(404).json({ status: 'error', message: 'Équipe introuvable' });
    }

    const { nom_equipe, description, id_chef_equipe } = req.body || {};

    if (id_chef_equipe) {
      const chef = await Utilisateur.findByPk(id_chef_equipe);
      if (!chef || chef.role !== 'chef_equipe') {
        return res.status(400).json({
          status: 'error',
          message: "Le chef d'équipe doit être un utilisateur ayant le rôle chef_equipe",
        });
      }
    }

    await equipe.update({
      nom_equipe: nom_equipe ?? equipe.nom_equipe,
      description: description ?? equipe.description,
      id_chef_equipe: id_chef_equipe ?? equipe.id_chef_equipe,
    });
    res.json({ status: 'ok', equipe });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/equipes/:id
 */
exports.supprimer = async (req, res) => {
  try {
    const equipe = await Equipe.findByPk(req.params.id);
    if (!equipe) {
      return res.status(404).json({ status: 'error', message: 'Équipe introuvable' });
    }
    await equipe.destroy();
    res.json({ status: 'ok', message: 'Équipe supprimée' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        status: 'error',
        message: 'Impossible de supprimer cette équipe : des projets ou sous-projets y sont encore rattachés.',
      });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/equipes/:id/membres
 * Corps attendu : { id_utilisateur }
 */
exports.ajouterMembre = async (req, res) => {
  try {
    const equipe = await Equipe.findByPk(req.params.id);
    if (!equipe) {
      return res.status(404).json({ status: 'error', message: 'Équipe introuvable' });
    }

    const { id_utilisateur } = req.body || {};
    if (!id_utilisateur) {
      return res.status(400).json({ status: 'error', message: 'id_utilisateur est requis' });
    }

    const utilisateur = await Utilisateur.findByPk(id_utilisateur);
    if (!utilisateur || utilisateur.role !== 'membre_equipe') {
      return res.status(400).json({
        status: 'error',
        message: 'Seul un utilisateur ayant le rôle membre_equipe peut être ajouté à une équipe',
      });
    }

    const dejaMembre = await EquipeMembre.findOne({
      where: { id_equipe: equipe.id_equipe, id_utilisateur },
    });
    if (dejaMembre) {
      return res.status(409).json({ status: 'error', message: 'Cet utilisateur est déjà membre de l\'équipe' });
    }

    await EquipeMembre.create({ id_equipe: equipe.id_equipe, id_utilisateur });
    res.status(201).json({ status: 'ok', message: 'Membre ajouté à l\'équipe' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/equipes/:id/membres/:id_utilisateur
 */
exports.retirerMembre = async (req, res) => {
  try {
    const { id, id_utilisateur } = req.params;
    const lien = await EquipeMembre.findOne({ where: { id_equipe: id, id_utilisateur } });
    if (!lien) {
      return res.status(404).json({ status: 'error', message: 'Cet utilisateur n\'est pas membre de cette équipe' });
    }
    await lien.destroy();
    res.json({ status: 'ok', message: 'Membre retiré de l\'équipe' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};