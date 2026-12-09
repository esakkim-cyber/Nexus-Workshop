const mongoose = require('mongoose');

/**
 * Notification types surfaced to users.
 * - `task_assigned`    the recipient was given a task by an administrator
 * - `task_reassigned`  an existing task was handed to the recipient
 * - `task_completed`   a task the recipient created/assigned was completed
 * - `task_status`      a task's status changed (kept concise, informational)
 */
const NOTIFICATION_TYPES = {
  TASK_ASSIGNED: 'task_assigned',
  TASK_REASSIGNED: 'task_reassigned',
  TASK_COMPLETED: 'task_completed',
  TASK_STATUS: 'task_status',
};

const notificationSchema = new mongoose.Schema(
  {
    // Who receives the notification.
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Who triggered the notification (e.g. the admin that assigned the task).
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPES),
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [160, 'Notification title cannot exceed 160 characters'],
    },
    message: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Notification message cannot exceed 400 characters'],
    },
    // The related task (nullable so system notifications can exist without one).
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
      index: true,
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Reserved for future multi-workspace support; single workspace for now.
    workspace: { type: String, default: 'default', index: true },
  },
  { timestamps: true }
);

// Fast lookup for "unread notifications for a user, newest first".
notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES;
