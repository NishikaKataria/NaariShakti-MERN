const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  course_id: {
    type: Number,
    required: true,
    unique: true
  },

  title: {
    type: String,
    required: true
  },

  provider: {
    type: String,
    default: null
  },

  skill_id: {
    type: Number,
    required: true,
    index: true
  },

  url: {
    type: String,
    default: null
  },

  duration_hours: {
    type: Number,
    default: null
  }
});

module.exports = mongoose.model("Course", courseSchema);