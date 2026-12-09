const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Task = require('../models/Task');
const { TASK_STATUS, TASK_PRIORITY } = require('../models/Task');
const User = require('../models/User');
const { ROLES } = require('../models/User');
const { escapeRegex, isValidObjectId, scopeFilter } = require('../utils/queryUtils');
const { serializeTask, serializeAttachments } = require('../utils/taskSerializer');
const { notify } = require('../services/notificationService');
const { NOTIFICATION_TYPES } = require('../models/Notification');
const cloudinaryService = require('../services/cloudinaryService');

const WORKSPACE = () => process.env.WORKSPACE_ID || 'default';

const USER_PROJECTION = 'fullName email role avatarUrl';
const ADMIN_EDITABLE_FIELDS = ['title', 'description', 'status', 'priority', 'assignedTo', 'startDate', 'dueDate'];
const MEMBER_EDITABLE_FIELDS = ['status', 'description'];

/** Builds the Mongo match object from query filters, scoped to the caller. */
const buildMatch = (req) => {
  const match = scopeFilter(req.user);
  const { search, status, priority, assignedTo, overdue, dueFrom, dueTo } = req.query;

  if (search && String(search).trim()) {
    // Regex search gives partial/typo-tolerant matching on the title.
    match.title = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
  }
  if (status && TASK_STATUS.includes(status)) match.status = status;
  if (priority && TASK_PRIORITY.includes(priority)) match.priority = priority;
  if (assignedTo && isValidObjectId(assignedTo)) {
    match.assignedTo = new mongoose.Types.ObjectId(assignedTo);
  }
  if (overdue === 'true') {
    match.dueDate = { ...(match.dueDate || {}), $lt: new Date() };
    if (!match.status) match.status = { $ne: 'Completed' };
  }
  if (dueFrom || dueTo) {
    const range = {};
    if (dueFrom) range.$gte = new Date(dueFrom);
    if (dueTo) range.$lte = new Date(dueTo);
    match.dueDate = { ...(match.dueDate || {}), ...range };
  }
  return match;
};

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  priority: { priorityRank: -1, createdAt: -1 },
  dueDate: { dueDate: 1, createdAt: -1 },
  title: { title: 1 },
};

/**
 * @route  GET /api/tasks
 * @desc   List tasks the caller may access, with search, filters, sorting and
 *         pagination.
 */
