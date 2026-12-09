const Notification = require('../models/Notification');

const WORKSPACE = () => process.env.WORKSPACE_ID || 'default';

const USER_PROJECTION = 'fullName email role avatarUrl';
const TASK_PROJECTION = 'title status priority dueDate';

/**
 * Serializes a Notification document (or lean object) into the shape the
 * frontend consumes. The populated actor/task (when present) are trimmed to
 * the fields the UI needs so no internal data leaks.
 */
const serializeNotification = (notification) => {
  const n = typeof notification.toObject === 'function' ? notification.toObject() : notification;

  const pickUser = (user) =>
    user && user._id
      ? {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl || null,
        }
      : null;

  const pickTask = (task) =>
    task && task._id
      ? {
          _id: task._id,
          title: task.title,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate || null,
        }
      : null;

  return {
    _id: n._id,
    type: n.type,
    title: n.title,
    message: n.message || '',
    read: Boolean(n.read),
    actor: pickUser(n.actor),
    task: pickTask(n.task),
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
  };
};

/**
 * Creates a notification for a recipient. Silently ignores self-notifications
 * (a user is never notified about their own action) and missing recipients so
 * callers can invoke it inline without extra guards.
 */
const notify = async ({ recipient, actor, type, title, message = '', task = null }) => {
  if (!recipient) return null;
  // Never notify a user about something they did themselves.
  if (actor && String(actor) === String(recipient)) return null;

  const notification = await Notification.create({
    recipient,
    actor: actor || null,
    type,
    title,
    message,
    task: task || null,
    workspace: WORKSPACE(),
  });

  return notification;
};

/** Number of unread notifications for a user (badge count). */
const countUnread = (userId) =>
  Notification.countDocuments({ recipient: userId, read: false, workspace: WORKSPACE() });

module.exports = {
  notify,
  countUnread,
  serializeNotification,
  NOTIFICATION_POPULATE: [
    { path: 'actor', select: USER_PROJECTION },
    { path: 'task', select: TASK_PROJECTION },
  ],
};
