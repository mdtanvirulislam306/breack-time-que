import { Router } from 'express';
import {
  getBookings,
  getLiveQueue,
  createBooking,
  markMemberReturned,
  markAllReturned,
  deleteBooking,
  getTodayTimeline,
} from '../controllers/bookingController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);
router.get('/', getBookings);
router.get('/live', getLiveQueue);
router.get('/timeline', getTodayTimeline);
router.post('/', createBooking);
router.post('/members/:memberId/return', markMemberReturned);
router.post('/:id/return-all', markAllReturned);
router.delete('/:id', deleteBooking);

export default router;