const getTasks = asyncHandler(async (req, res) => {
  const match = buildMatch(req);
  const sortStage = SORT_MAP[req.query.sort] || SORT_MAP.newest;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const pipeline = [
    { $match: match },
    {
      $addFields: {
        priorityRank: {
          $switch: {
            branches: TASK_PRIORITY.map((p, i) => ({
              case: { $eq: ['$priority', p] },
              then: i + 1,
            })),
            default: 0,
          },
        },
      },
    },
    { $sort: sortStage },
    { $skip: (page - 1) * limit },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: 'assignedTo',
        foreignField: '_id',
        as: 'assignedToDoc',
      },
    },
    { $unwind: { path: '$assignedToDoc', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'users',
        localField: 'createdBy',
        foreignField: '_id',
        as: 'createdByDoc',
      },
    },
    { $unwind: { path: '$createdByDoc', preserveNullAndEmptyArrays: true } },
    {
      $addFields: {
        assignedTo: {
          $cond: [
            { $ifNull: ['$assignedToDoc._id', false] },
            {
              _id: '$assignedToDoc._id',
              fullName: '$assignedToDoc.fullName',
              email: '$assignedToDoc.email',
              role: '$assignedToDoc.role',
              avatarUrl: '$assignedToDoc.avatarUrl',
            },
            null,
          ],
        },
        createdBy: {
          $cond: [
            { $ifNull: ['$createdByDoc._id', false] },
            {
              _id: '$createdByDoc._id',
              fullName: '$createdByDoc.fullName',
              email: '$createdByDoc.email',
              role: '$createdByDoc.role',
              avatarUrl: '$createdByDoc.avatarUrl',
            },
            null,
          ],
        },
      },
    },
    { $project: { assignedToDoc: 0, createdByDoc: 0, workspace: 0, priorityRank: 0, __v: 0 } },
  ];

  const [tasks, total] = await Promise.all([
    Task.aggregate(pipeline),
    Task.countDocuments(match),
  ]);

  res.json({
    success: true,
    data: {
      tasks: tasks.map(serializeTask),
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
 * @route  GET /api/tasks/:id
 * @desc   Get a single task. Administrators may read any task; members may
 *         only read tasks assigned to them or that they created.
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', USER_PROJECTION)
    .populate('createdBy', USER_PROJECTION);

  if (!task) throw new ApiError(404, 'Task not found');

  const isAdmin = req.user.role === ROLES.ADMIN;
  const isAssignee = task.assignedTo && task.assignedTo.equals(req.user._id);
  const isCreator = task.createdBy && task.createdBy.equals(req.user._id);
  if (!isAdmin && !isAssignee && !isCreator) {
    throw new ApiError(403, 'You do not have permission to view this task');
  }

  res.json({ success: true, data: { task: serializeTask(task) } });
});

/**
 * @route  POST /api/tasks
 * @desc   Create a task (administrators only — enforced by route middleware).
 */
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, assignedTo, startDate, dueDate } = req.body;

  let assigneeId = null;
  if (assignedTo) {
    const assignee = await User.findById(assignedTo);
    if (!assignee) throw new ApiError(400, 'Assigned user does not exist');
    assigneeId = assignee._id;
  }

  const task = await Task.create({
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    status: status || 'To Do',
    priority: priority || 'Medium',
    assignedTo: assigneeId,
    createdBy: req.user._id,
    startDate: startDate || null,
    dueDate: dueDate || null,
    completedAt: status === 'Completed' ? new Date() : null,
    workspace: WORKSPACE(),
  });

  await task.populate([
    { path: 'assignedTo', select: USER_PROJECTION },
    { path: 'createdBy', select: USER_PROJECTION },
  ]);

  // Notify the assignee that a task was handed to them (never self-notify).
  if (assigneeId) {
    await notify({
      recipient: assigneeId,
      actor: req.user._id,
      type: NOTIFICATION_TYPES.TASK_ASSIGNED,
      title: 'New task assigned to you',
      message: `${req.user.fullName} assigned you "${task.title}".`,
      task: task._id,
    });
  }

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task: serializeTask(task) },
  });
});

/**
 * @route  PUT /api/tasks/:id
 * @desc   Update a task.
 *         - Administrators may edit every field.
 *         - The assignee or creator may edit status and description.
 *         - Any other authenticated workspace member may change the status
 *           (To Do / In Progress / Completed) so the team can keep tasks in sync.
 */
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');

  // Snapshot the values that drive notifications before mutating the document.
  const previousAssignee = task.assignedTo ? String(task.assignedTo) : null;
  const previousStatus = task.status;

  const isAdmin = req.user.role === ROLES.ADMIN;
  const isAssignee = task.assignedTo && task.assignedTo.equals(req.user._id);
  const isCreator = task.createdBy && task.createdBy.equals(req.user._id);

  let allowed;
  if (isAdmin) {
    allowed = ADMIN_EDITABLE_FIELDS;
  } else if (isAssignee || isCreator) {
    allowed = MEMBER_EDITABLE_FIELDS; // status + description
  } else {
    allowed = ['status']; // any workspace member may advance the workflow
  }

  const forbidden = Object.keys(req.body).filter((key) => !allowed.includes(key));
  if (forbidden.length) {
    throw new ApiError(403, `You are not allowed to modify: ${forbidden.join(', ')}`);
  }

  if (req.body.title !== undefined) task.title = String(req.body.title).trim();
  if (req.body.description !== undefined) task.description = String(req.body.description).trim();

  if (req.body.priority !== undefined) task.priority = req.body.priority;
  if (req.body.startDate !== undefined) task.startDate = req.body.startDate || null;
  if (req.body.dueDate !== undefined) task.dueDate = req.body.dueDate || null;

  if (req.body.assignedTo !== undefined) {
    if (req.body.assignedTo) {
      const assignee = await User.findById(req.body.assignedTo);
      if (!assignee) throw new ApiError(400, 'Assigned user does not exist');
      task.assignedTo = assignee._id;
    } else {
      task.assignedTo = null;
    }
  }

  if (req.body.status !== undefined && req.body.status !== task.status) {
    task.completedAt = req.body.status === 'Completed' ? new Date() : null;
    task.status = req.body.status;
  }

  await task.save();
  await task.populate([
    { path: 'assignedTo', select: USER_PROJECTION },
    { path: 'createdBy', select: USER_PROJECTION },
  ]);

  const actorId = req.user._id;
  const actorName = req.user.fullName || 'A teammate';
  const creatorId = task.createdBy ? String(task.createdBy._id) : null;
  const assigneeId = task.assignedTo ? String(task.assignedTo._id) : null;

  // 1) Assignment change → notify the new assignee (create vs reassign).
  if (assigneeId && assigneeId !== previousAssignee) {
    await notify({
      recipient: assigneeId,
      actor: actorId,
      type: previousAssignee ? NOTIFICATION_TYPES.TASK_REASSIGNED : NOTIFICATION_TYPES.TASK_ASSIGNED,
      title: previousAssignee ? 'Task reassigned to you' : 'New task assigned to you',
      message: `${actorName} assigned you "${task.title}".`,
      task: task._id,
    });
  }

  // 2) Status change → keep the task creator (administrator) informed.
  if (task.status !== previousStatus) {
    if (task.status === 'Completed') {
      await notify({
        recipient: creatorId,
        actor: actorId,
        type: NOTIFICATION_TYPES.TASK_COMPLETED,
        title: 'Task completed',
        message: `${actorName} completed "${task.title}".`,
        task: task._id,
      });
    } else {
      await notify({
        recipient: creatorId,
        actor: actorId,
        type: NOTIFICATION_TYPES.TASK_STATUS,
        title: 'Task status updated',
        message: `"${task.title}" moved to ${task.status} by ${actorName}.`,
        task: task._id,
      });
    }
  }

  res.json({
    success: true,
    message: 'Task updated successfully',
    data: { task: serializeTask(task) },
  });
});

