const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    dialectOptions: {
      charset: 'utf8mb4',
    },
    logging: false, // passer à console.log pour voir les requêtes SQL générées
    define: {
      timestamps: false, // on gère nous-mêmes les dates (date_creation, etc.)
      underscored: true,
      charset: 'utf8mb4',
    },
  }
);

module.exports = sequelize;
