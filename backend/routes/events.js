import { Router } from 'express';
import {
  trackEvent,
  trackPageview,
  trackClick,
  trackConversion,
  trackSessionEnd,
  deleteEventsByTest,
} from '../controllers/eventController.js';

const router = Router();

router.post('/track', trackEvent);
router.post('/pageview', trackPageview);
router.post('/click', trackClick);
router.post('/conversion', trackConversion);
router.post('/session-end', trackSessionEnd);
router.delete('/test/:testId', deleteEventsByTest);

export default router;