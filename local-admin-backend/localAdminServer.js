
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(helmet());

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      // Allow only approved frontend origins
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  })
);

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));

// Backend health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PlayAble Admin Backend is Running!",
  });
});

// Admin authentication routes
app.use("/api/auth", authRoutes);

// Admin management routes
app.use("/api/admin", adminRoutes);

// Start Admin server
const startAdminServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    if (!process.env.FRONTEND_URL) {
      throw new Error("FRONTEND_URL is missing");
    }

    await connectDB();

    const PORT = process.env.PORT || 5001;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`PlayAble Admin Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Admin Server startup failed:", error.message);
    process.exit(1);
  }
};

startAdminServer();
