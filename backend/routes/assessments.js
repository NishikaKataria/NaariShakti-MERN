const express = require("express");
const Assessment = require("../models/Assessment");
const Skill = require("../models/Skill");
const Counter = require("../models/Counter");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

const levels = {
  beginner: 1,
  intermediate: 2,
  advanced: 3
};

async function nextId(name) {
  const counter = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return counter.seq;
}

// CREATE ASSESSMENT

router.post("/assessments", authenticate, async (req, res) => {
  try {
    const { target_role, skill_ratings } = req.body;

    if (
      typeof target_role !== "string" ||
      !target_role.trim() ||
      !Array.isArray(skill_ratings) ||
      skill_ratings.length === 0
    ) {
      return res.status(400).json({
        detail: "Target role and skill ratings are required."
      });
    }

    const validatedSkills = [];
    const seen = new Set();

    for (const rating of skill_ratings) {
      if (
        !rating ||
        !Number.isInteger(rating.skill_id) ||
        !Object.hasOwn(levels, rating.required_level) ||
        !Object.hasOwn(levels, rating.current_level) ||
        seen.has(rating.skill_id)
      ) {
        return res.status(400).json({
          detail: "Invalid or duplicate skill rating."
        });
      }

      const skill = await Skill.findOne({
        skill_id: rating.skill_id
      });

      if (!skill) {
        return res.status(404).json({
          detail: "Skill not found."
        });
      }

      seen.add(rating.skill_id);
      validatedSkills.push({ rating, skill });
    }

    const assessmentId = await nextId("assessment_id");

    const gapDetails = [];
    let totalRequired = 0;
    let totalCurrent = 0;

    for (const { rating, skill } of validatedSkills) {
      const required = levels[rating.required_level];
      const current = levels[rating.current_level];

      const gapScore = Math.max(0, required - current);

      totalRequired += required;
      totalCurrent += Math.min(current, required);

      gapDetails.push({
        gap_detail_id: await nextId("gap_detail_id"),
        assessment_id: assessmentId,
        skill_id: skill.skill_id,
        skill_name: skill.skill_name,
        category: skill.category,
        required_level: rating.required_level,
        current_level: rating.current_level,
        gap_score: gapScore
      });
    }

    const overallScore = Math.round(
      (totalCurrent / totalRequired) * 100
    );

    const assessment = await Assessment.create({
      assessment_id: assessmentId,
      user_id: req.user.user_id,
      target_role: target_role.trim(),
      overall_score: overallScore,
      gap_details: gapDetails
    });

    res.status(201).json(assessment);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to create assessment."
    });
  }
});

// GET ALL USER ASSESSMENTS

router.get(
  "/users/me/assessments",
  authenticate,
  async (req, res) => {
    try {
      const assessments = await Assessment.find({
        user_id: req.user.user_id
      }).sort({ assessed_at: -1, assessment_id: -1 });

      res.json(assessments);

    } catch (error) {
      res.status(500).json({
        detail: "Failed to fetch assessments."
      });
    }
  }
);

// GET SINGLE ASSESSMENT

router.get(
  "/assessments/:id",
  authenticate,
  async (req, res) => {
    try {
      const assessmentId = Number(req.params.id);

      if (!Number.isInteger(assessmentId)) {
        return res.status(400).json({
          detail: "Invalid assessment ID."
        });
      }

      const assessment = await Assessment.findOne({
        assessment_id: assessmentId,
        user_id: req.user.user_id
      });

      if (!assessment) {
        return res.status(404).json({
          detail: "Assessment not found."
        });
      }

      res.json(assessment);

    } catch (error) {
      res.status(500).json({
        detail: "Failed to fetch assessment."
      });
    }
  }
);

module.exports = router;