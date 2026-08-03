const jwt = require('jsonwebtoken');

function genererToken(utilisateur) {
  return jwt.sign(
    { id: utilisateur.id_utilisateur, role: utilisateur.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

function verifierToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = { genererToken, verifierToken };
