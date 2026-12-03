const express = require("express");
const router = express.Router();

const User = require("../models/User");
const { authenticate } = require("../middleware/auth");

function formatUser(user) {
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

// Get profile
router.get("/users/me", authenticate, async (req, res) => {
  try {
    const user = await User.findOne({
      user_id: req.user.user_id
    });

    if (!user) {
      return res.status(404).json({
        detail: "User not found."
      });
    }

    res.json(formatUser(user));

  } catch (error) {
    res.status(500).json({
      detail: "Unable to fetch profile."
    });
  }
});

// Update profile
router.put("/users/me", authenticate, async (req, res) => {
  try {
    const updates = {};

    const limits = {
      full_name: 150,
      phone: 30,
      location: 200
    };

    for (const field of Object.keys(limits)) {
      if (req.body[field] === undefined) continue;

      const value = req.body[field];

      if (
        value === null &&
        field !== "full_name"
      ) {
        updates[field] = null;
        continue;
      }

      if (
        typeof value !== "string" ||
        value.length > limits[field] ||
        (field === "full_name" && !value.trim())
      ) {
        return res.status(400).json({
          detail: `Invalid ${field}.`
        });
      }

      updates[field] = value.trim();
    }

    const user = await User.findOneAndUpdate(
      { user_id: req.user.user_id },
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!user) {
      return res.status(404).json({
        detail: "User not found."
      });
    }

    res.json(formatUser(user));

  } catch (error) {
    res.status(500).json({
      detail: "Unable to update profile."
    });
  }
});

module.exports = router;