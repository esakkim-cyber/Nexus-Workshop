const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'token';
const COOKIE_DAYS = 7;

/** Signs a JWT that identifies the given user id. */
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || `${COOKIE_DAYS}d`,
  });

/**
 * httpOnly cookie options. `secure` + `sameSite=none` are required for
 * cross-site production deployments; `lax` keeps same-origin dev simple.
 */
const cookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: COOKIE_DAYS * 24 * 60 * 60 * 1000,
    path: '/',
  };
};

/** Clears the auth cookie (options must match those used when setting it). */
const clearCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
};

module.exports = { generateToken, cookieOptions, clearCookieOptions, COOKIE_NAME };
