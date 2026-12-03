
const express = require("express");
const Skill = require("../models/Skill");
const UserSkill = require("../models/UserSkill");
const Counter = require("../models/Counter");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

const levels = ["beginner", "intermediate", "advanced"];

function skillResponse(userSkill, skill) {
    return {
        user_skill_id: userSkill.user_skill_id,
        skill_id: skill.skill_id,
        skill_name: skill.skill_name,
        category: skill.category,
        proficiency_level: userSkill.proficiency_level
    };
}

// 1. Get all available skills
router.get("/skills", async (req, res) => {
    const skills = await Skill.find()
        .sort({ skill_name: 1 })
        .select("-_id -__v");

    res.json(skills);
});

// 2. Get current user's skills
router.get("/users/me/skills", authenticate, async (req, res) => {
    const userSkills = await UserSkill.find({
        user_id: req.user.user_id
    });

    const result = [];

    for (const item of userSkills) {
        const skill = await Skill.findOne({
            skill_id: item.skill_id
        });

        if (skill) {
            result.push(skillResponse(item, skill));
        }
    }

    res.json(result);
});

// 3. Add a skill
router.post("/users/me/skills", authenticate, async (req, res) => {
    const {
        skill_id,
        proficiency_level = "beginner"
    } = req.body;

    if (!Number.isInteger(skill_id) ||
        !levels.includes(proficiency_level)) {
        return res.status(422).json({
            detail: "Invalid skill or proficiency level."
        });
    }

    const skill = await Skill.findOne({ skill_id });

    if (!skill) {
        return res.status(404).json({
            detail: "Skill not found in catalogue."
        });
    }

    const existing = await UserSkill.findOne({
        user_id: req.user.user_id,
        skill_id
    });

    if (existing) {
        return res.status(409).json({
            detail: "This skill is already in your inventory."
        });
    }

    const counter = await Counter.findOneAndUpdate(
        { _id: "user_skill_id" },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    );

    try {
        const userSkill = await UserSkill.create({
            user_skill_id: counter.seq,
            user_id: req.user.user_id,
            skill_id,
            proficiency_level
        });

        res.status(201).json(skillResponse(userSkill, skill));

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                detail: "This skill is already in your inventory."
            });
        }

        throw error;
    }
});

// 4. Update skill proficiency
router.put("/users/me/skills/:skill_id", authenticate, async (req, res) => {
    const skill_id = Number(req.params.skill_id);
    const { proficiency_level } = req.body;

    if (!Number.isInteger(skill_id) ||
        !levels.includes(proficiency_level)) {
        return res.status(422).json({
            detail: "Invalid skill or proficiency level."
        });
    }

    const userSkill = await UserSkill.findOneAndUpdate(
        {
            user_id: req.user.user_id,
            skill_id
        },
        { proficiency_level },
        { new: true, runValidators: true }
    );

    const skill = await Skill.findOne({ skill_id });

    if (!userSkill || !skill) {
        return res.status(404).json({
            detail: "Skill not found in your inventory."
        });
    }

    res.json(skillResponse(userSkill, skill));
});

// 5. Delete a skill
router.delete("/users/me/skills/:skill_id", authenticate, async (req, res) => {
    const skill_id = Number(req.params.skill_id);

    if (!Number.isInteger(skill_id)) {
        return res.status(422).json({
            detail: "Invalid skill ID."
        });
    }

    const deleted = await UserSkill.findOneAndDelete({
        user_id: req.user.user_id,
        skill_id
    });

    if (!deleted) {
        return res.status(404).json({
            detail: "Skill not found in your inventory."
        });
    }

    res.json({
        detail: "Skill removed from your inventory."
    });
});

module.exports = router;
