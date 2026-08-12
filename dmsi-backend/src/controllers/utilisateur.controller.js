const bcrypt = require('bcrypt');
const { Utilisateur } = require('../models');
const { validerRattachement } = require('../utils/rattachement');

const NB_TOURS_HACHAGE = 10;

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

/**
 * PUT /api/utilisateurs/:id
 * Réservé à l'administrateur. Permet de modifier nom/prenom/email/role/
 * rattachement division-service, et optionnellement le mot de passe.
 */
exports.modifier = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findByPk(req.params.id);
    if (!utilisateur) {
      return res.status(404).json({ status: 'error', message: 'Utilisateur introuvable' });
    }

    const { nom, prenom, email, role, id_division, id_service, mot_de_passe } = req.body || {};

    const roleFinal = role ?? utilisateur.role;
    const divisionFinale = id_division !== undefined ? id_division : utilisateur.id_division;
    const serviceFinal = id_service !== undefined ? id_service : utilisateur.id_service;

    const erreurRattachement = validerRattachement(roleFinal, divisionFinale, serviceFinal);
    if (erreurRattachement) {
      return res.status(400).json({ status: 'error', message: erreurRattachement });
    }

    const donnees = {
      nom: nom ?? utilisateur.nom,
      prenom: prenom ?? utilisateur.prenom,
      email: email ?? utilisateur.email,
      role: roleFinal,
      id_division: divisionFinale,
      id_service: serviceFinal,
    };

    if (mot_de_passe) {
      donnees.mot_de_passe = await bcrypt.hash(mot_de_passe, NB_TOURS_HACHAGE);
    }

    await utilisateur.update(donnees);

    const { mot_de_passe: _, ...utilisateurSansMdp } = utilisateur.toJSON();
    res.json({ status: 'ok', utilisateur: utilisateurSansMdp });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ status: 'error', message: 'Un utilisateur avec cet email existe déjà' });
    }
    if (error.name === 'SequelizeDatabaseError') {
      return res.status(400).json({ status: 'error', message: 'Rattachement division/service invalide pour ce rôle' });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * DELETE /api/utilisateurs/:id
 * Réservé à l'administrateur. Bloqué (409) si l'utilisateur est encore
 * référencé (chef d'équipe, membre d'équipe, responsable de tâche...).
 */
exports.supprimer = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findByPk(req.params.id);
    if (!utilisateur) {
      return res.status(404).json({ status: 'error', message: 'Utilisateur introuvable' });
    }

    if (req.utilisateur.id_utilisateur === utilisateur.id_utilisateur) {
      return res.status(400).json({ status: 'error', message: 'Vous ne pouvez pas supprimer votre propre compte' });
    }

    await utilisateur.destroy();
    res.json({ status: 'ok', message: 'Utilisateur supprimé' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        status: 'error',
        message: 'Impossible de supprimer cet utilisateur : il est encore référencé (équipe, tâche...).',
      });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};