const sequelize = require('../config/db');

const Division = require('./Division');
const Service = require('./Service');
const Utilisateur = require('./Utilisateur');
const Equipe = require('./Equipe');
const EquipeMembre = require('./EquipeMembre');
const Projet = require('./Projet');
const SousProjet = require('./SousProjet');
const Tache = require('./Tache');

// ============================================================
// Organisation : Division -> Service
// ============================================================
Division.hasMany(Service, { foreignKey: 'id_division' });
Service.belongsTo(Division, { foreignKey: 'id_division' });

// ============================================================
// Utilisateur rattaché à Service / Division (selon son rôle)
// ============================================================
Service.hasMany(Utilisateur, { foreignKey: 'id_service' });
Utilisateur.belongsTo(Service, { foreignKey: 'id_service' });

Division.hasMany(Utilisateur, { foreignKey: 'id_division' });
Utilisateur.belongsTo(Division, { foreignKey: 'id_division' });

// ============================================================
// Equipe : dirigée par un chef_equipe, composée de membre_equipe
// ============================================================
Utilisateur.hasMany(Equipe, { foreignKey: 'id_chef_equipe', as: 'equipesDirigees' });
Equipe.belongsTo(Utilisateur, { foreignKey: 'id_chef_equipe', as: 'chefEquipe' });

Equipe.belongsToMany(Utilisateur, {
  through: EquipeMembre,
  foreignKey: 'id_equipe',
  otherKey: 'id_utilisateur',
  as: 'membres',
});
Utilisateur.belongsToMany(Equipe, {
  through: EquipeMembre,
  foreignKey: 'id_utilisateur',
  otherKey: 'id_equipe',
  as: 'equipes',
});

// ============================================================
// Hiérarchie des projets : Equipe -> Projet -> SousProjet -> Tache
// ============================================================
Equipe.hasMany(Projet, { foreignKey: 'id_equipe' });
Projet.belongsTo(Equipe, { foreignKey: 'id_equipe' });

Equipe.hasMany(SousProjet, { foreignKey: 'id_equipe' });
SousProjet.belongsTo(Equipe, { foreignKey: 'id_equipe' });

Projet.hasMany(SousProjet, { foreignKey: 'id_projet', onDelete: 'CASCADE' });
SousProjet.belongsTo(Projet, { foreignKey: 'id_projet' });

// Projet -> Tache (tâches directes) ET SousProjet -> Tache
Projet.hasMany(Tache, { foreignKey: 'id_projet', onDelete: 'CASCADE' });
Tache.belongsTo(Projet, { foreignKey: 'id_projet' });

SousProjet.hasMany(Tache, { foreignKey: 'id_sous_projet', onDelete: 'CASCADE' });
Tache.belongsTo(SousProjet, { foreignKey: 'id_sous_projet' });

// Tache -> Utilisateur (responsable, rôle membre_equipe)
Utilisateur.hasMany(Tache, { foreignKey: 'id_responsable_tache', as: 'tachesAffectees' });
Tache.belongsTo(Utilisateur, { foreignKey: 'id_responsable_tache', as: 'responsable' });

module.exports = {
  sequelize,
  Division,
  Service,
  Utilisateur,
  Equipe,
  EquipeMembre,
  Projet,
  SousProjet,
  Tache,
};
