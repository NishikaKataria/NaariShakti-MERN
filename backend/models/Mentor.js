const mongoose = require("mongoose");

const mentorSchema = new mongoose.Schema({
  mentor_id: {
    type: Number,
    required: true,
    unique: true
  },
  user_id: {
    type: Number,
    required: true,
    unique: true
  },
  expertise_area: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    default: null
  },
  is_verified: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model("Mentor", mentorSchema);