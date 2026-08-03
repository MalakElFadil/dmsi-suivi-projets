const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Equipe = sequelize.define('Equipe', {
  id_equipe: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nom_equipe: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  date_creation: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  id_chef_equipe: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'equipe',
});

module.exports = Equipe;
