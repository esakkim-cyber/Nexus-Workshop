const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Notification = require('../models/Notification');
const { isValidObjectId } = require('../utils/queryUtils');
const {
  countUnread,
  serializeNotification,
  NOTIFICATION_POPULATE,
} = require('../services/notificationService');

const WORKSPACE = () => process.env.WORKSPACE_ID || 'default';

/**
 * @route  GET /api/notifications
 * @desc   List the signed-in user's notifications (newest first) with optional
 *         `unread=true` filtering and pagination. Includes the unread count so
 *         the badge and the list stay in sync in one request.
 */
const getNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const filter = { recipient: req.user._id, workspace: WORKSPACE() };
  if (req.query.unread === 'true') filter.read = false;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(NOTIFICATION_POPULATE),
    Notification.countDocuments(filter),
    countUnread(req.user._id),
  ]);

  res.json({
    success: true,
    data: {
      notifications: notifications.map(serializeNotification),
      unreadCount,
      pagination: {
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

/**
 * @route  GET /api/notifications/unread-count
 * @desc   Lightweight endpoint used for polling the unread badge.
 */
const getUnreadCount = asyncHandler(async (req, res) => {
  const unreadCount = await countUnread(req.user._id);
  res.json({ success: true, data: { unreadCount } });
});

/**
 * @route  PATCH /api/notifications/:id/read
 * @desc   Mark a single notification as read. Only its recipient may do so.
 */
const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new ApiError(400, 'Invalid notification id');

  const notification = await Notification.findById(id);
  if (!notification) throw new ApiError(404, 'Notification not found');
  if (!notification.recipient.equals(req.user._id)) {
    throw new ApiError(403, 'You cannot modify this notification');
  }

  if (!notification.read) {
    notification.read = true;
    await notification.save();
  }

  await notification.populate(NOTIFICATION_POPULATE);

  res.json({
    success: true,
    message: 'Notification marked as read',
    data: { notification: serializeNotification(notification) },
  });
});

/**
 * @route  PATCH /api/notifications/read-all
 * @desc   Mark every unread notification for the caller as read.
 */
const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user._id, read: false, workspace: WORKSPACE() },
    { $set: { read: true } }
  );

  res.json({
    success: true,
    message: 'All notifications marked as read',
    data: { updated: result.modifiedCount || 0 },
  });
});

/**
 * @route  DELETE /api/notifications/:id
 * @desc   Delete a single notification owned by the caller.
 */
const deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new ApiError(400, 'Invalid notification id');

  const notification = await Notification.findById(id);
  if (!notification) throw new ApiError(404, 'Notification not found');
  if (!notification.recipient.equals(req.user._id)) {
    throw new ApiError(403, 'You cannot delete this notification');
  }

  await notification.deleteOne();
  res.json({ success: true, message: 'Notification removed', data: { id } });
});

/**
 * @route  DELETE /api/notifications
 * @desc   Remove every notification for the caller.
 */
const clearNotifications = asyncHandler(async (req, res) => {
  const result = await Notification.deleteMany({
    recipient: req.user._id,
    workspace: WORKSPACE(),
  });

  res.json({
    success: true,
    message: 'All notifications cleared',
    data: { deleted: result.deletedCount || 0 },
  });
});

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
};
