const express = require('express');
const { protect, admin } = require('../middleware/auth');
const {
  getProducts,
  getProductById,
  getProductBySlug,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
} = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.post('/', protect, admin, createProduct);
router.get('/id/:id', protect, admin, getProductById);
router.get('/:slug', getProductBySlug);
router.get('/:slug/related', getRelatedProducts);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);
router.post('/:id/reviews', protect, createReview);

module.exports = router;
