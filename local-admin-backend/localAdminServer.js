
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PlayAble Local Admin Backend is Running!",
  });
});

// Admin authentication routes
app.use("/api/auth", authRoutes);

// Local-only Admin account management
app.use("/api/admin", adminRoutes);

const startLocalAdminServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env");
    }

    if (process.env.ADMIN_CREATION_ENABLED !== "true") {
      throw new Error(
        "Local Admin server is disabled. Check ADMIN_CREATION_ENABLED."
      );
    }

    await connectDB();

    const PORT = process.env.LOCAL_ADMIN_PORT || 5001;
    const HOST = "127.0.0.1";

    app.listen(PORT, HOST, () => {
      console.log(
        `PlayAble Local Admin Backend running at http://${HOST}:${PORT}`
      );
    });
  } catch (error) {
    console.error("Local Admin Server startup failed:", error.message);
    process.exit(1);
  }
};

startLocalAdminServer();
