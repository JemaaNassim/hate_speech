const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token d'authentification requis" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Token invalide" });
    }
    req.userId = decoded.userId;
    next();
  });
};

const requireGoogleUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ error: "Utilisateur non trouvé" });
    }

    if (!user.googleId) {
      return res.status(403).json({
        error: "Connexion Google requise pour utiliser l'extension",
        code: "GOOGLE_REQUIRED",
      });
    }

    next();
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

module.exports = {
  authenticateToken,
  requireGoogleUser,
};
