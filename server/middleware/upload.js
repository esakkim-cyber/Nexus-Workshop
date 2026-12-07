const multer = require('multer');
const ApiError = require('../utils/ApiError');

/**
 * In-memory multipart upload middleware.
 *
 * Files are held in a buffer (never written to disk) and streamed straight to
 * Cloudinary, which keeps the server stateless and avoids orphan temp files.
 * Both MIME type and size are validated before anything reaches the network.
 */

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

const IMAGE_MIME = /^image\/(png|jpe?g|gif|webp|avif)$/i;
const ATTACHMENT_MIME =
  /^(image\/(png|jpe?g|gif|webp|avif)|application\/(pdf|zip|x-zip-compressed|json|msword|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation))|text\/(plain|csv|markdown))$/i;

const storage = multer.memoryStorage();

const makeUploader = ({ fileSize, allowed, label }) =>
  multer({
    storage,
    limits: { fileSize, files: 1, fields: 10 },
    fileFilter: (req, file, cb) => {
      if (!allowed.test(file.mimetype)) {
        return cb(new ApiError(400, `Unsupported ${label} type: ${file.mimetype}`));
      }
      return cb(null, true);
    },
  });

const imageUploader = makeUploader({ fileSize: MAX_IMAGE_BYTES, allowed: IMAGE_MIME, label: 'image' });
const attachmentUploader = makeUploader({
  fileSize: MAX_ATTACHMENT_BYTES,
  allowed: ATTACHMENT_MIME,
  label: 'attachment',
});

/** Accepts a single image under the `file` field (avatars). */
const uploadImage = imageUploader.single('file');

/** Accepts a single attachment under the `file` field (task attachments). */
const uploadDocument = attachmentUploader.single('file');

module.exports = { uploadImage, uploadDocument, MAX_IMAGE_BYTES, MAX_ATTACHMENT_BYTES };
