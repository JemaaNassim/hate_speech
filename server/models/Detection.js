// server/models/Detection.js
const mongoose = require("mongoose");

const detectionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  userEmail: {
    type: String,
    index: true,
  },
  type: {
    type: String,
    enum: ["text", "audio", "image", "video", "received_text"],
    required: true,
  },
  platform: {
    type: String,
    enum: [
      "facebook",
      "instagram",
      "twitter",
      "tiktok",
      "messenger",
      "youtube",
      "other",
    ],
    default: "other",
  },
  hateType: {
    type: String,
    // enum: ["racism", "sexism", "religious", "lgbtq", "disability", "other"], // Relaxed for AI categories
    default: "other",
  },
  content: String,
  suggestion: String,
  action: { type: String, enum: ["accepted", "ignored", "viewed"] },
  points: { type: Number, default: 0 },
  metadata: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Detection", detectionSchema);
