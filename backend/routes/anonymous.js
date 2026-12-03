const express = require("express");
const crypto = require("crypto");
const router = express.Router();

const AnonymousReport = require("../models/AnonymousReport");

function hashToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

function getUrgency(type) {
  if ([
    "Domestic Violence",
    "Physical Threat",
    "Sexual Assault",
    "Child Safety"
  ].includes(type)) {
    return "urgent";
  }

  if ([
    "Harassment",
    "Stalking/Cyberstalking",
    "Financial Abuse"
  ].includes(type)) {
    return "high";
  }

  return "standard";
}

// Submit anonymous report
router.post("/safety-reports/anonymous", async (req, res) => {
  try {
    const { incident_type, description } = req.body;

    if (
      typeof incident_type !== "string" ||
      !incident_type.trim() ||
      incident_type.length > 150 ||
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.length > 10000
    ) {
      return res.status(400).json({
        detail: "Valid incident type and description are required."
      });
    }

    const token = "SAFE-" +
      crypto.randomBytes(16).toString("hex").toUpperCase();

    const report = await AnonymousReport.create({
      token_hash: hashToken(token),
      incident_type: incident_type.trim(),
      description: description.trim(),
      urgency: getUrgency(incident_type.trim()),
      status: "submitted"
    });

    res.set("Cache-Control", "no-store");

    res.status(201).json({
      tracking_token: token,
      urgency: report.urgency,
      status: report.status
    });

  } catch (error) {
    res.status(500).json({
      detail: "Unable to submit anonymous report."
    });
  }
});

// Track anonymous report
router.get("/safety-reports/track/:token", async (req, res) => {
  try {
    const token = req.params.token.trim().toUpperCase();

    res.set("Cache-Control", "no-store");

    if (!/^SAFE-[A-F0-9]{32}$/.test(token)) {
      return res.status(404).json({
        detail: "Tracking token not found."
      });
    }

    const report = await AnonymousReport.findOne({
      token_hash: hashToken(token)
    });

    if (!report) {
      return res.status(404).json({
        detail: "Tracking token not found."
      });
    }

    res.json({
      tracking_token: token,
      incident_type: report.incident_type,
      status: report.status,
      urgency: report.urgency,
      reported_at: report.reported_at
    });

  } catch (error) {
    res.status(500).json({
      detail: "Unable to track report."
    });
  }
});

module.exports = router;