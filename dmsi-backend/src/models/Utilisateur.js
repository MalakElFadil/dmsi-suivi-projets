const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Utilisateur = sequelize.define('Utilisateur', {
  id_utilisateur: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nom: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  prenom: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  mot_de_passe: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  date_creation: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  // Reflète l'ENUM MySQL défini dans schema_dmsi.sql
  role: {
    type: DataTypes.ENUM(
      'administrateur',
      'directeur',
      'chef_division',
      'chef_service',
      'chef_equipe',
      'membre_equipe'
    ),
    allowNull: false,
  },
  id_service: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  id_division: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'utilisateur',
  defaultScope: {
    attributes: { exclude: ['mot_de_passe'] }, // ne jamais renvoyer le hash par défaut
  },
  scopes: {
    withPassword: { attributes: {} }, // utilisé uniquement pour la vérification au login
  },
});

module.exports = Utilisateur;
