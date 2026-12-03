
const User = require("../models/User");

const getChildren = async (req, res) => {
  try {
    // Get Guardian ID from verified JWT
    const guardianId = req.user.userId;

    // Find only this Guardian's linked Students
    const children = await User.find({
      guardianId: guardianId,
      role: "student",
      accountStatus: "active",
    })
      .select("_id name email role accountStatus createdAt")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: children.length,
      children: children,
    });
  } catch (error) {
    console.error("Get Guardian Children Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch linked students",
    });
  }
};

module.exports = { getChildren };
