const express = require("express");
const router = express.Router();

const Mentor = require("../models/Mentor");
const MentorshipRequest = require("../models/MentorshipRequest");
const User = require("../models/User");
const Counter = require("../models/Counter");
const { authenticate } = require("../middleware/auth");

async function nextId(name) {
  const counter = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return counter.seq;
}

async function formatMentor(mentor) {
  const user = await User.findOne({
    user_id: mentor.user_id
  });

  return {
    mentor_id: mentor.mentor_id,
    user_id: mentor.user_id,
    full_name: user?.full_name,
    expertise_area: mentor.expertise_area,
    bio: mentor.bio,
    is_verified: mentor.is_verified
  };
}

async function formatRequest(request) {
  const mentor = await Mentor.findOne({
    mentor_id: request.mentor_id
  });

  const mentee = await User.findOne({
    user_id: request.mentee_id
  });

  const mentorUser = mentor
    ? await User.findOne({ user_id: mentor.user_id })
    : null;

  return {
    request_id: request.request_id,
    mentee_id: request.mentee_id,
    mentor_id: request.mentor_id,
    status: request.status,
    requested_at: request.requested_at,
    mentee_name: mentee?.full_name,
    mentor_name: mentorUser?.full_name,
    mentor_expertise: mentor?.expertise_area
  };
}

function handle(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      console.error(error.message);

      res.status(error.code === 11000 ? 409 : 500).json({
        detail: error.code === 11000
          ? "Record already exists."
          : "Mentorship operation failed."
      });
    }
  };
}

// List verified mentors
router.get("/mentors", authenticate, handle(async (req, res) => {
  const mentors = await Mentor.find({
    is_verified: true
  });

  const expertise = String(
    req.query.expertise || ""
  ).toLowerCase();

  const filtered = mentors.filter(mentor =>
    !expertise ||
    (mentor.expertise_area || "")
      .toLowerCase()
      .includes(expertise)
  );

  res.json(await Promise.all(filtered.map(formatMentor)));
}));

// Admin: list all mentors
router.get("/mentors/all", authenticate, handle(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      detail: "Admin access required."
    });
  }

  const mentors = await Mentor.find();

  res.json(await Promise.all(mentors.map(formatMentor)));
}));

// Register mentor profile
router.post("/mentors/register", authenticate, handle(async (req, res) => {
  if (req.user.role !== "mentor") {
    return res.status(403).json({
      detail: "Mentor access required."
    });
  }

  const { expertise_area, bio } = req.body;

  if (typeof expertise_area !== "string" ||
      !expertise_area.trim()) {
    return res.status(400).json({
      detail: "Expertise area is required."
    });
  }

  const existing = await Mentor.findOne({
    user_id: req.user.user_id
  });

  if (existing) {
    return res.status(409).json({
      detail: "Mentor profile already exists."
    });
  }

  const mentor = await Mentor.create({
    mentor_id: await nextId("mentor_id"),
    user_id: req.user.user_id,
    expertise_area: expertise_area.trim(),
    bio: typeof bio === "string" ? bio.trim() : null,
    is_verified: false
  });

  res.status(201).json(await formatMentor(mentor));
}));

// Admin: verify mentor
router.patch("/mentors/:id/verify", authenticate, handle(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      detail: "Admin access required."
    });
  }

  const mentor = await Mentor.findOneAndUpdate(
    { mentor_id: Number(req.params.id) },
    { $set: { is_verified: true } },
    { returnDocument: "after" }
  );

  if (!mentor) {
    return res.status(404).json({
      detail: "Mentor not found."
    });
  }

  res.json(await formatMentor(mentor));
}));

// Send mentorship request
router.post("/mentorship-requests", authenticate, handle(async (req, res) => {
  if (req.user.role !== "mentee") {
    return res.status(403).json({
      detail: "Only mentees can send requests."
    });
  }

  const mentorId = Number(req.body.mentor_id);

  if (!Number.isInteger(mentorId)) {
    return res.status(400).json({
      detail: "Invalid mentor ID."
    });
  }

  const mentor = await Mentor.findOne({
    mentor_id: mentorId,
    is_verified: true
  });

  if (!mentor) {
    return res.status(404).json({
      detail: "Verified mentor not found."
    });
  }

  const existing = await MentorshipRequest.findOne({
    mentee_id: req.user.user_id,
    mentor_id: mentorId
  });

  if (existing) {
    return res.status(409).json({
      detail: "Request already exists."
    });
  }

  const request = await MentorshipRequest.create({
    request_id: await nextId("request_id"),
    mentee_id: req.user.user_id,
    mentor_id: mentorId,
    status: "pending"
  });

  res.status(201).json(await formatRequest(request));
}));

// Mentee: view sent requests
router.get("/mentorship-requests/me", authenticate, handle(async (req, res) => {
  const requests = await MentorshipRequest.find({
    mentee_id: req.user.user_id
  }).sort({ requested_at: -1 });

  res.json(await Promise.all(requests.map(formatRequest)));
}));

// Mentor: view incoming requests
router.get("/mentorship-requests/incoming", authenticate, handle(async (req, res) => {
  if (req.user.role !== "mentor") {
    return res.status(403).json({
      detail: "Mentor access required."
    });
  }

  const mentor = await Mentor.findOne({
    user_id: req.user.user_id
  });

  if (!mentor) {
    return res.json([]);
  }

  const requests = await MentorshipRequest.find({
    mentor_id: mentor.mentor_id
  }).sort({ requested_at: -1 });

  res.json(await Promise.all(requests.map(formatRequest)));
}));

// Update request status
router.patch("/mentorship-requests/:id", authenticate, handle(async (req, res) => {
  const { status } = req.body;

  if (!["accepted", "declined", "completed"].includes(status)) {
    return res.status(400).json({
      detail: "Invalid status."
    });
  }

  if (!["mentor", "admin"].includes(req.user.role)) {
    return res.status(403).json({
      detail: "Access denied."
    });
  }

  const request = await MentorshipRequest.findOne({
    request_id: Number(req.params.id)
  });

  if (!request) {
    return res.status(404).json({
      detail: "Request not found."
    });
  }

  const mentor = await Mentor.findOne({
    mentor_id: request.mentor_id
  });

  if (req.user.role !== "admin" &&
      mentor?.user_id !== req.user.user_id) {
    return res.status(403).json({
      detail: "Access denied."
    });
  }

  const transitions = {
    pending: ["accepted", "declined"],
    accepted: ["completed"],
    declined: [],
    completed: []
  };

  if (!transitions[request.status].includes(status)) {
    return res.status(400).json({
      detail: "Invalid status transition."
    });
  }

  const updated = await MentorshipRequest.findOneAndUpdate(
    {
      request_id: request.request_id,
      status: request.status
    },
    { $set: { status } },
    { returnDocument: "after", runValidators: true }
  );

  if (!updated) {
    return res.status(409).json({
      detail: "Request status has already changed."
    });
  }

  res.json(await formatRequest(updated));
}));

module.exports = router;