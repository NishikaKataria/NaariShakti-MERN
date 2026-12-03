const mongoose = require("mongoose");

const anonymousReportSchema = new mongoose.Schema({
  token_hash: {
    type: String,
    required: true,
    unique: true,
    select: false
  },
  incident_type: {
    type: String,
    required: true,
    maxlength: 150
  },
  description: {
    type: String,
    required: true,
    maxlength: 10000
  },
  urgency: {
    type: String,
    enum: ["urgent", "high", "standard"],
    default: "standard"
  },
  status: {
    type: String,
    enum: ["submitted", "under_review", "resolved", "dismissed"],
    default: "submitted"
  },
  reported_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model(
  "AnonymousReport",
  anonymousReportSchema
);