require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Counter = require("./models/Counter");

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await User.init();

    const existing = await User.findOne({
      email: "admin@weis.org"
    });

    if (existing) {
      console.log(
        existing.role === "admin"
          ? "Admin account already exists"
          : "Email exists with a different role"
      );
      return;
    }

    const counter = await Counter.findOneAndUpdate(
      { _id: "user_id" },
      { $inc: { seq: 1 } },
      { returnDocument: "after", upsert: true }
    );

    await User.create({
      user_id: counter.seq,
      full_name: "WEIS Admin",
      email: "admin@weis.org",
      password_hash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      role: "admin"
    });

    console.log("Admin Account Created Successfully");

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();