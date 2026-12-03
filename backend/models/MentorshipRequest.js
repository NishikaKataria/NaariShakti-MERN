const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  request_id: {
    type: Number,
    required: true,
    unique: true
  },
  mentee_id: {
    type: Number,
    required: true
  },
  mentor_id: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "declined", "completed"],
    default: "pending"
  },
  requested_at: {
    type: Date,
    default: Date.now
  }
});

requestSchema.index(
  { mentee_id: 1, mentor_id: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "MentorshipRequest",
  requestSchema
);