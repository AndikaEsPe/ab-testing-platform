import { Router } from 'express';
import { body } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import {
  getAllTests,
  getTestById,
  createTest,
  updateTest,
  deleteTest,
  updateTestStatus,
} from '../controllers/testController.js';

const router = Router();

const validateTest = [
  body('name').trim().notEmpty().withMessage('Test name is required'),
  body('variants').isArray({ min: 2 }).withMessage('At least 2 variants required'),
];

// Public routes (SDK needs these)
router.get('/', getAllTests);
router.get('/:id', getTestById);

// Protected routes (dashboard admin only)
router.post('/', requireAuth, validateTest, createTest);
router.put('/:id', requireAuth, updateTest);
router.delete('/:id', requireAuth, deleteTest);
router.patch('/:id/status', requireAuth, updateTestStatus);

export default router;