import { Router } from 'express';
import { register, login, refresh, logout, getProfile } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { registerSchema, loginSchema, refreshTokenSchema } from '../validators/auth.js';

const router = Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.post('/refresh', validateRequest(refreshTokenSchema), refresh);
router.post('/logout', validateRequest(refreshTokenSchema), logout);
router.get('/me', authMiddleware, getProfile);

export default router;
