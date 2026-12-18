import express from 'express';
import {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  toggleProductAvailability,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/my/listings', protect, authorizeRoles('Farmer', 'Admin'), getMyProducts);
router.get('/:id', getProductById);

router.post(
  '/',
  protect,
  authorizeRoles('Farmer', 'Admin'),
  uploadSingleImage,
  createProduct
);
router.put(
  '/:id',
  protect,
  authorizeRoles('Farmer', 'Admin'),
  uploadSingleImage,
  updateProduct
);
router.patch(
  '/:id/availability',
  protect,
  authorizeRoles('Farmer', 'Admin'),
  toggleProductAvailability
);
router.delete(
  '/:id',
  protect,
  authorizeRoles('Farmer', 'Admin'),
  deleteProduct
);

export default router;
