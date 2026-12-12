const mongoose = require('mongoose');

const TASK_STATUSES = ['Pending', 'Completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters long'],
      maxlength: [120, 'Task title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Task description cannot exceed 1000 characters'],
      default: '',
    },
    assignedTo: {
      type: String,
      required: [true, 'Assigned roommate is required'],
      trim: true,
      minlength: [1, 'Assigned roommate cannot be empty'],
      maxlength: [80, 'Assigned roommate name cannot exceed 80 characters'],
    },
    dueDate: {
      type: Date,
      validate: {
        validator: (value) => value == null || !Number.isNaN(value.getTime()),
        message: 'Due date must be a valid date',
      },
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Status must be either Pending or Completed',
      },
      default: 'Pending',
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    versionKey: false,
  }
);

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
