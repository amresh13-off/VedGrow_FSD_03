const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const { CATEGORIES, PAGINATION_DEFAULTS } = require('../config/constants');
const { deleteFromCloudinary } = require('./upload.service');

/**
 * Build a Mongo filter from query params.
 * - search  -> case-insensitive regex on name OR description
 * - category -> exact match (case is normalised at the schema level)
 */
const buildFilter = ({ search, category }) => {
  const filter = {};

  if (category) {
    if (!CATEGORIES.includes(category)) {
      throw new ApiError(400, `Invalid category. Must be one of: ${CATEGORIES.join(', ')}`);
    }
    filter.category = category;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // escape regex metachars
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  return filter;
};

/**
 * Clamp page/limit to safe ranges.
 */
const normalisePagination = ({ page, limit }) => {
  const safePage = Math.max(1, parseInt(page, 10) || PAGINATION_DEFAULTS.PAGE);
  const rawLimit = parseInt(limit, 10) || PAGINATION_DEFAULTS.LIMIT;
  const safeLimit = Math.min(PAGINATION_DEFAULTS.MAX_LIMIT, Math.max(1, rawLimit));
  return { page: safePage, limit: safeLimit };
};

/**
 * List products with search, filter, pagination, and sort.
 * Returns { data, pagination: { page, limit, total, pages } }.
 */
const listProducts = async (query = {}) => {
  const { search, category, page, limit, sort } = query;
  const filter = buildFilter({ search, category });
  const { page: p, limit: l } = normalisePagination({ page, limit });
  const skip = (p - 1) * l;

  const sortOption =
    sort === 'price' ? { price: 1 } : sort === '-price' ? { price: -1 } : { createdAt: -1 };

  const [data, total] = await Promise.all([
    // No .lean() — we need the toJSON transform to run so the response
    // gets the documented `id` / `imageUrl` / `imagePublicId` shape
    // that the frontend expects. For our catalog sizes this is fine.
    Product.find(filter).sort(sortOption).skip(skip).limit(l),
    Product.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      page: p,
      limit: l,
      total,
      pages: Math.ceil(total / l) || 0,
    },
  };
};

/**
 * Fetch a single product by id. Throws 404 if not found.
 */
const getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, `Product with id '${id}' not found`);
  }
  return product;
};

/**
 * Create a new product.
 * `payload` is the validated request body — `payload.image` is
 * `{ url, publicId }` (either uploaded to Cloudinary, or a URL
 * the admin supplied manually).
 */
const createProduct = async (payload) => {
  const product = await Product.create(payload);
  return product;
};

/**
 * Update a product by id. Throws 404 if not found.
 * - Uses `returnDocument: 'after'` so the post-update doc is returned.
 * - If the payload replaces the image, the previous Cloudinary asset
 *   is deleted in the background (best-effort, never blocks the response).
 */
const updateProduct = async (id, payload) => {
  // 1) Fetch the old product so we can clean up its image if needed.
  const oldProduct = await Product.findById(id);
  if (!oldProduct) {
    throw new ApiError(404, `Product with id '${id}' not found`);
  }

  // 2) If the image is being replaced, queue the old one for deletion.
  const imageIsBeingReplaced =
    payload.image && oldProduct.image?.publicId && oldProduct.image.publicId !== payload.image.publicId;

  // 3) Persist the update.
  const updated = await Product.findByIdAndUpdate(id, payload, {
    returnDocument: 'after',
    runValidators: true,
    context: 'query',
  });

  // 4) Best-effort image cleanup (don't await failures into the response).
  if (imageIsBeingReplaced) {
    deleteFromCloudinary(oldProduct.image.publicId).catch((err) =>
      console.warn(`⚠️  Failed to delete old image ${oldProduct.image.publicId}:`, err.message)
    );
  }

  return updated;
};

/**
 * Delete a product by id. Throws 404 if not found.
 * The associated Cloudinary image is deleted in the background.
 */
const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new ApiError(404, `Product with id '${id}' not found`);
  }

  if (product.image?.publicId) {
    deleteFromCloudinary(product.image.publicId).catch((err) =>
      console.warn(`⚠️  Failed to delete image ${product.image.publicId}:`, err.message)
    );
  }

  return product;
};

/**
 * Count products grouped by category.
 * Returns an array of { name, count } for every category in CATEGORIES,
 * including zero counts so the frontend can always render the full set.
 */
const getCategoryStats = async () => {
  const counts = await Product.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const byName = Object.fromEntries(counts.map((c) => [c._id, c.count]));

  return CATEGORIES.map((name) => ({ name, count: byName[name] || 0 }));
};

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategoryStats,
};
