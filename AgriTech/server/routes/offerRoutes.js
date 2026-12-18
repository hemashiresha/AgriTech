import express from 'express';
import {
  getActiveOffers,
  getMyOffers,
  createOffer,
  toggleOffer,
  deleteOffer,
} from '../controllers/offerController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getActiveOffers);
router.get('/my', protect, authorizeRoles('Farmer', 'Admin'), getMyOffers);
router.post('/', protect, authorizeRoles('Farmer', 'Admin'), createOffer);
router.patch('/:id/toggle', protect, authorizeRoles('Farmer', 'Admin'), toggleOffer);
router.delete('/:id', protect, authorizeRoles('Farmer', 'Admin'), deleteOffer);

export default router;
