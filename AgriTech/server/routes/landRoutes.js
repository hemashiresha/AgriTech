import express from 'express';
import {
  getLands,
  getLandById,
  getMyLands,
  createLand,
  updateLand,
  toggleLandAvailability,
  deleteLand,
} from '../controllers/landController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { uploadMultipleImages } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getLands);
router.get('/my/listings', protect, authorizeRoles('Landowner', 'Admin'), getMyLands);
router.get('/:id', getLandById);

router.post(
  '/',
  protect,
  authorizeRoles('Landowner', 'Admin'),
  uploadMultipleImages,
  createLand
);
router.put(
  '/:id',
  protect,
  authorizeRoles('Landowner', 'Admin'),
  uploadMultipleImages,
  updateLand
);
router.patch(
  '/:id/availability',
  protect,
  authorizeRoles('Landowner', 'Admin'),
  toggleLandAvailability
);
router.delete(
  '/:id',
  protect,
  authorizeRoles('Landowner', 'Admin'),
  deleteLand
);

export default router;
