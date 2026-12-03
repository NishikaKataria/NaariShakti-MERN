const express = require("express");
const router = express.Router();

const Course = require("../models/Course");
const Recommendation = require("../models/Recommendation");
const Assessment = require("../models/Assessment");
const Skill = require("../models/Skill");
const Counter = require("../models/Counter");
const { authenticate } = require("../middleware/auth");

const levels = {
  beginner: 1,
  intermediate: 2,
  advanced: 3
};

async function formatRecommendation(rec) {
  const course = await Course.findOne({
    course_id: rec.course_id
  }).lean();

  const skill = course
    ? await Skill.findOne({
        skill_id: course.skill_id
      }).lean()
    : null;

  return {
    recommendation_id: rec.recommendation_id,
    user_id: rec.user_id,
    course_id: rec.course_id,
    course_title: course?.title,
    course_provider: course?.provider,
    course_url: course?.url,
    skill_name: skill?.skill_name,
    match_score: rec.match_score,
    recommended_at: rec.recommended_at,
    status: rec.status,
    course: course ? {
      ...course,
      skill
    } : undefined
  };
}

// Get recommendations
router.get("/recommendations", authenticate, async (req, res) => {
  try {
    const recommendations = await Recommendation.find({
      user_id: req.user.user_id
    }).sort({ match_score: -1 });

    res.json(
      await Promise.all(
        recommendations.map(formatRecommendation)
      )
    );
  } catch (error) {
    res.status(500).json({
      detail: "Unable to fetch recommendations."
    });
  }
});

// Generate recommendations
router.post("/recommendations/generate", authenticate, async (req, res) => {
  try {
    const userId = req.user.user_id;

    const assessment = await Assessment.findOne({
      user_id: userId
    }).sort({
      assessed_at: -1,
      assessment_id: -1
    });

    if (!assessment) {
      return res.status(400).json({
        detail: "Please complete a gap assessment first."
      });
    }

    let generatedCount = 0;

    for (const gap of assessment.gap_details) {
      const difference = Math.max(
        0,
        levels[gap.required_level] -
        levels[gap.current_level]
      );

      if (difference === 0) continue;

      const matchScore = Number(
        ((difference / 3) * 100).toFixed(2)
      );

      const courses = await Course.find({
        skill_id: gap.skill_id
      });

      for (const course of courses) {
        const existing = await Recommendation.findOne({
          user_id: userId,
          course_id: course.course_id
        });

        if (existing) {
          existing.match_score = matchScore;
          existing.assessment_id = assessment.assessment_id;
          await existing.save();
          continue;
        }

        const counter = await Counter.findOneAndUpdate(
          { _id: "recommendation_id" },
          { $inc: { seq: 1 } },
          { new: true, upsert: true }
        );

        const result = await Recommendation.updateOne(
          {
            user_id: userId,
            course_id: course.course_id
          },
          {
            $set: {
              assessment_id: assessment.assessment_id,
              match_score: matchScore
            },
            $setOnInsert: {
              recommendation_id: counter.seq,
              status: "pending",
              recommended_at: new Date()
            }
          },
          { upsert: true, runValidators: true }
        );

        generatedCount += result.upsertedCount;
      }
    }

    const recommendations = await Recommendation.find({
      user_id: userId
    }).sort({ match_score: -1 });

    res.json({
      message: "Course recommendations generated successfully.",
      assessment_id: assessment.assessment_id,
      generated_count: generatedCount,
      recommendations: await Promise.all(
        recommendations.map(formatRecommendation)
      )
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      detail: "Unable to generate recommendations."
    });
  }
});

// Update course status
router.patch("/recommendations/:id", authenticate, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "viewed",
      "enrolled",
      "completed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        detail: "Invalid recommendation status."
      });
    }

    const recommendation = await Recommendation.findOneAndUpdate(
      {
        recommendation_id: Number(req.params.id),
        user_id: req.user.user_id
      },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!recommendation) {
      return res.status(404).json({
        detail: "Recommendation not found."
      });
    }

    res.json(
      await formatRecommendation(recommendation)
    );

  } catch (error) {
    res.status(500).json({
      detail: "Unable to update recommendation."
    });
  }
});

module.exports = router;