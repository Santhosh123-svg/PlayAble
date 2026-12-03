
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "guardian", "student"],
      required: true,
    },

    // Student's linked Guardian
    guardianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Temporary password change status
    mustChangePassword: {
      type: Boolean,
      default: true,
    },

    // Temporary password expiry date
    temporaryPasswordExpiresAt: {
      type: Date,
      default: null,
    },

    // Account status
    accountStatus: {
      type: String,
      enum: ["active", "pending", "disabled"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
