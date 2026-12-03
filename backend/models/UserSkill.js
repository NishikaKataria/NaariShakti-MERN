const mongoose = require("mongoose");

const userSkillSchema = new mongoose.Schema({
    user_skill_id: {
        type: Number,
        required: true,
        unique: true
    },
    user_id: {
        type: Number,
        required: true
    },
    skill_id: {
        type: Number,
        required: true
    },
    proficiency_level: {
        type: String,
        enum: ["beginner", "intermediate", "advanced"],
        default: "beginner"
    }
});

userSkillSchema.index(
    { user_id: 1, skill_id: 1 },
    { unique: true }
);

module.exports = mongoose.model("UserSkill", userSkillSchema);