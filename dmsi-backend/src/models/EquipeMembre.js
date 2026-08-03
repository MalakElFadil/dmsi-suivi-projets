const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EquipeMembre = sequelize.define('EquipeMembre', {
  id_equipe: {
    type: DataTypes.INTEGER,
    primaryKey: true,
  },
  id_utilisateur: {
    type: DataTypes.INTEGER,
    primaryKey: true,
  },
  date_ajout: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'equipe_membre',
});

module.exports = EquipeMembre;
