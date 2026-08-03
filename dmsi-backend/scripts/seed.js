// Script d'amorçage : crée une Division, un Service et le premier compte
// Administrateur si aucun n'existe déjà. Nécessaire car /api/auth/register
// exige déjà d'être authentifié en tant qu'administrateur (poule/œuf).
//
// Usage : npm run seed

require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const { sequelize, Division, Service, Utilisateur } = require('../src/models');

const EMAIL_ADMIN = 'admin@dmsi.ma';
const MOT_DE_PASSE_ADMIN = 'Admin123!'; // ⚠️ à changer immédiatement après la première connexion

async function main() {
  await sequelize.authenticate();

  const adminExistant = await Utilisateur.findOne({ where: { role: 'administrateur' } });
  if (adminExistant) {
    console.log(`Un administrateur existe déjà : ${adminExistant.email}`);
    console.log('Aucune action effectuée.');
    process.exit(0);
  }

  // Un administrateur doit être rattaché à une division ET un service
  // (voir règle de rattachement, cahier des charges / conception UML)
  let division = await Division.findOne();
  if (!division) {
    division = await Division.create({
      nom_division: 'Direction de la Modernisation et des Systèmes d\'Information',
      description: 'Division créée automatiquement par le script d\'amorçage',
    });
    console.log(`Division créée : ${division.nom_division}`);
  }

  let service = await Service.findOne({ where: { id_division: division.id_division } });
  if (!service) {
    service = await Service.create({
      nom_service: 'Service Administration Plateforme',
      description: 'Service créé automatiquement par le script d\'amorçage',
      id_division: division.id_division,
    });
    console.log(`Service créé : ${service.nom_service}`);
  }

  const motDePasseHache = await bcrypt.hash(MOT_DE_PASSE_ADMIN, 10);
  const admin = await Utilisateur.create({
    nom: 'Administrateur',
    prenom: 'DMSI',
    email: EMAIL_ADMIN,
    mot_de_passe: motDePasseHache,
    role: 'administrateur',
    id_division: division.id_division,
    id_service: service.id_service,
  });

  console.log('');
  console.log('✅ Compte administrateur créé avec succès :');
  console.log(`   Email        : ${admin.email}`);
  console.log(`   Mot de passe : ${MOT_DE_PASSE_ADMIN}`);
  console.log('');
  console.log('⚠️  Change ce mot de passe dès ta première connexion.');

  process.exit(0);
}

main().catch((error) => {
  console.error('❌ Erreur lors de l\'amorçage :', error.message);
  process.exit(1);
});
