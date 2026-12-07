const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const { ROLES } = require('../models/User');
const { escapeRegex } = require('../utils/queryUtils');
const cloudinaryService = require('../services/cloudinaryService');

/**
 * @route  GET /api/users
 * @desc   List all users (administrators only — enforced by route middleware).
 */
const getUsers = asyncHandler(async (req, res) => {
  const { search, role } = req.query;
  const filter = {};

  if (role && Object.values(ROLES).includes(role)) filter.role = role;
  if (search && String(search).trim()) {
    const rx = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    filter.$or = [{ fullName: rx }, { email: rx }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: { users: users.map((u) => u.toSafeJSON()) } });
});

/**
 * @route  GET /api/users/:id
 * @desc   Get a user. Administrators may view anyone; members only themselves.
 */
const getUserById = asyncHandler(async (req, res) => {
  const isSelf = req.user._id.equals(req.params.id);
  if (req.user.role !== ROLES.ADMIN && !isSelf) {
    throw new ApiError(403, 'You can only view your own profile');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  res.json({ success: true, data: { user: user.toSafeJSON() } });
});

/**
 * @route  PUT /api/users/:id
 * @desc   Update a user. Administrators may edit name/email/active status of
 *         any user; members may only edit their own name and password.
 *         Role is never editable here (privilege-escalation guard).
 */
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isSelf = req.user._id.equals(id);
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isSelf && !isAdmin) {
    throw new ApiError(403, 'You can only update your own profile');
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'role')) {
    throw new ApiError(403, 'Role cannot be changed through this endpoint');
  }

  const user = await User.findById(id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  const allowed = isAdmin
    ? ['fullName', 'email', 'isActive']
    : ['fullName', 'currentPassword', 'newPassword'];

  const forbidden = Object.keys(req.body).filter((key) => !allowed.includes(key));
  if (forbidden.length) {
    throw new ApiError(403, `You are not allowed to update: ${forbidden.join(', ')}`);
  }

  if (req.body.fullName !== undefined) {
    user.fullName = String(req.body.fullName).trim();
  }

  if (isAdmin && req.body.email !== undefined) {
    const email = String(req.body.email).trim().toLowerCase();
    if (email !== user.email) {
      const taken = await User.findOne({ email, _id: { $ne: user._id } });
      if (taken) throw new ApiError(409, 'That email is already in use');
      user.email = email;
    }
  }

  if (isAdmin && req.body.isActive !== undefined) {
    user.isActive = Boolean(req.body.isActive);
  }

  if (req.body.newPassword) {
    if (!req.body.currentPassword) {
      throw new ApiError(400, 'Current password is required to set a new password');
    }
    const matches = await user.matchPassword(req.body.currentPassword);
    if (!matches) throw new ApiError(401, 'Current password is incorrect');
    user.password = req.body.newPassword;
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: user.toSafeJSON() },
  });
});

/**
 * @route  PATCH /api/users/:id/role
 * @desc   Change a user's role (administrators only). Guards against removing
 *         the last administrator or self-demotion.
 */
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!Object.values(ROLES).includes(role)) {
    throw new ApiError(400, `Role must be one of: ${Object.values(ROLES).join(', ')}`);
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (req.user._id.equals(user._id) && role !== ROLES.ADMIN) {
    throw new ApiError(400, 'You cannot remove your own administrator role');
  }

  if (user.role === ROLES.ADMIN && role !== ROLES.ADMIN) {
    const admins = await User.countDocuments({ role: ROLES.ADMIN, isActive: true });
    if (admins <= 1) {
      throw new ApiError(400, 'At least one administrator must remain in the workspace');
    }
  }

  user.role = role;
  await user.save();

  res.json({
    success: true,
    message: `Role updated to ${role}`,
    data: { user: user.toSafeJSON() },
  });
});

/**
 * @route  POST /api/users/:id/avatar
 * @desc   Upload (or replace) a user's profile image via Cloudinary.
 *         Members may only change their own avatar; administrators may change
 *         anyone's.
 */
const uploadAvatar = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isSelf = req.user._id.equals(id);
  const isAdmin = req.user.role === ROLES.ADMIN;
  if (!isSelf && !isAdmin) {
    throw new ApiError(403, 'You can only update your own avatar');
  }

  if (!req.file) throw new ApiError(400, 'No image file provided');

  const user = await User.findById(id).select('+avatarPublicId');
  if (!user) throw new ApiError(404, 'User not found');

  const result = await cloudinaryService.uploadAvatar(req.file.buffer, user._id);

  // Remove the previous asset when Cloudinary returned a different public id.
  if (user.avatarPublicId && user.avatarPublicId !== result.public_id) {
    await cloudinaryService.destroy(user.avatarPublicId).catch(() => {});
  }

  user.avatarUrl = result.secure_url;
  user.avatarPublicId = result.public_id;
  await user.save();

  res.json({
    success: true,
    message: 'Avatar updated successfully',
    data: { user: user.toSafeJSON() },
  });
});

/**
 * @route  DELETE /api/users/:id/avatar
 * @desc   Remove a user's profile image from Cloudinary and clear the field.
 */
const deleteAvatar = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isSelf = req.user._id.equals(id);
  const isAdmin = req.user.role === ROLES.ADMIN;
  if (!isSelf && !isAdmin) {
    throw new ApiError(403, 'You can only update your own avatar');
  }

  const user = await User.findById(id).select('+avatarPublicId');
  if (!user) throw new ApiError(404, 'User not found');

  if (user.avatarPublicId) {
    await cloudinaryService.destroy(user.avatarPublicId).catch(() => {});
    user.avatarPublicId = null;
  }
  user.avatarUrl = null;
  await user.save();

  res.json({
    success: true,
    message: 'Avatar removed successfully',
    data: { user: user.toSafeJSON() },
  });
});

module.exports = { getUsers, getUserById, updateUser, updateUserRole, uploadAvatar, deleteAvatar };
