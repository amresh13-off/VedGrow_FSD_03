/**
 * Wraps an async route handler so any rejected promise / thrown error
 * is forwarded to the global error middleware via `next(err)`.
 *
 * Express 5 already handles this automatically for async handlers that
 * return rejected Promises, but using this wrapper keeps the codebase
 * consistent and works on Express 4 too.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
