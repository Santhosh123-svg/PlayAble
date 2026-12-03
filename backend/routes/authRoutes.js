
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  login,
  changePassword,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

// Login API
router.post("/login", loginLimiter, login);

// Change password API
router.put("/change-password", protect, changePassword);

module.exports = router;
