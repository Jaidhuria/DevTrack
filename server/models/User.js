const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: function () {
        return this.provider === "local";
      },
    },

    provider: {
      type: String,
      enum: ["local", "github"],
      default: "local",
    },

    githubId: {
      type: String,
      unique: true,
      sparse: true,
    },

    avatar: {
      type: String,
      default: null,
    },

    headline: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    college: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },

    targetGoal: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },

    socialLinks: {
      github: { type: String, trim: true, default: "" },
      linkedin: { type: String, trim: true, default: "" },
      twitter: { type: String, trim: true, default: "" },
      portfolio: { type: String, trim: true, default: "" },
    },

    cachedDashboard: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },

    codingProfiles: {
      type: [
        {
          platform: {
            type: String,
            enum: ["codeforces", "leetcode", "atcoder", "codechef", "hackerrank", "geeksforgeeks", "github", "codingninjas", "interviewbit", "kaggle", "takeuforward", "tuf"],
            required: true,
          },
          handle: {
            type: String,
            trim: true,
            maxlength: 100,
            required: true,
          },
          url: String,
          enabled: {
            type: Boolean,
            default: true,
          },
        },
      ],
      default: [],
    },

    applications: {
      type: [
        {
          company: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
          },
          role: {
            type: String,
            required: true,
            trim: true,
            maxlength: 160,
          },
          status: {
            type: String,
            enum: ["applied", "screening", "interview", "offer", "rejected", "withdrawn"],
            default: "applied",
          },
          appliedAt: {
            type: Date,
            default: Date.now,
          },
          jobUrl: {
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
          },
          location: {
            type: String,
            trim: true,
            maxlength: 120,
            default: "",
          },
          resumeName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 160,
          },
          resumeUrl: {
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
          },
          notes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: "",
          },
        },
      ],
      default: [],
    },

    loginOtpHash: String,
    loginOtpExpiresAt: Date,
    loginOtpAttempts: {
      type: Number,
      default: 0,
    },

    passwordResetTokenHash: String,
    passwordResetExpiresAt: Date,
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;