const express = require('express');
const jwt = require('jsonwebtoken');
const Stats = require('../models/Stats');
const User = require('../models/User');

const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token d\'authentification requis' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalide' });
    }
    req.userId = decoded.userId;
    next();
  });
};

// Get user stats
router.get('/:userId/stats', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user is requesting their own stats
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    let stats = await Stats.findOne({ userId });
    
    if (!stats) {
      // Create default stats if they don't exist
      stats = new Stats({
        userId,
        totalPoints: 0,
        level: 1,
        badge: 'Débutant',
        weeklyStats: {
          messagesAnalyzed: 0,
          transformationRate: 0,
          evolution: 0
        },
        hateTypeDistribution: [
          { name: 'Racisme', value: 35, color: '#ef4444' },
          { name: 'Sexisme', value: 25, color: '#f59e0b' },
          { name: 'Religieux', value: 20, color: '#8b5cf6' },
          { name: 'LGBTQ+', value: 15, color: '#ec4899' },
          { name: 'Handicap', value: 3, color: '#06b6d4' },
          { name: 'Autres', value: 2, color: '#6b7280' }
        ],
        topPlatforms: [
          { name: 'Facebook', count: 45, percentage: 29 },
          { name: 'Twitter', count: 38, percentage: 24 },
          { name: 'Instagram', count: 32, percentage: 21 },
          { name: 'TikTok', count: 25, percentage: 16 },
          { name: 'YouTube', count: 16, percentage: 10 }
        ],
        recentHistory: []
      });
      await stats.save();
    }

    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

// Update user stats
router.put('/:userId/stats', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user is updating their own stats
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const updates = req.body;
    let stats = await Stats.findOne({ userId });

    if (!stats) {
      stats = new Stats({ userId });
    }

    // Update stats with provided data
    Object.keys(updates).forEach(key => {
      if (key !== '_id' && key !== 'userId') {
        stats[key] = updates[key];
      }
    });

    stats.lastUpdated = new Date();
    await stats.save();

    res.json({
      message: 'Statistiques mises à jour avec succès',
      stats
    });
  } catch (error) {
    console.error('Update stats error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour des statistiques' });
  }
});

// Add points to user
router.post('/:userId/points', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { points, reason } = req.body;

    // Check if user is updating their own points
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    if (!points || points <= 0) {
      return res.status(400).json({ error: 'Les points doivent être positifs' });
    }

    let stats = await Stats.findOne({ userId });

    if (!stats) {
      stats = new Stats({ userId });
    }

    await stats.addPoints(points);

    res.json({
      message: 'Points ajoutés avec succès',
      pointsAdded: points,
      totalPoints: stats.totalPoints,
      level: stats.level,
      badge: stats.badge
    });
  } catch (error) {
    console.error('Add points error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout des points' });
  }
});

// Add history item
router.post('/:userId/history', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const historyItem = req.body;

    // Check if user is updating their own history
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    let stats = await Stats.findOne({ userId });

    if (!stats) {
      stats = new Stats({ userId });
    }

    // Generate ID for new history item
    const maxId = stats.recentHistory.length > 0 
      ? Math.max(...stats.recentHistory.map(item => item.id)) 
      : 0;
    historyItem.id = maxId + 1;

    await stats.addHistoryItem(historyItem);

    res.json({
      message: 'Historique mis à jour avec succès',
      historyItem
    });
  } catch (error) {
    console.error('Add history error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'historique' });
  }
});

// Update user settings
router.put('/:userId/settings', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { settings } = req.body;

    // Check if user is updating their own settings
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    let stats = await Stats.findOne({ userId });

    if (!stats) {
      stats = new Stats({ userId });
    }

    // Update settings
    stats.settings = { ...stats.settings, ...settings };
    stats.lastUpdated = new Date();
    await stats.save();

    res.json({
      message: 'Paramètres mis à jour avec succès',
      settings: stats.settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour des paramètres' });
  }
});

// Get user profile
router.get('/:userId/profile', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user is requesting their own profile
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const user = await User.findById(userId).select('-password -googleId');
    
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du profil' });
  }
});

// Delete user account
router.delete('/:userId/delete-account', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user is deleting their own account
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    // Delete user and their stats
    await User.findByIdAndDelete(userId);
    await Stats.findOneAndDelete({ userId });

    res.json({ message: 'Compte supprimé avec succès' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du compte' });
  }
});

module.exports = router;
