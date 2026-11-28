
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      default: ""
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    dueDate: {
      type: Date,
      required: true
    },

    completed: {
      type: Boolean,
      default: false
    },

    completedDate: {
      type: Date,
      default: null
    },

    source: {
      type: String,
      enum: ["standalone"],
      default: "standalone"
    }
  },
  {
    timestamps: true
  }
);

const Tasks = mongoose.model("Tasks", taskSchema);

module.exports = Tasks;
