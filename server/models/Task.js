const mongoose = require('mongoose');

const TASK_STATUS = ['To Do', 'In Progress', 'Completed'];
const TASK_PRIORITY = ['Low', 'Medium', 'High', 'Critical'];

// Numeric weight used for "sort by priority" ordering.
const PRIORITY_RANK = { Low: 1, Medium: 2, High: 3, Critical: 4 };

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [4000, 'Description cannot exceed 4000 characters'],
    },
    status: {
      type: String,
      enum: { values: TASK_STATUS, message: 'Invalid task status' },
      default: 'To Do',
      index: true,
    },
    priority: {
      type: String,
      enum: { values: TASK_PRIORITY, message: 'Invalid task priority' },
      default: 'Medium',
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startDate: { type: Date, default: null },
    dueDate: { type: Date, default: null, index: true },
    // Set automatically when a task transitions to Completed (used for trends).
    completedAt: { type: Date, default: null, index: true },
    // Cloudinary-hosted attachments. Only the public metadata is stored; the
    // Cloudinary public id is retained so assets can be deleted with the task.
    attachments: {
      type: [
        new mongoose.Schema(
          {
            url: { type: String, required: true },
            publicId: { type: String, required: true },
            name: { type: String, default: '' },
            format: { type: String, default: '' },
            resourceType: { type: String, default: 'image' },
            bytes: { type: Number, default: 0 },
            uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
            createdAt: { type: Date, default: Date.now },
          },
          { _id: true }
        ),
      ],
      default: [],
    },
    // Reserved for future multi-workspace support; single workspace for now.
    workspace: { type: String, default: 'default', index: true },
  },
  { timestamps: true }
);

taskSchema.index({ title: 'text', description: 'text' });

/** A task is overdue when its due date has passed and it is not completed. */
taskSchema.virtual('isOverdue').get(function isOverdue() {
  return Boolean(
    this.dueDate &&
      this.status !== 'Completed' &&
      new Date(this.dueDate).getTime() < Date.now()
  );
});

taskSchema.set('toJSON', { virtuals: true });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
module.exports.TASK_STATUS = TASK_STATUS;
module.exports.TASK_PRIORITY = TASK_PRIORITY;
module.exports.PRIORITY_RANK = PRIORITY_RANK;
