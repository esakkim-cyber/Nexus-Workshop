const mongoose = require('mongoose');
const { ROLES } = require('../models/User');

const WORKSPACE = () => process.env.WORKSPACE_ID || 'default';

/** Escapes user input before it is embedded in a RegExp (ReDoS/injection safe). */
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

/**
 * Builds the Mongo match scope for tasks.
 * - Administrators see every task in the workspace.
 * - Members see only the tasks assigned to them or that they created.
 */
const scopeFilter = (user) => {
  const scope = { workspace: WORKSPACE() };
  if (!user) return scope;
  if (user.role === ROLES.ADMIN) return scope;
  const userId = new mongoose.Types.ObjectId(user._id);
  return {
    ...scope,
    $or: [{ assignedTo: userId }, { createdBy: userId }],
  };
};

module.exports = { escapeRegex, isValidObjectId, scopeFilter };
