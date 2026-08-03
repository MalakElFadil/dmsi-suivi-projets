const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Division = sequelize.define('Division', {
  id_division: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nom_division: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
}, {
  tableName: 'division',
});

module.exports = Division;
