const mongoose = require("mongoose");

const gapDetailSchema = new mongoose.Schema(
  {
    gap_detail_id: { type: Number, required: true },
    assessment_id: { type: Number, required: true },
    skill_id: { type: Number, required: true },
    skill_name: { type: String, required: true },
    category: { type: String, required: true },

    required_level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true
    },

    current_level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true
    },

    gap_score: { type: Number, required: true }
  },
  { _id: false }
);

const assessmentSchema = new mongoose.Schema({
  assessment_id: {
    type: Number,
    required: true,
    unique: true
  },

  user_id: {
    type: Number,
    required: true,
    index: true
  },

  target_role: {
    type: String,
    required: true
  },

  overall_score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },

  assessed_at: {
    type: Date,
    default: Date.now
  },

  gap_details: [gapDetailSchema]
});

module.exports = mongoose.model(
  "Assessment",
  assessmentSchema
);