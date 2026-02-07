// server/routes/logs.js
const express = require("express");
const router = express.Router();
const Detection = require("../models/Detection");
const { authenticateToken } = require("../middleware/auth");
const User = require("../models/User");

// POST /api/logs → enregistrer une détection
router.post("/", authenticateToken, async (req, res) => {
  try {
    // Get user email from database
    const user = await User.findById(req.userId);
    const userEmail = user ? user.email : req.body.userEmail;

    const payload = { ...req.body };
    delete payload.userId;
    delete payload.userEmail;

    const detection = new Detection({
      ...payload,
      userId: req.userId,
      userEmail: userEmail,
    });
    await detection.save();

    // Update user stats
    if (user) {
      user.stats = user.stats || {
        totalAnalyzed: 0,
        totalTransformed: 0,
        totalPoints: 0,
      };
      user.stats.totalAnalyzed = (user.stats.totalAnalyzed || 0) + 1;
      if (payload.action === "accepted") {
        user.stats.totalTransformed = (user.stats.totalTransformed || 0) + 1;
      }
      user.stats.totalPoints =
        (user.stats.totalPoints || 0) + (payload.points || 0);
      await user.save();
    }

    res.status(201).json({ success: true, id: detection._id });
  } catch (err) {
    console.error("❌ Log error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/logs → récupérer les logs de l'utilisateur connecté
router.get("/", authenticateToken, async (req, res) => {
  try {
    const logs = await Detection.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/logs/stats/dashboard → statistiques pour le dashboard (MUST be before /:userId)
router.get("/stats/dashboard", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "Utilisateur non trouvé" });
    }

    // Get all user detections
    const detections = await Detection.find({ userId: req.userId });

    // Calculate platform stats
    const platformCounts = {};
    const hateTypeCounts = {};
    let totalPoints = user.stats?.totalPoints || 0;
    let totalAnalyzed = detections.length;
    let totalTransformed = 0;

    detections.forEach((d) => {
      // Platform counts
      const platform = d.platform || "other";
      platformCounts[platform] = (platformCounts[platform] || 0) + 1;

      // Hate type counts
      const hateType = d.hateType || "other";
      hateTypeCounts[hateType] = (hateTypeCounts[hateType] || 0) + 1;

      // Transformed count
      if (d.action === "accepted") {
        totalTransformed++;
      }
    });

    // Format platform data for chart
    const platformLabels = {
      facebook: "Facebook",
      instagram: "Instagram",
      twitter: "Twitter/X",
      tiktok: "TikTok",
      messenger: "Messenger",
      youtube: "YouTube",
      other: "Autres",
    };

    const topPlatforms = Object.entries(platformCounts)
      .map(([key, count]) => ({
        name: platformLabels[key] || key,
        count,
        percentage:
          totalAnalyzed > 0 ? Math.round((count / totalAnalyzed) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Format hate type data for chart
    const hateTypeLabels = {
      racism: "Racisme",
      sexism: "Sexisme",
      religious: "Religieux",
      lgbtq: "LGBTQ+",
      disability: "Handicap",
      other: "Autres",
    };

    const hateTypeColors = {
      racism: "#ef4444",
      sexism: "#f59e0b",
      religious: "#8b5cf6",
      lgbtq: "#ec4899",
      disability: "#06b6d4",
      other: "#6b7280",
    };

    const hateTypeDistribution = Object.entries(hateTypeCounts).map(
      ([key, value]) => ({
        name: hateTypeLabels[key] || key,
        value,
        color: hateTypeColors[key] || "#6b7280",
      }),
    );

    // Recent history (last 10)
    const recentDetections = await Detection.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(10);

    const recentHistory = recentDetections.map((d, index) => ({
      id: d._id,
      date: d.createdAt,
      platform: platformLabels[d.platform] || "Autres",
      type: hateTypeLabels[d.hateType] || "Autres",
      action: d.action === "accepted" ? "accepté" : "ignoré",
      points: d.points || 0,
      content: d.content || "",
      suggestion: d.suggestion || "",
    }));

    // Calculate level (1 level per 500 points)
    const level = Math.floor(totalPoints / 500) + 1;
    const badges = [
      "Débutant",
      "Apprenti",
      "Gardien",
      "Protecteur",
      "Champion",
      "Ambassadeur",
      "Légende",
    ];
    const badge = badges[Math.min(level - 1, badges.length - 1)];

    // Weekly stats (derniers 7 jours)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklyDetections = detections.filter(
      (d) => new Date(d.createdAt) >= oneWeekAgo,
    );
    const weeklyTransformed = weeklyDetections.filter(
      (d) => d.action === "accepted",
    ).length;

    // Today stats (depuis minuit aujourd'hui)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayDetections = detections.filter(
      (d) => new Date(d.createdAt) >= startOfToday,
    );
    const todayTransformed = todayDetections.filter(
      (d) => d.action === "accepted",
    ).length;

    res.json({
      totalPoints,
      level,
      badge,
      weeklyStats: {
        messagesAnalyzed: weeklyDetections.length,
        transformationRate:
          weeklyDetections.length > 0
            ? Math.round((weeklyTransformed / weeklyDetections.length) * 100)
            : 0,
        evolution: 0,
      },
      todayStats: {
        messagesAnalyzed: todayDetections.length,
        transformed: todayTransformed,
        pointsEarned: todayDetections.reduce(
          (sum, d) => sum + (d.points || 0),
          0,
        ),
      },
      hateTypeDistribution,
      topPlatforms,
      recentHistory,
      totalAnalyzed,
      totalTransformed,
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/logs/:userId → compat: mais seulement si :userId == user connecté
router.get("/:userId", authenticateToken, async (req, res) => {
  try {
    if (String(req.userId) !== String(req.params.userId)) {
      return res.status(403).json({ error: "Accès non autorisé" });
    }
    const logs = await Detection.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
