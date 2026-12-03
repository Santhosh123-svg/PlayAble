
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const guardianRoutes = require("./routes/guardianRoutes");
const activityRoutes = require("./routes/activityRoutes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PlayAble Public Backend is Running!",
  });
});

// Public authentication routes
app.use("/api/auth", authRoutes);

// Guardian routes
app.use("/api/guardian", guardianRoutes);

// Student activity routes
app.use("/api/activities", activityRoutes);

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env");
    }

    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`PlayAble Public Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Public Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
