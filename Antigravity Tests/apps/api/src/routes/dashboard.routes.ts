import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getDashboard } from '../controllers/dashboard.controller.js';

const router = Router();

router.use(authMiddleware);

// GET /api/dashboard
router.get('/', getDashboard);

export default router;
