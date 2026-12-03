require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Mentor = require("./models/Mentor");
const Counter = require("./models/Counter");

const mentors = [
  {
    full_name: "Dr. Sunita Sharma",
    email: "mentor@weis.org",
    location: "Mumbai, India",
    expertise_area: "Data Science & Career Guidance",
    bio: "Senior Director of AI at Tech Corp. 15+ years mentoring women transitioning into data science and leadership roles."
  },
  {
    full_name: "Priya Iyer",
    email: "priya@weis.org",
    location: "Hyderabad, India",
    expertise_area: "Software Engineering & Cloud Architecture",
    bio: "Principal Cloud Architect. Passionate about helping early-career female engineers master distributed systems."
  }
];

async function nextId(name) {
  const counter = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return counter.seq;
}

async function seedMentors() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await User.init();
    await Mentor.init();

    for (const data of mentors) {
      let user = await User.findOne({
        email: data.email
      });

      if (!user) {
        user = await User.create({
          user_id: await nextId("user_id"),
          full_name: data.full_name,
          email: data.email,
          password_hash: await bcrypt.hash(process.env.MENTOR_PASSWORD, 12),
          role: "mentor",
          location: data.location
        });
      }

      if (user.role !== "mentor") {
        throw new Error("Existing account is not a mentor.");
      }

      const existing = await Mentor.findOne({
        user_id: user.user_id
      });

      if (!existing) {
        await Mentor.create({
          mentor_id: await nextId("mentor_id"),
          user_id: user.user_id,
          expertise_area: data.expertise_area,
          bio: data.bio,
          is_verified: true
        });
      }
    }

    console.log("2 Demo Mentor Profiles Seeded Successfully");

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedMentors();