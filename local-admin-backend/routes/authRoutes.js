
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  login,
  changePassword,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

const { requireRole } = require("../middleware/roleMiddleware");

const router = express.Router();

// Login rate limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

// Admin Login API
router.post("/login", loginLimiter, login);

// Admin Change Password API
router.put(
  "/change-password",
  protect,
  requireRole("admin"),
  changePassword
);

module.exports = router;
