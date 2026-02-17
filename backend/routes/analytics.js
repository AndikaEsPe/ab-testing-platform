import { Router } from 'express';
import {
  getTestAnalytics,
  getSummaryStats,
  getTimeline,
  getVariantAnalytics,
} from '../controllers/analyticsController.js';

const router = Router();

router.get('/:testId', getTestAnalytics);
router.get('/:testId/summary', getSummaryStats);
router.get('/:testId/timeline', getTimeline);
router.get('/:testId/variant/:variantId', getVariantAnalytics);

export default router;