const { Utilisateur } = require('../models');

/**
 * GET /api/utilisateurs (+ ?role=chef_equipe pour filtrer)
 * Réservé aux rôles managers et à l'administrateur — sert notamment à
 * peupler les listes déroulantes (choix d'un chef d'équipe, ajout d'un
 * membre à une équipe, affectation d'une tâche).
 */
exports.lister = async (req, res) => {
  try {
    const where = {};
    if (req.query.role) where.role = req.query.role;

    const utilisateurs = await Utilisateur.findAll({
      where,
      attributes: ['id_utilisateur', 'nom', 'prenom', 'email', 'role', 'id_division', 'id_service'],
    });
    res.json({ status: 'ok', utilisateurs });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};