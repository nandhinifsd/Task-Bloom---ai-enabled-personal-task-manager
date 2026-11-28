
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstname: {
      type: String,
      required: true,
      trim: true,
    },

    lastname: {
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
    },

    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    securityQuestion: {
      type: String,
      required: true,
      trim: true,
    },

    securityAnswer: {
      type: String,
      required: true,
      select: false,
    },
    dailyCompletionCount: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({})
    },

    streakStartDate: {
        type: Date,
        default: null
}
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
