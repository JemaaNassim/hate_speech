/**
 * Classify routes - Proxy to Python FastAPI classifier service
 */
const express = require("express");
const router = express.Router();
const multer = require("multer");
const { authenticateToken } = require("../middleware/auth");

// Python API base URL
const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://localhost:8000";

// Multer: memory storage for audio upload (proxy to Hume)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
});

/**
 * POST /api/classify/text
 * Analyze text for hate speech / harmful content
 */
router.post("/text", authenticateToken, async (req, res) => {
  try {
    const response = await fetch(`${PYTHON_API_URL}/analyze/text`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error("Classify text error:", error);
    res.status(500).json({
      error: "Failed to analyze text",
      message: error.message,
    });
  }
});

/**
 * POST /api/classify/image
 * Analyze an image URL for hate/harm content
 */
router.post("/image", authenticateToken, async (req, res) => {
  try {
    const response = await fetch(`${PYTHON_API_URL}/analyze/image`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error("Classify image error:", error);
    res.status(500).json({
      error: "Failed to analyze image",
      message: error.message,
    });
  }
});

/**
 * POST /api/classify/audio
 * Proxy audio file to FastAPI Hume AI (Prosody) for emotion analysis
 */
router.post(
  "/audio",
  authenticateToken,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Aucun fichier audio envoyé" });
      }
      const formData = new FormData();
      formData.append(
        "file",
        new Blob([req.file.buffer], { type: req.file.mimetype || "audio/wav" }),
        req.file.originalname || "audio.wav",
      );
      const response = await fetch(`${PYTHON_API_URL}/analyze/audio`, {
        method: "POST",
        headers: {
          Authorization: req.headers.authorization || "",
        },
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return res.status(response.status).json(data);
      }
      res.json(data);
    } catch (error) {
      console.error("Classify audio error:", error);
      res.status(500).json({
        error: "Échec analyse vocale Hume",
        message: error.message,
      });
    }
  },
);

/**
 * GET /api/classify/health
 * Check Python API health
 */
router.get("/health", async (req, res) => {
  try {
    const response = await fetch(`${PYTHON_API_URL}/health`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(503).json({
      status: "error",
      message: "Python classifier API is not available",
      error: error.message,
    });
  }
});

module.exports = router;
