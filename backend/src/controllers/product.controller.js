const productService = require('../services/product.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { CATEGORIES } = require('../config/constants');

/**
 * Validate a Mongo ObjectId.
 * Express 5 supports async handlers natively, so we can throw and let
 * the global error handler catch — but the error should be a proper ApiError
 * with status 400, not a generic 500.
 */
const ensureValidId = (id) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw new ApiError(400, `Invalid id: '${id}'`);
  }
};

/**
 * GET /api/products
 * Query params: search, category, page, limit, sort
 */
const listProducts = asyncHandler(async (req, res) => {
  const { data, pagination } = await productService.listProducts(req.query);
  return new ApiResponse(200, data, 'Products fetched successfully', pagination).send(res);
});

/**
 * GET /api/products/:id
 */
const getProduct = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);
  const product = await productService.getProductById(req.params.id);
  return new ApiResponse(200, product, 'Product fetched successfully').send(res);
});

/**
 * POST /api/products
 * Body is validated by the validateProduct middleware.
 * `req.body.image` is a string URL at this point (upload handling is Phase 4).
 */
const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  return new ApiResponse(201, product, 'Product created successfully').send(res);
});

/**
 * PUT /api/products/:id
 */
const updateProduct = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);
  const product = await productService.updateProduct(req.params.id, req.body);
  return new ApiResponse(200, product, 'Product updated successfully').send(res);
});

/**
 * DELETE /api/products/:id
 */
const deleteProduct = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);
  const product = await productService.deleteProduct(req.params.id);
  return new ApiResponse(200, product, 'Product deleted successfully').send(res);
});

/**
 * GET /api/products/categories
 * Returns the list of valid categories. Helpful for the frontend filter UI.
 */
const listCategories = asyncHandler(async (_req, res) => {
  return new ApiResponse(200, CATEGORIES, 'Categories fetched successfully').send(res);
});

/**
 * GET /api/products/categories/stats
 * Returns { name, count } for every category, including zero counts.
 * Powers the count badges in the frontend filter UI.
 */
const getCategoryStats = asyncHandler(async (_req, res) => {
  const stats = await productService.getCategoryStats();
  return new ApiResponse(200, stats, 'Category stats fetched successfully').send(res);
});

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  listCategories,
  getCategoryStats,
};
