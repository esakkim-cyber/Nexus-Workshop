/** Computes overdue state without relying on Mongoose virtuals. */
const computeIsOverdue = (task) =>
  Boolean(task.dueDate && task.status !== 'Completed' && new Date(task.dueDate).getTime() < Date.now());

/**
 * Whitelists the attachment fields safe to expose. The Cloudinary `publicId`
 * is deliberately omitted — clients reference attachments by their document
 * `_id`, and deletion resolves the public id server-side.
 */
const serializeAttachments = (attachments = []) =>
  attachments.map((a) => ({
    _id: a._id,
    url: a.url,
    name: a.name || '',
    format: a.format || '',
    resourceType: a.resourceType || 'image',
    bytes: a.bytes || 0,
    createdAt: a.createdAt,
  }));

/**
 * Normalizes a Task document (or lean/aggregated object) into the shape the
 * frontend expects, including the `isOverdue` flag.
 */
const serializeTask = (task) => {
  const o = typeof task.toObject === 'function' ? task.toObject() : task;
  return {
    _id: o._id,
    title: o.title,
    description: o.description || '',
    status: o.status,
    priority: o.priority,
    assignedTo: o.assignedTo || null,
    createdBy: o.createdBy || null,
    startDate: o.startDate || null,
    dueDate: o.dueDate || null,
    completedAt: o.completedAt || null,
    attachments: serializeAttachments(o.attachments),
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    isOverdue: computeIsOverdue(o),
  };
};

module.exports = { serializeTask, computeIsOverdue, serializeAttachments };
