
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Counter = require("../models/Counter");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

function userResponse(user) {
    return {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        created_at: user.created_at,
        updated_at: user.updated_at
    };
}

// Registration API
router.post("/register", async (req, res) => {
    try {
        const {
            full_name,
            email,
            password,
            role = "mentee",
            phone,
            location
        } = req.body;

        if (
            typeof full_name !== "string" ||
            !full_name.trim() ||
            full_name.length > 150 ||
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            email.length > 150 ||
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(422).json({
                detail: "Enter valid details and a password of at least 8 characters."
            });
        }

        if (!["mentee", "mentor"].includes(role)) {
            return res.status(403).json({
                detail: "Invalid registration role."
            });
        }

        if (
            (phone != null && (typeof phone !== "string" || phone.length > 20)) ||
            (location != null && (typeof location !== "string" || location.length > 150))
        ) {
            return res.status(422).json({
                detail: "Invalid phone or location."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                detail: "User with this email already exists."
            });
        }

        const counter = await Counter.findOneAndUpdate(
            { _id: "user_id" },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );

        const password_hash = await bcrypt.hash(password, 12);

        const user = await User.create({
            user_id: counter.seq,
            full_name: full_name.trim(),
            email: normalizedEmail,
            password_hash,
            role,
            phone: phone || null,
            location: location || null
        });

        res.status(201).json(userResponse(user));

    } catch (error) {
        if (error.code === 11000 && error.keyPattern?.email) {
            return res.status(409).json({
                detail: "User with this email already exists."
            });
        }

        res.status(500).json({
            detail: "An error occurred while creating the user."
        });
    }
});

// Login API
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" ||
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") > 72) {
            return res.status(422).json({
                detail: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password_hash");

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({
                detail: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { sub: String(user.user_id) },
            process.env.JWT_SECRET,
            { expiresIn: "24h", algorithm: "HS256" }
        );

        res.json({
            access_token: token,
            token_type: "bearer"
        });

    } catch (error) {
        res.status(500).json({
            detail: "Login failed."
        });
    }
});

// Current User Profile API
router.get("/me", authenticate, (req, res) => {
    res.json(userResponse(req.user));
});

module.exports = router;
