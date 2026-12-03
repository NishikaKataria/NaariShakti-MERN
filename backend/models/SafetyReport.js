const mongoose = require("mongoose");

const safetyReportSchema = new mongoose.Schema({
  report_id: {
    type: Number,
    required: true,
    unique: true
  },

  user_id: {
    type: Number,
    required: true,
    index: true
  },

  incident_type: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150
  },

  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 10000
  },

  status: {
    type: String,
    enum: [
      "submitted",
      "under_review",
      "resolved",
      "dismissed"
    ],
    default: "submitted"
  },

  reported_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model(
  "SafetyReport",
  safetyReportSchema
);