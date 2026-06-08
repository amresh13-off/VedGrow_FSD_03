const streamifier = require('streamifier');
const { cloudinary } = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

const FOLDER = 'ecommerce-catalog/products';

/**
 * Upload an in-memory buffer to Cloudinary via a stream.
 * Returns `{ url, publicId }` ready to be stored in MongoDB.
 *
 * - resource_type: 'image' (default)
 * - folder: keeps uploads organised in the Cloudinary dashboard
 * - transformation: auto-format + auto-quality + width capped at 1200px
 *   (saves bandwidth without visible quality loss)
 */
const uploadToCloudinary = (buffer, { folder = FOLDER } = {}) => {
  return new Promise((resolve, reject) => {
    if (!buffer || !Buffer.isBuffer(buffer)) {
      return reject(new ApiError(400, 'No file buffer provided for upload'));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) {
          console.error('☁️  Cloudinary upload error:', error.message);
          return reject(new ApiError(502, `Image upload failed: ${error.message}`));
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

/**
 * Delete an asset from Cloudinary by its public_id.
 * Silently no-ops if publicId is null/undefined (e.g. when an admin
 * supplied a URL string instead of uploading a file).
 *
 * Swallows "not found" errors so deleting a product whose image
 * was already removed doesn't 500 the request.
 */
const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return { result: 'skipped', publicId: null };

  try {
    const res = await cloudinary.uploader.destroy(publicId);
    return res; // { result: 'ok' } or { result: 'not found' }
  } catch (err) {
    console.warn(`☁️  Cloudinary delete failed for ${publicId}:`, err.message);
    return { result: 'error', publicId, error: err.message };
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
};
