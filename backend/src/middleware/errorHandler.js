const ApiError = require('../utils/ApiError');

/**
 * Global error handler — converts thrown errors into a consistent JSON shape.
 * Mount LAST, after all routes.
 *
 * Handles:
 *   - ApiError (our custom class)
 *   - Mongoose ValidationError -> 400
 *   - Mongoose CastError (bad ObjectId, etc.) -> 400
 *   - Mongo duplicate key (code 11000) -> 409
 *   - SyntaxError from bad JSON body -> 400
 *   - Everything else -> 500
 *
 * Response shape:
 *   { success, statusCode, message, errors?, data }
 */
const errorHandler = (err, _req, res, _next) => {
  // 1) Our own ApiError — pass through unchanged
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
      data: null,
    });
  }

  // 2) Mongoose validation error
  if (err && err.name === 'ValidationError' && err.errors) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: 'Validation failed',
      errors: messages,
      data: null,
    });
  }

  // 3) Mongoose CastError (e.g. malformed ObjectId)
  if (err && err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: `Invalid ${err.path}: '${err.value}'`,
      errors: [],
      data: null,
    });
  }

  // 4) Mongo duplicate key
  if (err && err.code === 11000) {
    const fields = Object.keys(err.keyValue || {}).join(', ');
    return res.status(409).json({
      success: false,
      statusCode: 409,
      message: `Duplicate value for field(s): ${fields}`,
      errors: [],
      data: null,
    });
  }

  // 5) Bad JSON body (express.json() throws SyntaxError -> "entity.parse.failed")
  if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: 'Invalid JSON body',
      errors: [],
      data: null,
    });
  }

  // 6) Fallback — unknown error
  console.error('💥 Unhandled error:', err);
  return res.status(500).json({
    success: false,
    statusCode: 500,
    message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    errors: [],
    data: null,
  });
};

module.exports = errorHandler;
