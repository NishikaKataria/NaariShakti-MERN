require("dotenv").config();

const mongoose = require("mongoose");
const Skill = require("./models/Skill");

const skills = [
    { skill_id: 1, skill_name: "Python Programming", category: "Technical" },
    { skill_id: 2, skill_name: "Data Analysis (Pandas/SQL)", category: "Technical" },
    { skill_id: 3, skill_name: "Communication & Presentation", category: "Soft Skills" },
    { skill_id: 4, skill_name: "Project Management (Agile)", category: "Management" },
    { skill_id: 5, skill_name: "Machine Learning Basics", category: "Technical" },
    { skill_id: 6, skill_name: "Financial Literacy", category: "Finance" },
    { skill_id: 7, skill_name: "Digital Marketing & SEO", category: "Marketing" },
    { skill_id: 8, skill_name: "UI/UX Design Thinking", category: "Design" },
    { skill_id: 9, skill_name: "Cloud Computing (AWS/GCP)", category: "Technical" },
    { skill_id: 10, skill_name: "Web Development (HTML/CSS/JS)", category: "Technical" }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        await Skill.init();

        for (const skill of skills) {
            await Skill.updateOne(
                { skill_id: skill.skill_id },
                { $set: skill },
                { upsert: true }
            );
        }

        console.log("10 Skills Added Successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();