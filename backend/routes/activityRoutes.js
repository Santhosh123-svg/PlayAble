const express = require("express");

const {
  createActivity,
  submitActivityFeedback,
  getStudentActivities,
} = require("../controllers/activityController");

const protect = require("../middleware/authMiddleware");

const {
  requireRole,
  requirePasswordChanged,
} = require("../middleware/roleMiddleware");

const router = express.Router();

// Student saves their own activity
router.post(
  "/",
  protect,
  requireRole("student"),
  requirePasswordChanged,
  createActivity
);

// Student submits star feedback for their own activity
router.patch(
  "/:activityId/feedback",
  protect,
  requireRole("student"),
  requirePasswordChanged,
  submitActivityFeedback
);

// Guardian views activities of their linked student
router.get(
  "/student/:studentId",
  protect,
  requireRole("guardian"),
  requirePasswordChanged,
  getStudentActivities
);

module.exports = router;