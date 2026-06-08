const cloudinary = require('cloudinary').v2;

/**
 * Configure Cloudinary with credentials from .env.
 * Safe to call multiple times — only the first one takes effect.
 *
 * When credentials are missing we log a warning but DO NOT throw.
 * That way the server can still boot for development (e.g. if the
 * user is testing with hardcoded image URLs only). The upload
 * service will surface a clear error the first time someone tries
 * to actually upload a file.
 */
const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    console.warn(
      '⚠️  Cloudinary credentials missing. Image uploads will fail until ' +
        'CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are set.'
    );
    return false;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  console.log(`✅ Cloudinary configured (cloud: ${CLOUDINARY_CLOUD_NAME})`);
  return true;
};

module.exports = { cloudinary, configureCloudinary };
