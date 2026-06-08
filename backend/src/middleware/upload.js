const multer = require('multer');
const ApiError = require('../utils/ApiError');
const { uploadToCloudinary, deleteFromCloudinary } = require('../services/upload.service');

/**
 * Maximum file size: 5 MB. Cloudinary's free tier accepts up to ~10MB
 * for images, but 5MB is plenty for a product photo and keeps requests fast.
 */
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Raw multer instance using memoryStorage().
 * - Keeps the file in `req.file.buffer` so we can stream it to Cloudinary
 *   without writing anything to disk.
 * - File filter rejects anything that isn't an image.
 */
const multerParse = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, `Unsupported image type: ${file.mimetype}. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`));
    }
    cb(null, true);
  },
});

/**
 * Middleware that runs AFTER multerParse.
 *  - If `req.file` exists: upload the buffer to Cloudinary, then
 *    normalise `req.body.image` to `{ url, publicId }` so the validator
 *    sees the same shape regardless of input method.
 *  - If no file: do nothing — `req.body.image` can be a string URL
 *    (handled by validate.js) or absent (validation will 400 on create).
 */
const processProductImage = async (req, _res, next) => {
  try {
    if (!req.file) return next();

    const { url, publicId } = await uploadToCloudinary(req.file.buffer);
    req.body.image = { url, publicId };
    return next();
  } catch (err) {
    return next(err);
  }
};

/**
 * Convenience chain: `uploadProductImage.single()` is what routes use.
 * Equivalent to: `multerParse.single('image')` followed by `processProductImage`.
 */
const uploadProductImage = [
  multerParse.single('image'),
  processProductImage,
];

module.exports = {
  upload: multerParse,        // raw multer (kept for flexibility)
  processProductImage,        // post-multer Cloudinary step
  uploadProductImage,         // ready-to-use chain for routes
  deleteFromCloudinary,       // re-exported for convenience
};
