const { Op } = require('sequelize');
const { Projet, SousProjet, Tache, Equipe, Utilisateur } = require('../models');

/**
 * GET /api/dashboard/indicateurs (+ ?id_equipe=X pour scoper à une équipe)
 * Cartes chiffrées : nombre total de projets, par statut.
 */
exports.indicateurs = async (req, res) => {
  try {
    const where = {};
    if (req.query.id_equipe) where.id_equipe = req.query.id_equipe;

    const [planifie, enCours, enRetard, termine] = await Promise.all([
      Projet.count({ where: { ...where, statut: 'planifie' } }),
      Projet.count({ where: { ...where, statut: 'en_cours' } }),
      Projet.count({ where: { ...where, statut: 'en_retard' } }),
      Projet.count({ where: { ...where, statut: 'termine' } }),
    ]);

    res.json({
      status: 'ok',
      indicateurs: {
        total: planifie + enCours + enRetard + termine,
        planifie,
        en_cours: enCours,
        en_retard: enRetard,
        termine,
      },
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/dashboard/repartition-statuts (+ ?id_equipe=X)
 * Données prêtes pour un graphique en camembert.
 */
exports.repartitionParStatut = async (req, res) => {
  try {
    const where = {};
    if (req.query.id_equipe) where.id_equipe = req.query.id_equipe;

    const statuts = ['planifie', 'en_cours', 'en_retard', 'termine'];
    const repartition = await Promise.all(
      statuts.map(async (statut) => ({
        statut,
        nombre: await Projet.count({ where: { ...where, statut } }),
      }))
    );

    res.json({ status: 'ok', repartition });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/dashboard/avancement-projets (+ ?id_equipe=X)
 * Liste des projets avec leur % d'avancement, pour les barres de progression.
 */
exports.avancementProjets = async (req, res) => {
  try {
    const where = {};
    if (req.query.id_equipe) where.id_equipe = req.query.id_equipe;

    const projets = await Projet.findAll({
      where,
      attributes: ['id_projet', 'nom_projet', 'statut', 'pourcentage_avancement', 'date_debut'],
      include: [{ model: Equipe, attributes: ['id_equipe', 'nom_equipe'] }],
      order: [['date_debut', 'DESC']],
    });

    res.json({ status: 'ok', projets });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/dashboard/gantt/:id_projet
 * Toutes les tâches d'un projet (directes + celles de ses sous-projets),
 * mises à plat avec leurs dates, pour affichage en diagramme de Gantt.
 */
exports.gantt = async (req, res) => {
  try {
    const idProjet = req.params.id_projet;
    const projet = await Projet.findByPk(idProjet);
    if (!projet) {
      return res.status(404).json({ status: 'error', message: 'Projet introuvable' });
    }

    const sousProjets = await SousProjet.findAll({ where: { id_projet: idProjet } });
    const idsSousProjets = sousProjets.map((sp) => sp.id_sous_projet);
    const nomSousProjetParId = Object.fromEntries(sousProjets.map((sp) => [sp.id_sous_projet, sp.nom_sous_projet]));

    const tachesDirectes = await Tache.findAll({
      where: { id_projet: idProjet },
      include: [{ model: Utilisateur, as: 'responsable' }],
    });
    const tachesSousProjets = idsSousProjets.length
      ? await Tache.findAll({
          where: { id_sous_projet: { [Op.in]: idsSousProjets } },
          include: [{ model: Utilisateur, as: 'responsable' }],
        })
      : [];

    const formater = (t) => ({
      id_tache: t.id_tache,
      titre: t.titre,
      date_debut: t.date_debut,
      date_fin: t.date_fin,
      statut: t.statut,
      priorite: t.priorite,
      responsable: t.responsable ? `${t.responsable.prenom} ${t.responsable.nom}` : null,
      groupe: t.id_sous_projet ? nomSousProjetParId[t.id_sous_projet] : 'Tâches directes du projet',
    });

    const taches = [...tachesDirectes.map(formater), ...tachesSousProjets.map(formater)];

    res.json({
      status: 'ok',
      projet: { id_projet: projet.id_projet, nom_projet: projet.nom_projet },
      taches,
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};