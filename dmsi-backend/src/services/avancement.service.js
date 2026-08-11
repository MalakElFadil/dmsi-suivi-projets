const { Op } = require('sequelize');
const { Tache, SousProjet, Projet } = require('../models');

async function recalculerAvancementSousProjet(id_sous_projet) {
  const sousProjet = await SousProjet.findByPk(id_sous_projet);
  if (!sousProjet) return null;

  const total = await Tache.count({ where: { id_sous_projet } });
  const terminees = await Tache.count({ where: { id_sous_projet, statut: 'terminee' } });
  const pourcentage = total > 0 ? (terminees / total) * 100 : 0;

  let statut;
  if (total === 0) {
    statut = 'planifie';
  } else if (pourcentage === 100) {
    statut = 'termine';
  } else {
    const enRetard = sousProjet.date_fin_prevue && new Date(sousProjet.date_fin_prevue) < new Date();
    statut = enRetard ? 'en_retard' : 'en_cours';
  }

  await sousProjet.update({ pourcentage_avancement: pourcentage.toFixed(2), statut });
  return sousProjet;
}

async function recalculerAvancementProjet(id_projet) {
  const projet = await Projet.findByPk(id_projet);
  if (!projet) return null;

  const sousProjets = await SousProjet.findAll({
    where: { id_projet },
    attributes: ['id_sous_projet'],
  });
  const idsSousProjets = sousProjets.map((sp) => sp.id_sous_projet);

  const whereBase = idsSousProjets.length
    ? { [Op.or]: [{ id_projet }, { id_sous_projet: { [Op.in]: idsSousProjets } }] }
    : { id_projet };

  const total = await Tache.count({ where: whereBase });
  const terminees = await Tache.count({ where: { ...whereBase, statut: 'terminee' } });
  const pourcentage = total > 0 ? (terminees / total) * 100 : 0;

  let statut;
  if (total === 0) statut = 'planifie';
  else if (pourcentage === 100) statut = 'termine';
  else statut = 'en_cours';

  await projet.update({ pourcentage_avancement: pourcentage.toFixed(2), statut });
  return projet;
}

async function recalculerAvancement({ id_projet, id_sous_projet }) {
  if (id_sous_projet) {
    const sousProjet = await recalculerAvancementSousProjet(id_sous_projet);
    if (sousProjet) {
      await recalculerAvancementProjet(sousProjet.id_projet);
    }
  } else if (id_projet) {
    await recalculerAvancementProjet(id_projet);
  }
}

module.exports = {
  recalculerAvancementSousProjet,
  recalculerAvancementProjet,
  recalculerAvancement,
};