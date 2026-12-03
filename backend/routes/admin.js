const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Mentor = require("../models/Mentor");
const Assessment = require("../models/Assessment");
const Skill = require("../models/Skill");
const UserSkill = require("../models/UserSkill");
const SafetyReport = require("../models/SafetyReport");
const MentorshipRequest = require("../models/MentorshipRequest");

const { authenticate } = require("../middleware/auth");

router.get("/admin/stats", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        detail: "Admin access required."
      });
    }

    const [
      total_users,
      total_mentees,
      total_mentors,
      verified_mentors,
      pending_mentors,
      total_assessments,
      readiness,
      total_skills_logged,
      catalog_skills_count,
      total_safety_reports,
      open_safety_reports,
      resolved_safety_reports,
      total_mentorship_requests,
      accepted_mentorship_requests
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "mentee" }),
      User.countDocuments({ role: "mentor" }),
      Mentor.countDocuments({ is_verified: true }),
      Mentor.countDocuments({ is_verified: false }),
      Assessment.countDocuments(),

      Assessment.aggregate([
        {
          $group: {
            _id: null,
            average: { $avg: "$overall_score" }
          }
        }
      ]),

      UserSkill.countDocuments(),
      Skill.countDocuments(),
      SafetyReport.countDocuments(),

      SafetyReport.countDocuments({
        status: { $in: ["submitted", "under_review"] }
      }),

      SafetyReport.countDocuments({
        status: "resolved"
      }),

      MentorshipRequest.countDocuments(),

      MentorshipRequest.countDocuments({
        status: "accepted"
      })
    ]);

    res.json({
      total_users,
      total_mentees,
      total_mentors,
      verified_mentors,
      pending_mentors,
      total_assessments,
      avg_readiness_score: Math.round(
        readiness[0]?.average || 0
      ),
      total_skills_logged,
      catalog_skills_count,
      total_safety_reports,
      open_safety_reports,
      resolved_safety_reports,
      total_mentorship_requests,
      accepted_mentorship_requests
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      detail: "Unable to fetch admin statistics."
    });
  }
});

module.exports = router;