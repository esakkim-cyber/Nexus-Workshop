/**
 * Operational error with an HTTP status code.
 * Errors thrown with this class are surfaced to clients with their message;
 * unexpected errors are normalized to a generic 500 by the error handler.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
