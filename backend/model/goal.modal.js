const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true
  },

  taskName: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    default: ""
  },

  dueDate: {
    type: String,
    default: ""
  },

  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium"
  },

  isSaved: {
    type: Boolean,
    default: false
  },

  completed: {
    type: Boolean,
    default: false
  },

  todoToday: {
    type: Boolean,
    default: false
  },

  completedDate: {
    type: String,
    default: ""
  },

  closedDate: {
    type: String,
    default: ""
  },

  status: {
    type: String,
    default: ""
  },

  source: {
    type: String,
    enum: ["ai", "manual"],
    default: "manual"
  }

}, { _id: false });

const goalSchema = new mongoose.Schema({

  goalName: {
    type: String,
    required: true,
    trim: true
  },

  category: {
    type: String,
    required: true
  },

  taskArray: {
    type: [taskSchema],
    default: []
  },

  userid: {
    type: String,
    ref:"User",
    required: true
  }

}, { timestamps: true });

const Goals = mongoose.model("Goals", goalSchema);

module.exports = Goals;