const { v2: cloudinary } = require('cloudinary');

/**
 * Cloudinary configuration.
 *
 * Credentials are read exclusively from environment variables and are BLANK
 * placeholders by default (`CLOUDINARY_*` in `.env`). Never hardcode secrets
 * here — when the variables are unset the integration degrades gracefully:
 * `isConfigured()` returns false and media endpoints respond with a clean 503
 * instead of crashing the server.
 */
const credentials = () => ({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** True only when all three Cloudinary credentials are present. */
const isConfigured = () => {
  const { cloud_name, api_key, api_secret } = credentials();
  return Boolean(cloud_name && api_key && api_secret);
};

// Apply configuration once at startup when credentials are available.
if (isConfigured()) {
  cloudinary.config({ ...credentials(), secure: true });
}

module.exports = { cloudinary, isConfigured };
