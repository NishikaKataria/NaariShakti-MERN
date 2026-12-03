
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const skillRoutes = require("./routes/skills");
const assessmentRoutes = require("./routes/assessments");
const Assessment = require("./models/Assessment");
const Skill = require("./models/Skill");
const UserSkill = require("./models/UserSkill");
const User = require("./models/User");
const recommendationRoutes = require("./routes/recommendations");
const Course = require("./models/Course");
const Recommendation = require("./models/Recommendation");
const mentorshipRoutes = require("./routes/mentorship");
const Mentor = require("./models/Mentor");
const MentorshipRequest = require("./models/MentorshipRequest");
const safetyRoutes = require("./routes/safety");
const SafetyReport = require("./models/SafetyReport");
const anonymousRoutes = require("./routes/anonymous");
const userRoutes = require("./routes/users");
const AnonymousReport = require("./models/AnonymousReport");
const adminRoutes = require("./routes/admin");

const app = express();

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api", skillRoutes);
app.use("/api", assessmentRoutes);
app.use("/api", recommendationRoutes);
app.use("/api", mentorshipRoutes);
app.use("/api", safetyRoutes);
app.use("/api", anonymousRoutes);
app.use("/api", userRoutes);
app.use("/api", adminRoutes);

app.get("/", (req, res) => {
    res.send("NaariShakti Backend is Running");
});

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    throw new Error("Missing required environment variables");
}

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        await User.init();
        await Skill.init();
        await UserSkill.init();
        await Assessment.init();
        await Course.init();
        await Recommendation.init();
        await Mentor.init();
        await MentorshipRequest.init();
        await SafetyReport.init();
        await AnonymousReport.init();

        console.log("MongoDB Connected Successfully");

        app.listen(PORT, "127.0.0.1", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Backend startup failed:", error.message);
        process.exit(1);
    });
