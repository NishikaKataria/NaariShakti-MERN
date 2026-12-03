const express = require("express");
const router = express.Router();

const SafetyReport = require("../models/SafetyReport");
const Counter = require("../models/Counter");
const { authenticate } = require("../middleware/auth");

const allowedStatuses = [
  "submitted",
  "under_review",
  "resolved",
  "dismissed"
];

function formatReport(report) {
  return {
    report_id: report.report_id,
    user_id: report.user_id,
    incident_type: report.incident_type,
    description: report.description,
    status: report.status,
    reported_at: report.reported_at
  };
}

// Submit a confidential safety report
router.post("/safety-reports", authenticate, async (req, res) => {
  try {
    const { incident_type, description } = req.body;

    if (
      typeof incident_type !== "string" ||
      !incident_type.trim() ||
      incident_type.length > 150 ||
      typeof description !== "string" ||
      !description.trim() ||
      description.length > 10000
    ) {
      return res.status(400).json({
        detail: "Valid incident type and description are required."
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { _id: "report_id" },
      { $inc: { seq: 1 } },
      { returnDocument: "after", upsert: true }
    );

    const report = await SafetyReport.create({
      report_id: counter.seq,
      user_id: req.user.user_id,
      incident_type: incident_type.trim(),
      description: description.trim(),
      status: "submitted"
    });

    res.status(201).json(formatReport(report));

  } catch (error) {
    res.status(500).json({
      detail: "Unable to submit safety report."
    });
  }
});

// View own reports
router.get("/safety-reports/me", authenticate, async (req, res) => {
  try {
    const reports = await SafetyReport.find({
      user_id: req.user.user_id
    }).sort({ reported_at: -1 });

    res.json(reports.map(formatReport));

  } catch (error) {
    res.status(500).json({
      detail: "Unable to fetch your reports."
    });
  }
});

// Admin: view all reports
router.get("/safety-reports", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        detail: "Admin access required."
      });
    }

    const filter = {};

    if (req.query.status && req.query.status !== "all") {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          detail: "Invalid report status."
        });
      }

      filter.status = req.query.status;
    }

    const reports = await SafetyReport.find(filter)
      .sort({ reported_at: -1 });

    res.json(reports.map(formatReport));

  } catch (error) {
    res.status(500).json({
      detail: "Unable to fetch safety reports."
    });
  }
});

// Admin: update report status
router.patch("/safety-reports/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        detail: "Admin access required."
      });
    }

    const { status } = req.body;
    const reportId = Number(req.params.id);

    if (
      !allowedStatuses.includes(status) ||
      !Number.isInteger(reportId)
    ) {
      return res.status(400).json({
        detail: "Invalid report ID or status."
      });
    }

    const report = await SafetyReport.findOneAndUpdate(
      { report_id: reportId },
      { $set: { status } },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!report) {
      return res.status(404).json({
        detail: "Safety report not found."
      });
    }

    res.json(formatReport(report));

  } catch (error) {
    res.status(500).json({
      detail: "Unable to update report status."
    });
  }
});

module.exports = router;