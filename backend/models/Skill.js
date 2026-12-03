const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema({
    skill_id: {
        type: Number,
        required: true,
        unique: true
    },
    skill_name: {
        type: String,
        required: true,
        unique: true,
        maxlength: 100
    },
    category: {
        type: String,
        maxlength: 100,
        default: null
    }
});

module.exports = mongoose.model("Skill", skillSchema);