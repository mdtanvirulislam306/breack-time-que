import { Router } from 'express';
import {
  getDashboardStats,
  getDailySummary,
  getHistory,
  getMonthlyReport,
  getLateReport,
  getFrequentOutsideReport,
} from '../controllers/reportController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);
router.get('/dashboard', getDashboardStats);
router.get('/daily-summary', getDailySummary);
router.get('/history', getHistory);
router.get('/monthly', getMonthlyReport);
router.get('/late', getLateReport);
router.get('/frequent-outside', getFrequentOutsideReport);

export default router;
