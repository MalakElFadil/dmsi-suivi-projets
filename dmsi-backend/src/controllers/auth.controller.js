const bcrypt = require('bcrypt');
const { Utilisateur } = require('../models');
const { genererToken } = require('../utils/jwt');
const { validerRattachement } = require('../utils/rattachement');

const NB_TOURS_HACHAGE = 10;

/**
 * POST /api/auth/login
 * Corps attendu : { email, mot_de_passe }
 */
exports.connexion = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body || {};

    if (!email || !mot_de_passe) {
      return res.status(400).json({ status: 'error', message: 'Email et mot de passe requis' });
    }

    // Le scope par défaut exclut mot_de_passe ; on le récupère explicitement ici.
    const utilisateur = await Utilisateur.scope('withPassword').findOne({ where: { email } });

    // Message volontairement identique dans les deux cas (email inconnu / mdp faux)
    // pour ne pas révéler si un email existe en base.
    if (!utilisateur) {
      return res.status(401).json({ status: 'error', message: 'Identifiants invalides' });
    }

    const motDePasseValide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
    if (!motDePasseValide) {
      return res.status(401).json({ status: 'error', message: 'Identifiants invalides' });
    }

    const token = genererToken(utilisateur);
    const { mot_de_passe: _, ...utilisateurSansMdp } = utilisateur.toJSON();

    res.json({ status: 'ok', token, utilisateur: utilisateurSansMdp });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * POST /api/auth/register
 * Réservé à l'administrateur (voir routes/auth.routes.js).
 * Corps attendu : { nom, prenom, email, mot_de_passe, role, id_division?, id_service? }
 */
exports.creerCompte = async (req, res) => {
  try {
    const { nom, prenom, email, mot_de_passe, role, id_division, id_service } = req.body || {};

    if (!nom || !prenom || !email || !mot_de_passe || !role) {
      return res.status(400).json({
        status: 'error',
        message: 'Champs requis : nom, prenom, email, mot_de_passe, role',
      });
    }

    const erreurRattachement = validerRattachement(role, id_division, id_service);
    if (erreurRattachement) {
      return res.status(400).json({ status: 'error', message: erreurRattachement });
    }

    const motDePasseHache = await bcrypt.hash(mot_de_passe, NB_TOURS_HACHAGE);

    const utilisateur = await Utilisateur.create({
      nom,
      prenom,
      email,
      mot_de_passe: motDePasseHache,
      role,
      id_division: id_division ?? null,
      id_service: id_service ?? null,
    });

    const { mot_de_passe: _, ...utilisateurSansMdp } = utilisateur.toJSON();
    res.status(201).json({ status: 'ok', utilisateur: utilisateurSansMdp });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ status: 'error', message: 'Un utilisateur avec cet email existe déjà' });
    }
    if (error.name === 'SequelizeDatabaseError') {
      // Cas où le CHECK constraint MySQL bloque malgré la validation applicative
      // (garde-fou en profondeur : cf. règle de rattachement dans le cahier des charges)
      return res.status(400).json({ status: 'error', message: 'Rattachement division/service invalide pour ce rôle' });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * GET /api/auth/me
 * Retourne le profil de l'utilisateur actuellement authentifié.
 */
exports.profil = async (req, res) => {
  const { mot_de_passe, ...utilisateurSansMdp } = req.utilisateur.toJSON();
  res.json({ status: 'ok', utilisateur: utilisateurSansMdp });
};
