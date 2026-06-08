const ApiError = require('../utils/ApiError');
const { CATEGORIES } = require('../config/constants');

/**
 * Convert a value to a positive number, or return null.
 */
const toPositiveNumber = (v) => {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const toInt = (v) => {
  if (v === undefined || v === null || v === '') return null;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
};

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

/**
 * Coerce the request body into a clean Product-shaped object.
 * Throws ApiError(400) on validation failure.
 *
 * For `create` we expect every field; for `update` we accept partial.
 */
const buildProductPayload = (body, { partial = false } = {}) => {
  const errors = [];
  const data = {};

  // --- name ---
  if (body.name !== undefined) {
    if (!isNonEmptyString(body.name)) errors.push('name must be a non-empty string');
    else if (body.name.trim().length < 2) errors.push('name must be at least 2 characters');
    else if (body.name.trim().length > 100) errors.push('name cannot exceed 100 characters');
    else data.name = body.name.trim();
  } else if (!partial) {
    errors.push('name is required');
  }

  // --- description ---
  if (body.description !== undefined) {
    if (!isNonEmptyString(body.description)) errors.push('description must be a non-empty string');
    else if (body.description.trim().length < 10) errors.push('description must be at least 10 characters');
    else if (body.description.trim().length > 2000) errors.push('description cannot exceed 2000 characters');
    else data.description = body.description.trim();
  } else if (!partial) {
    errors.push('description is required');
  }

  // --- price ---
  if (body.price !== undefined) {
    const p = toPositiveNumber(body.price);
    if (p === null) errors.push('price must be a non-negative number');
    else data.price = p;
  } else if (!partial) {
    errors.push('price is required');
  }

  // --- category ---
  if (body.category !== undefined) {
    if (!CATEGORIES.includes(body.category)) {
      errors.push(`category must be one of: ${CATEGORIES.join(', ')}`);
    } else {
      data.category = body.category;
    }
  } else if (!partial) {
    errors.push('category is required');
  }

  // --- image ---
  // For Phase 3 we accept either:
  //   - a non-empty string URL (body.image)
  //   - an object { url, publicId } (body.image = { url, publicId })
  // Phase 4 will inject a real publicId from Cloudinary via multer.
  if (body.image !== undefined) {
    if (typeof body.image === 'string') {
      if (!isNonEmptyString(body.image)) errors.push('image must be a non-empty URL');
      else data.image = { url: body.image.trim(), publicId: null };
    } else if (typeof body.image === 'object' && body.image !== null) {
      if (!isNonEmptyString(body.image.url)) errors.push('image.url must be a non-empty string');
      else data.image = {
        url: body.image.url.trim(),
        publicId: body.image.publicId || null,
      };
    } else {
      errors.push('image must be a string URL or { url, publicId } object');
    }
  } else if (!partial) {
    errors.push('image is required');
  }

  // --- stock ---
  if (body.stock !== undefined) {
    const s = toInt(body.stock);
    if (s === null || s < 0) errors.push('stock must be a non-negative integer');
    else data.stock = s;
  } else if (!partial) {
    data.stock = 0; // schema default
  }

  if (errors.length) {
    throw new ApiError(400, 'Validation failed', errors);
  }

  return data;
};

const validateCreateProduct = (req, _res, next) => {
  try {
    req.body = buildProductPayload(req.body, { partial: false });
    next();
  } catch (err) {
    next(err);
  }
};

const validateUpdateProduct = (req, _res, next) => {
  try {
    req.body = buildProductPayload(req.body, { partial: true });
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  validateCreateProduct,
  validateUpdateProduct,
};