/**
 * @route  DELETE /api/tasks/:id
 * @desc   Delete a task (administrators only — enforced by route middleware).
 */
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');

  await task.deleteOne();

  res.json({
    success: true,
    message: 'Task deleted successfully',
    data: { id: req.params.id },
  });
});

/**
 * @route  POST /api/tasks/:id/attachments
 * @desc   Upload a file attachment to a task via Cloudinary. Administrators,
 *         the assignee and the creator may attach files.
 */
const uploadAttachment = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file provided');

  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');

  const isAdmin = req.user.role === ROLES.ADMIN;
  const isAssignee = task.assignedTo && task.assignedTo.equals(req.user._id);
  const isCreator = task.createdBy && task.createdBy.equals(req.user._id);
  if (!isAdmin && !isAssignee && !isCreator) {
    throw new ApiError(403, 'You do not have permission to modify this task');
  }

  const result = await cloudinaryService.uploadAttachment(
    req.file.buffer,
    task._id,
    req.file.originalname
  );

  task.attachments.push({
    url: result.secure_url,
    publicId: result.public_id,
    name: req.file.originalname || '',
    format: result.format || '',
    resourceType: result.resource_type || 'image',
    bytes: result.bytes || 0,
    uploadedBy: req.user._id,
    createdAt: new Date(),
  });

  await task.save();

  res.status(201).json({
    success: true,
    message: 'Attachment uploaded successfully',
    data: { attachments: serializeAttachments(task.attachments) },
  });
});

/**
 * @route  DELETE /api/tasks/:id/attachments/:attachmentId
 * @desc   Remove an attachment from Cloudinary and detach it from the task.
 */
const deleteAttachment = asyncHandler(async (req, res) => {
  const { id, attachmentId } = req.params;

  const task = await Task.findById(id);
  if (!task) throw new ApiError(404, 'Task not found');

  const isAdmin = req.user.role === ROLES.ADMIN;
  const isAssignee = task.assignedTo && task.assignedTo.equals(req.user._id);
  const isCreator = task.createdBy && task.createdBy.equals(req.user._id);
  if (!isAdmin && !isAssignee && !isCreator) {
    throw new ApiError(403, 'You do not have permission to modify this task');
  }

  const attachment = task.attachments.id(attachmentId);
  if (!attachment) throw new ApiError(404, 'Attachment not found');

  await cloudinaryService.destroy(attachment.publicId, attachment.resourceType).catch(() => {});
  attachment.deleteOne();
  await task.save();

  res.json({
    success: true,
    message: 'Attachment removed successfully',
    data: { attachments: serializeAttachments(task.attachments) },
  });
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
};
