const mongoose = require("mongoose");

const recommendationSchema = new mongoose.Schema({
  recommendation_id: {
    type: Number,
    required: true,
    unique: true
  },

  user_id: {
    type: Number,
    required: true,
    index: true
  },

  course_id: {
    type: Number,
    required: true
  },

  assessment_id: {
    type: Number,
    required: true
  },

  match_score: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },

  recommended_at: {
    type: Date,
    default: Date.now
  },

  status: {
    type: String,
    enum: ["pending", "viewed", "enrolled", "completed"],
    default: "pending"
  }
});

recommendationSchema.index(
  { user_id: 1, course_id: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "Recommendation",
  recommendationSchema
);