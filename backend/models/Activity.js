const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    activityType: {
      type: String,
      enum: ["focus", "learning"],
      required: true,
    },

    activityName: {
      type: String,
      required: true,
      trim: true,
    },

    subject: {
      type: String,
      default: null,
    },

    topic: {
      type: String,
      default: null,
    },

    score: {
      type: Number,
      min: 0,
      default: 0,
    },

    totalQuestions: {
      type: Number,
      min: 0,
      default: 0,
    },

    accuracy: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    durationSeconds: {
      type: Number,
      min: 0,
      default: 0,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: null,
    },

    status: {
      type: String,
      enum: ["completed", "skipped"],
      default: "completed",
    },

    // Student feedback
    feedbackRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    feedbackSubmittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ studentId: 1, createdAt: -1 });

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;