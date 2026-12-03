require("dotenv").config();

const mongoose = require("mongoose");
const Course = require("./models/Course");
const Skill = require("./models/Skill");

const courses = [
  {
    course_id: 1,
    title: "Python for Everybody Specialization",
    provider: "Coursera / Univ. of Michigan",
    skill_id: 1,
    url: "https://www.coursera.org/specializations/python",
    duration_hours: 30
  },
  {
    course_id: 2,
    title: "Google Data Analytics Professional Certificate",
    provider: "Coursera / Google",
    skill_id: 2,
    url: "https://www.coursera.org/professional-certificates/google-data-analytics",
    duration_hours: 40
  },
  {
    course_id: 3,
    title: "Effective Communication in the Workplace",
    provider: "edX / Harvard",
    skill_id: 3,
    url: "https://www.edx.org/course/effective-communication",
    duration_hours: 15
  },
  {
    course_id: 4,
    title: "Agile Project Management with Jira",
    provider: "Coursera / Atlassian",
    skill_id: 4,
    url: "https://www.coursera.org/learn/agile-atlassian-jira",
    duration_hours: 20
  },
  {
    course_id: 5,
    title: "Intro to Machine Learning with PyTorch",
    provider: "Udacity",
    skill_id: 5,
    url: "https://www.udacity.com/course/deep-learning-nanodegree--nd101",
    duration_hours: 35
  },
  {
    course_id: 6,
    title: "Financial Planning & Literacy Foundations",
    provider: "Khan Academy",
    skill_id: 6,
    url: "https://www.khanacademy.org/college-careers-more/personal-finance",
    duration_hours: 12
  },
  {
    course_id: 7,
    title: "Digital Marketing Specialization",
    provider: "Coursera / Univ. of Illinois",
    skill_id: 7,
    url: "https://www.coursera.org/specializations/digital-marketing",
    duration_hours: 25
  },
  {
    course_id: 8,
    title: "Google UX Design Professional Certificate",
    provider: "Coursera / Google",
    skill_id: 8,
    url: "https://www.coursera.org/professional-certificates/google-ux-design",
    duration_hours: 40
  },
  {
    course_id: 9,
    title: "AWS Certified Cloud Practitioner Essentials",
    provider: "AWS Training",
    skill_id: 9,
    url: "https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/",
    duration_hours: 20
  },
  {
    course_id: 10,
    title: "Full-Stack Web Development Bootcamp",
    provider: "freeCodeCamp",
    skill_id: 10,
    url: "https://www.freecodecamp.org/",
    duration_hours: 60
  }
];

async function seedCourses() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Course.init();

    for (const course of courses) {
      const skill = await Skill.findOne({
        skill_id: course.skill_id
      });

      if (!skill) {
        throw new Error(`Missing skill: ${course.skill_id}`);
      }

      await Course.updateOne(
        { course_id: course.course_id },
        { $set: course },
        { upsert: true }
      );
    }

    console.log("10 Courses Seeded Successfully");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedCourses();