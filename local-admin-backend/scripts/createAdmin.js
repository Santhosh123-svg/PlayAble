
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Admin environment variables are missing");
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error("Admin password must contain at least 12 characters");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      throw new Error("An Admin account already exists");
    }

    const existingUser = await User.findOne({
      email: ADMIN_EMAIL.toLowerCase().trim(),
    });

    if (existingUser) {
      throw new Error("This email is already registered");
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL.toLowerCase().trim(),
      password: hashedPassword,
      role: "admin",
      mustChangePassword: false,
      accountStatus: "active",
    });

    console.log("Admin account created successfully!");
    console.log("Admin ID:", admin._id);
    console.log("Admin Email:", admin.email);

  } catch (error) {
    console.error("Admin Creation Failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
