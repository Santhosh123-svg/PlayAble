
const express = require("express");

const { getChildren } = require("../controllers/guardianController");
const protect = require("../middleware/authMiddleware");

const {
  requireRole,
  requirePasswordChanged,
} = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(requireRole("guardian"));
router.use(requirePasswordChanged);

router.get("/children", getChildren);

module.exports = router;
