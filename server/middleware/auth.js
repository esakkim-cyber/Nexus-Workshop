const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { COOKIE_NAME } = require('../utils/generateToken');

/**
 * Authentication middleware.
 * Accepts the JWT from the httpOnly cookie (preferred) or an Authorization
 * Bearer header (useful for API clients such as Postman).
 */
const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies ? req.cookies[COOKIE_NAME] : null;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Session expired, please log in again'
        : 'Not authorized, invalid token';
    throw new ApiError(401, message);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, 'Not authorized, user no longer exists');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated');
  }

  req.user = user;
  return next();
});

/**
 * Role-based authorization middleware. Must run after `protect`.
 * Responds 403 when an authenticated user lacks the required role.
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Not authorized'));
  }
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Forbidden: you do not have permission to perform this action'));
  }
  return next();
};

module.exports = { protect, authorize };
