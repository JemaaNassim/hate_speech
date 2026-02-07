const mongoose = require('mongoose');

const statsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  totalPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  level: {
    type: Number,
    default: 1,
    min: 1
  },
  badge: {
    type: String,
    default: 'Débutant',
    enum: ['Débutant', 'Apprenti', 'Gardien', 'Ambassadeur', 'Maître', 'Légende']
  },
  weeklyStats: {
    messagesAnalyzed: {
      type: Number,
      default: 0,
      min: 0
    },
    transformationRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    evolution: {
      type: Number,
      default: 0
    }
  },
  hateTypeDistribution: [{
    name: {
      type: String,
      required: true
    },
    value: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    color: {
      type: String,
      required: true
    }
  }],
  topPlatforms: [{
    name: {
      type: String,
      required: true
    },
    count: {
      type: Number,
      required: true,
      min: 0
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    }
  }],
  recentHistory: [{
    id: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    platform: {
      type: String,
      required: true
    },
    type: {
      type: String,
      required: true
    },
    action: {
      type: String,
      enum: ['accepté', 'ignoré'],
      required: true
    },
    points: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  settings: {
    hateTypes: {
      racism: { type: Boolean, default: true },
      sexism: { type: Boolean, default: true },
      religious: { type: Boolean, default: true },
      lgbtq: { type: Boolean, default: true },
      disability: { type: Boolean, default: true },
      other: { type: Boolean, default: true }
    },
    contentTypes: {
      text: { type: Boolean, default: true },
      image: { type: Boolean, default: true },
      video: { type: Boolean, default: false },
      audio: { type: Boolean, default: false }
    },
    defaultAction: {
      type: String,
      enum: ['block', 'modify', 'alert'],
      default: 'modify'
    },
    sensitivity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    language: {
      type: String,
      enum: ['fr', 'en', 'ar', 'auto'],
      default: 'auto'
    },
    notifications: {
      type: Boolean,
      default: true
    },
    notificationFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'weekly'
    },
    notificationStyle: {
      type: String,
      enum: ['detailed', 'short', 'educational'],
      default: 'detailed'
    },
    cloudSync: {
      type: Boolean,
      default: true
    },
    fastMode: {
      type: Boolean,
      default: true
    },
    educationalVideo: {
      type: Boolean,
      default: false
    },
    accessibility: {
      screenReader: { type: Boolean, default: false },
      largeText: { type: Boolean, default: false },
      darkMode: { type: Boolean, default: false }
    },
    guardianMode: {
      type: Boolean,
      default: false
    }
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
statsSchema.index({ userId: 1, lastUpdated: -1 });

// Method to add points and update level
statsSchema.methods.addPoints = function(points) {
  this.totalPoints += points;
  
  // Update level based on points
  if (this.totalPoints >= 5000) {
    this.level = 10;
    this.badge = 'Légende';
  } else if (this.totalPoints >= 3000) {
    this.level = 8;
    this.badge = 'Maître';
  } else if (this.totalPoints >= 2000) {
    this.level = 6;
    this.badge = 'Ambassadeur';
  } else if (this.totalPoints >= 1000) {
    this.level = 4;
    this.badge = 'Gardien';
  } else if (this.totalPoints >= 500) {
    this.level = 2;
    this.badge = 'Apprenti';
  } else {
    this.level = 1;
    this.badge = 'Débutant';
  }
  
  this.lastUpdated = new Date();
  return this.save();
};

// Method to add history item
statsSchema.methods.addHistoryItem = function(item) {
  this.recentHistory.unshift(item);
  // Keep only last 50 items
  this.recentHistory = this.recentHistory.slice(0, 50);
  this.lastUpdated = new Date();
  return this.save();
};

// Method to update weekly stats
statsSchema.methods.updateWeeklyStats = function(stats) {
  this.weeklyStats = { ...this.weeklyStats, ...stats };
  this.lastUpdated = new Date();
  return this.save();
};

module.exports = mongoose.model('Stats', statsSchema);
