const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    user_id: {
        type: Number,
        required: true,
        unique: true
    },
    full_name: {
        type: String,
        required: true,
        maxlength: 150
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password_hash: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ["mentee", "mentor", "admin"],
        default: "mentee"
    },
    phone: {
        type: String,
        default: null
    },
    location: {
        type: String,
        default: null
    }
}, {
    timestamps: {
        createdAt: "created_at",
        updatedAt: "updated_at"
    }
});

module.exports = mongoose.model("User", userSchema);