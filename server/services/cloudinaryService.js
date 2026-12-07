const { cloudinary, isConfigured } = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

/** Folder namespace so all workspace media is grouped in the Cloudinary console. */
const ROOT_FOLDER = 'nexus-workspace';

const ensureConfigured = () => {
  if (!isConfigured()) {
    throw new ApiError(
      503,
      'Media storage is not configured. Set the CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET environment variables.'
    );
  }
};

/**
 * Uploads an in-memory file buffer to Cloudinary via the streaming uploader.
 * Keeps the request/response lifecycle fully async and avoids temp files.
 */
const uploadBuffer = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    try {
      ensureConfigured();
    } catch (error) {
      return reject(error);
    }
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(new ApiError(502, `Cloudinary upload failed: ${error.message}`));
      return resolve(result);
    });
    stream.end(buffer);
  });

/** Uploads an avatar image. Fixed public id enables clean overwrite semantics. */
const uploadAvatar = (buffer, userId) =>
  uploadBuffer(buffer, {
    folder: `${ROOT_FOLDER}/avatars`,
    public_id: `user_${userId}`,
    resource_type: 'image',
    overwrite: true,
    invalidate: true,
  });

/** Uploads a task attachment (image or document). */
const uploadAttachment = (buffer, taskId, originalName) => {
  const safeName = String(originalName || 'attachment')
    .replace(/\.[^./\\]+$/, '')
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .slice(0, 60);
  return uploadBuffer(buffer, {
    folder: `${ROOT_FOLDER}/attachments`,
    public_id: `task_${taskId}_${Date.now()}_${safeName}`,
    resource_type: 'auto',
  });
};

/** Permanently removes an asset. Resolves silently when the id is missing. */
const destroy = async (publicId, resourceType = 'image') => {
  ensureConfigured();
  if (!publicId) return { result: 'not found' };
  try {
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  } catch (error) {
    throw new ApiError(502, `Cloudinary delete failed: ${error.message}`);
  }
};

/**
 * Builds a delivery URL with on-the-fly transformations, so responsive /
 * optimized variants can be requested without pre-generating assets.
 */
const buildTransformedUrl = (publicId, transformations = {}) => {
  ensureConfigured();
  if (!publicId) return null;
  return cloudinary.url(publicId, { secure: true, fetch_format: 'auto', quality: 'auto', ...transformations });
};

module.exports = {
  isConfigured,
  uploadAvatar,
  uploadAttachment,
  destroy,
  buildTransformedUrl,
};
