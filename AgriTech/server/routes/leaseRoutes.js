import express from 'express';
import {
  createLeaseRequest,
  getMyLeaseRequests,
  getLandownerLeaseRequests,
  updateLeaseRequestStatus,
} from '../controllers/leaseController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorizeRoles('Farmer', 'Admin'), createLeaseRequest);
router.get('/my', authorizeRoles('Farmer', 'Admin'), getMyLeaseRequests);
router.get(
  '/landowner',
  authorizeRoles('Landowner', 'Admin'),
  getLandownerLeaseRequests
);
router.patch('/:id/status', updateLeaseRequestStatus);

export default router;
