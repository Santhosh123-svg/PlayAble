
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const sendTemporaryPassword = require("../services/emailService");

// GENERATE TEMPORARY PASSWORD
const generateTemporaryPassword = () => {
  return crypto.randomBytes(12).toString("base64url");
};

// SET TEMPORARY PASSWORD EXPIRY (24 HOURS)
const getPasswordExpiry = () => {
  return new Date(Date.now() + 24 * 60 * 60 * 1000);
};

// CREATE GUARDIAN OR STUDENT
const createUser = async (req, res) => {
  let createdUser = null;

  try {
    const { name, email, role, studentIds } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !role
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and role are required",
      });
    }

    if (!["guardian", "student"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Only Guardian and Student accounts can be created",
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    let selectedStudentIds = [];

    // STUDENT VALIDATION
    // Student can be created without a Guardian ID.

    // GUARDIAN VALIDATION
    if (role === "guardian") {
      if (studentIds !== undefined && !Array.isArray(studentIds)) {
        return res.status(400).json({
          success: false,
          message: "Student IDs must be provided as an array",
        });
      }

      selectedStudentIds = studentIds || [];

      if (
        selectedStudentIds.some(
          (id) =>
            typeof id !== "string" ||
            !/^[0-9a-fA-F]{24}$/.test(id)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "One or more Student IDs are invalid",
        });
      }

      selectedStudentIds = [...new Set(selectedStudentIds)];

      if (selectedStudentIds.length !== (studentIds || []).length) {
        return res.status(400).json({
          success: false,
          message: "Duplicate Student IDs are not allowed",
        });
      }

      if (selectedStudentIds.length > 0) {
        const students = await User.find({
          _id: { $in: selectedStudentIds },
          role: "student",
          accountStatus: "active",
          guardianId: null,
        }).select("_id");

        if (students.length !== selectedStudentIds.length) {
          return res.status(409).json({
            success: false,
            message:
              "Some Students do not exist, are inactive, or are already linked to another Guardian",
          });
        }
      }
    }

    // CHECK EXISTING EMAIL
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          existingUser.accountStatus === "pending"
            ? "Account already exists in pending status. Use resend password option."
            : "Email already registered",
      });
    }

    // GENERATE AND HASH TEMPORARY PASSWORD
    const temporaryPassword = generateTemporaryPassword();

    const hashedPassword = await bcrypt.hash(
      temporaryPassword,
      12
    );

    // CREATE PENDING ACCOUNT
    createdUser = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      guardianId: null,
      mustChangePassword: true,
      temporaryPasswordExpiresAt: getPasswordExpiry(),
      accountStatus: "pending",
    });

    // LINK EXISTING STUDENTS TO NEW GUARDIAN
    if (role === "guardian" && selectedStudentIds.length > 0) {
      const linkResult = await User.updateMany(
        {
          _id: { $in: selectedStudentIds },
          role: "student",
          accountStatus: "active",
          guardianId: null,
        },
        {
          $set: {
            guardianId: createdUser._id,
          },
        }
      );

      if (linkResult.matchedCount !== selectedStudentIds.length) {
        await User.updateMany(
          {
            _id: { $in: selectedStudentIds },
            guardianId: createdUser._id,
          },
          {
            $set: {
              guardianId: null,
            },
          }
        );

        await User.deleteOne({ _id: createdUser._id });
        createdUser = null;

        return res.status(409).json({
          success: false,
          message:
            "Student linking could not be completed. Please refresh and try again.",
        });
      }
    }

    // SEND TEMPORARY PASSWORD EMAIL
    try {
      await sendTemporaryPassword(
        normalizedEmail,
        normalizedName,
        temporaryPassword
      );

      createdUser.accountStatus = "active";
      await createdUser.save();

      return res.status(201).json({
        success: true,
        message: `${role} account created and email sent successfully`,
        user: {
          id: createdUser._id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role,
          guardianId: createdUser.guardianId,
          accountStatus: createdUser.accountStatus,
        },
        linkedStudentIds:
          role === "guardian" ? selectedStudentIds : [],
      });
    } catch (emailError) {
      console.error("Email Error:", emailError.message);

      return res.status(502).json({
        success: false,
        message:
          "Account saved as pending, but email delivery failed. You can resend the temporary password.",
        user: {
          id: createdUser._id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role,
          guardianId: createdUser.guardianId,
          accountStatus: createdUser.accountStatus,
        },
        linkedStudentIds:
          role === "guardian" ? selectedStudentIds : [],
      });
    }
  } catch (error) {
    console.error("Create User Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
};

// GET AVAILABLE STUDENTS FOR GUARDIAN LINKING
const getAvailableStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
      accountStatus: "active",
      guardianId: null,
    })
      .select("name email role accountStatus")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Get Available Students Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch available Students",
    });
  }
};

// RESEND TEMPORARY PASSWORD
const resendTemporaryPassword = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!["guardian", "student"].includes(user.role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type",
      });
    }

    // GENERATE NEW TEMPORARY PASSWORD
    const temporaryPassword = generateTemporaryPassword();

    user.password = await bcrypt.hash(temporaryPassword, 12);
    user.mustChangePassword = true;
    user.temporaryPasswordExpiresAt = getPasswordExpiry();
    user.accountStatus = "pending";

    await user.save();

    try {
      await sendTemporaryPassword(
        user.email,
        user.name,
        temporaryPassword
      );

      user.accountStatus = "active";
      await user.save();

      return res.status(200).json({
        success: true,
        message: "Temporary password email sent successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          guardianId: user.guardianId,
          accountStatus: user.accountStatus,
        },
      });
    } catch (emailError) {
      console.error("Resend Email Error:", emailError.message);

      return res.status(502).json({
        success: false,
        message:
          "Email delivery failed. Account remains pending. You can try again.",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          guardianId: user.guardianId,
          accountStatus: user.accountStatus,
        },
      });
    }
  } catch (error) {
    console.error("Resend Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to resend temporary password",
    });
  }
};

// VIEW ALL GUARDIAN AND STUDENT ACCOUNTS
const getUsers = async (req, res) => {
  try {
    const users = await User.find({
      role: { $in: ["guardian", "student"] },
    })
      .select("-password")
      .populate("guardianId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get Users Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

module.exports = {
  createUser,
  getAvailableStudents,
  resendTemporaryPassword,
  getUsers,
};
