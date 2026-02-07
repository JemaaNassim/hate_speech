const express = require("express");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const Stats = require("../models/Stats");

const router = express.Router();

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const publicUser = (user) => ({
  ...user.toJSON(),
  isGoogleUser: Boolean(user.googleId),
});

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array(),
    });
  }
  next();
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Register
router.post(
  "/register",
  [
    body("firstName")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Le prénom doit contenir entre 2 et 50 caractères"),
    body("lastName")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Le nom doit contenir entre 2 et 50 caractères"),
    body("email").isEmail().withMessage("Veuillez entrer un email valide"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Le mot de passe doit contenir au moins 6 caractères"),
    body("region")
      .isIn(["tn", "ma", "fr", "es", "it", "other"])
      .withMessage("Région invalide"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { firstName, lastName, email, password, region } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: "Cet email est déjà utilisé" });
      }

      // Create new user
      const user = new User({
        firstName,
        lastName,
        email,
        password,
        region,
      });

      await user.save();

      // Create initial stats for the user
      const stats = new Stats({
        userId: user._id,
        totalPoints: 0,
        level: 1,
        badge: "Débutant",
      });
      await stats.save();

      // Generate token
      const token = generateToken(user._id);

      res.status(201).json({
        message: "Utilisateur créé avec succès",
        user: { ...publicUser(user), isGoogleUser: false },
        token,
        stats,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Erreur lors de l'inscription" });
    }
  },
);

// Login
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Veuillez entrer un email valide"),
    body("password").notEmpty().withMessage("Le mot de passe est requis"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return res
          .status(401)
          .json({ error: "Email ou mot de passe incorrect" });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res
          .status(401)
          .json({ error: "Email ou mot de passe incorrect" });
      }

      // Update last login
      await user.updateLastLogin();

      // Get user stats
      let stats = await Stats.findOne({ userId: user._id });
      if (!stats) {
        // Create stats if they don't exist
        stats = new Stats({
          userId: user._id,
          totalPoints: 0,
          level: 1,
          badge: "Débutant",
        });
        await stats.save();
      }

      // Generate token
      const token = generateToken(user._id);

      res.json({
        message: "Connexion réussie",
        user: { ...publicUser(user), isGoogleUser: Boolean(user.googleId) },
        token,
        stats,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Erreur lors de la connexion" });
    }
  },
);

// Google Sign-In (requires Google ID Token)
router.post("/google", async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res
        .status(500)
        .json({ error: "GOOGLE_CLIENT_ID non configuré sur le serveur" });
    }

    if (!idToken) {
      return res.status(400).json({ error: "idToken manquant" });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload?.sub) {
      return res.status(401).json({ error: "Token Google invalide" });
    }

    const email = payload.email;
    const firstName = payload.given_name || "Google";
    const lastName = payload.family_name || "User";
    const avatar = payload.picture || null;
    const googleSub = payload.sub;

    // Debug pour voir les données Google
    console.log("Google Debug - Payload:", payload);
    console.log("Google Debug - Avatar URL:", avatar);

    let user = await User.findOne({ email });

    if (!user) {
      // Create new user from Google data
      user = new User({
        firstName,
        lastName,
        email,
        googleId: googleSub,
        avatar,
        region: "other",
      });
      await user.save();

      // Create initial stats
      const stats = new Stats({
        userId: user._id,
        totalPoints: 0,
        level: 1,
        badge: "Débutant",
      });
      await stats.save();
    } else {
      // Update existing user
      if (!user.googleId) user.googleId = googleSub;
      if (avatar && !user.avatar) user.avatar = avatar;
      await user.save();
      await user.updateLastLogin();
    }

    // Get user stats
    const stats = await Stats.findOne({ userId: user._id });

    // Generate token
    const token = generateToken(user._id);

    const userData = { ...publicUser(user), isGoogleUser: true };
    console.log("Google Debug - User data sent to frontend:", userData);

    res.json({
      message: "Connexion Google réussie",
      user: userData,
      token,
      stats,
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(500).json({ error: "Erreur lors de l'authentification Google" });
  }
});

// Verify token
router.get("/verify", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ error: "Token manquant" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: "Utilisateur non trouvé" });
    }

    res.json({
      valid: true,
      user: { ...publicUser(user), isGoogleUser: Boolean(user.googleId) },
    });
  } catch (error) {
    res.status(401).json({ error: "Token invalide" });
  }
});

// Google auth from Chrome extension (using chrome.identity)
router.post("/google-extension", async (req, res) => {
  try {
    const { email, firstName, lastName, googleId, avatar } = req.body;

    if (!email || !googleId) {
      return res.status(400).json({ error: "Email et Google ID requis" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      // Create new user
      user = new User({
        firstName: firstName || "User",
        lastName: lastName || "",
        email,
        googleId,
        avatar,
        region: "other",
      });
      await user.save();

      // Create initial stats
      const stats = new Stats({
        userId: user._id,
        totalPoints: 0,
        level: 1,
        badge: "Débutant",
      });
      await stats.save();
    } else {
      // Update existing user with Google info if needed
      if (!user.googleId) user.googleId = googleId;
      if (avatar && !user.avatar) user.avatar = avatar;
      await user.save();
      await user.updateLastLogin();
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: "Connexion Google réussie",
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        isGoogleUser: true,
      },
      token,
    });
  } catch (error) {
    console.error("Google extension auth error:", error);
    res.status(500).json({ error: "Erreur lors de l'authentification Google" });
  }
});

module.exports = router;
