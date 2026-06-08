/**
 * Standardised success response shape.
 * All controllers send `new ApiResponse(...).send(res)`.
 *
 * Shape:
 *   { success: true, statusCode, message, data, pagination? }
 */
class ApiResponse {
  constructor(statusCode, data, message = 'Success', pagination = null) {
    this.statusCode = statusCode;
    this.success = statusCode >= 200 && statusCode < 400;
    this.message = message;
    this.data = data;
    if (pagination) this.pagination = pagination;
  }

  send(res) {
    return res.status(this.statusCode).json(this);
  }
}

module.exports = ApiResponse;
