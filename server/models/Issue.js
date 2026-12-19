const mongoose = require('mongoose');

const STATUS_VALUES = ['Open', 'In Progress', 'Resolved'];
const PRIORITY_VALUES = ['Low', 'Medium', 'High', 'Critical'];
const CATEGORY_VALUES = ['Bug', 'Feature', 'Security', 'Performance'];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be Open, In Progress, or Resolved',
      },
      default: 'Open',
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITY_VALUES,
        message: 'Priority must be Low, Medium, High, or Critical',
      },
      default: 'Medium',
    },
    category: {
      type: String,
      enum: {
        values: CATEGORY_VALUES,
        message: 'Category must be Bug, Feature, Security, or Performance',
      },
      default: 'Bug',
    },
    reporter: {
      type: String,
      required: [true, 'Reporter name is required'],
      trim: true,
      minlength: [2, 'Reporter name must be at least 2 characters'],
      maxlength: [60, 'Reporter name cannot exceed 60 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast filtering and chronological sorting
issueSchema.index({ status: 1, priority: 1, createdAt: -1 });
issueSchema.index({ category: 1 });

module.exports = mongoose.model('Issue', issueSchema);
