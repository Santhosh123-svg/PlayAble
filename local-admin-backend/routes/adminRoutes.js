
const express = require("express");

const {
  createUser,
  getAvailableStudents,
  resendTemporaryPassword,
  getUsers,
} = require("../controllers/adminController");

const protect = require("../middleware/authMiddleware");

const {
  requireRole,
  requirePasswordChanged,
} = require("../middleware/roleMiddleware");

const router = express.Router();

// All routes require authenticated Admin
router.use(protect);

// Only Admin can access these routes
router.use(requireRole("admin"));

// Admin must change temporary password before continuing
router.use(requirePasswordChanged);

// Get Students available for Guardian linking
router.get("/available-students", getAvailableStudents);

// Create Guardian or Student
router.post("/users", createUser);

// View all Guardian and Student accounts
router.get("/users", getUsers);

// Resend temporary password for pending account
router.post("/users/:userId/resend-password", resendTemporaryPassword);

module.exports = router;
