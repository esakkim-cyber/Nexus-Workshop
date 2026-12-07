const ApiError = require('../utils/ApiError');

const allowedOrigins = () =>
  (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * CSRF protection for cookie-based authentication.
 * Browsers always attach an Origin header to cross-site state-changing
 * requests, so mutating requests whose Origin/Referer is not in the trusted
 * list are rejected. Requests without an Origin (curl, Postman, same-origin
 * navigations) are allowed through.
 */
const csrfProtection = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const source = req.get('origin') || req.get('referer');
  if (!source) return next();

  let origin;
  try {
    origin = new URL(source).origin;
  } catch (err) {
    return next(new ApiError(403, 'Request blocked by CSRF protection'));
  }

  if (allowedOrigins().includes(origin)) return next();
  return next(new ApiError(403, 'Request blocked by CSRF protection'));
};

module.exports = { csrfProtection, allowedOrigins };
