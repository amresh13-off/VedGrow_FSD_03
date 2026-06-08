const express = require('express');
const router = express.Router();

const productController = require('../controllers/product.controller');
const { validateCreateProduct, validateUpdateProduct } = require('../middleware/validate');
const { uploadProductImage } = require('../middleware/upload');

/**
 * GET    /api/products                       - list with search/filter/pagination
 * GET    /api/products/categories            - list valid categories
 * GET    /api/products/categories/stats      - product counts per category
 * GET    /api/products/:id                   - single product
 * POST   /api/products                       - create (admin)
 * PUT    /api/products/:id                   - update (admin)
 * DELETE /api/products/:id                   - delete (admin)
 *
 * NOTE: the categories routes are mounted BEFORE /:id so "categories"
 * is never interpreted as an id.
 */
router.get('/categories/stats', productController.getCategoryStats);
router.get('/categories', productController.listCategories);

router.get('/', productController.listProducts);
router.get('/:id', productController.getProduct);

router.post(
  '/',
  uploadProductImage,         // Phase 4: multer + auto Cloudinary upload
  validateCreateProduct,      // Phase 3: validates string body
  productController.createProduct
);

router.put(
  '/:id',
  uploadProductImage,
  validateUpdateProduct,
  productController.updateProduct
);

router.delete('/:id', productController.deleteProduct);

module.exports = router;
