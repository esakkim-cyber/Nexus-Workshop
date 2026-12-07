const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const { ROLES } = require('../models/User');
const { generateToken, cookieOptions, clearCookieOptions, COOKIE_NAME } = require('../utils/generateToken');

/**
 * @route  POST /api/auth/register
 * @desc   Register a new account. The role is always forced to Member so a
 *         caller can never self-register as an administrator.
 */
const register = asyncHandler(async (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const { password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with that email already exists');
  }

  const user = await User.create({
    fullName,
    email,
    password,
    role: ROLES.MEMBER, // deliberately ignores any client-supplied role
  });

  const token = generateToken(user._id);
  res.cookie(COOKIE_NAME, token, cookieOptions());

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user: user.toSafeJSON() },
  });
});

/**
 * @route  POST /api/auth/login
 * @desc   Authenticate a user and issue a JWT in an httpOnly cookie.
 */
const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  // Generic message prevents account enumeration.
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated');
  }

  const token = generateToken(user._id);
  res.cookie(COOKIE_NAME, token, cookieOptions());

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: { user: user.toSafeJSON() },
  });
});

/**
 * @route  POST /api/auth/logout
 * @desc   Clear the authentication cookie.
 */
const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, clearCookieOptions());
  res.json({ success: true, message: 'Logged out successfully' });
});

/**
 * @route  GET /api/auth/me
 * @desc   Return the currently authenticated user.
 */
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeJSON() } });
});

module.exports = { register, login, logout, getMe };
