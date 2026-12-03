const mongoose = require("mongoose");
const Activity = require("../models/Activity");
const User = require("../models/User");

// STUDENT: Save completed or skipped activity
const createActivity = async (req, res) => {
  try {
    const {
      activityType,
      activityName,
      subject,
      topic,
      score,
      totalQuestions,
      durationSeconds,
      difficulty,
      status,
    } = req.body;

    if (!["focus", "learning"].includes(activityType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity type",
      });
    }

    if (
      typeof activityName !== "string" ||
      !activityName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Activity name is required",
      });
    }

    let selectedDifficulty = null;

    if (activityType === "focus") {
      selectedDifficulty = difficulty || "easy";

      const validDifficulties = ["easy", "medium", "hard"];

      if (!validDifficulties.includes(selectedDifficulty)) {
        return res.status(400).json({
          success: false,
          message: "Invalid difficulty",
        });
      }
    }

    const selectedStatus = status || "completed";

    if (!["completed", "skipped"].includes(selectedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity status",
      });
    }

    const activityScore = score ?? 0;
    const questionCount = totalQuestions ?? 0;
    const duration = durationSeconds ?? 0;

    if (
      !Number.isFinite(activityScore) ||
      activityScore < 0 ||
      !Number.isInteger(questionCount) ||
      questionCount < 0 ||
      !Number.isFinite(duration) ||
      duration < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid score, question count, or duration",
      });
    }

    if (
      questionCount > 0 &&
      activityScore > questionCount
    ) {
      return res.status(400).json({
        success: false,
        message: "Score cannot exceed total questions",
      });
    }

    const accuracy =
      questionCount > 0
        ? (activityScore / questionCount) * 100
        : 0;

    const activity = await Activity.create({
      studentId: req.user.userId,
      activityType,
      activityName: activityName.trim(),

      subject:
        activityType === "learning" ? subject || null : null,

      topic:
        activityType === "learning" ? topic || null : null,

      score: activityScore,
      totalQuestions: questionCount,
      accuracy: Number(accuracy.toFixed(2)),
      durationSeconds: duration,

      difficulty: selectedDifficulty,
      status: selectedStatus,
    });

    return res.status(201).json({
      success: true,
      message: "Activity saved successfully",
      activity,
    });
  } catch (error) {
    console.error("Create Activity Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save activity",
    });
  }
};


// STUDENT: Submit star feedback for their own completed activity
const submitActivityFeedback = async (req, res) => {
  try {
    const { activityId } = req.params;
    const { rating } = req.body;

    if (!mongoose.Types.ObjectId.isValid(activityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity ID",
      });
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5",
      });
    }

    const activity = await Activity.findOne({
      _id: activityId,
      studentId: req.user.userId,
      status: "completed",
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Completed activity not found",
      });
    }

    activity.feedbackRating = rating;
    activity.feedbackSubmittedAt = new Date();

    await activity.save();

    return res.status(200).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback: {
        activityId: activity._id,
        rating: activity.feedbackRating,
        submittedAt: activity.feedbackSubmittedAt,
      },
    });
  } catch (error) {
    console.error(
      "Submit Activity Feedback Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to submit feedback",
    });
  }
};


// GUARDIAN: Get activities of one linked student
const getStudentActivities = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await User.findOne({
      _id: studentId,
      role: "student",
      guardianId: req.user.userId,
      accountStatus: "active",
    }).select("_id name email");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found in your linked children",
      });
    }

    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = { studentId: student._id };

    const [activities, total] = await Promise.all([
      Activity.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Activity.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      student,
      count: activities.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      activities,
    });
  } catch (error) {
    console.error("Get Student Activities Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student activities",
    });
  }
};

module.exports = {
  createActivity,
  submitActivityFeedback,
  getStudentActivities,
};