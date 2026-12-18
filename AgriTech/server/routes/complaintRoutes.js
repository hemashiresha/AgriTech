import express from 'express';
import {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
} from '../controllers/complaintController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', createComplaint);
router.get('/my', getMyComplaints);
router.get('/', authorizeRoles('Admin'), getAllComplaints);
router.patch('/:id/status', authorizeRoles('Admin'), updateComplaintStatus);

export default router;
