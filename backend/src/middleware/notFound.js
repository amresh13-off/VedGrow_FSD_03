const ApiError = require('../utils/ApiError');

/**
 * 404 handler. Mount AFTER all routes but BEFORE the global error handler.
 * Anything that reaches here means no route matched.
 */
const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

module.exports = notFound;
