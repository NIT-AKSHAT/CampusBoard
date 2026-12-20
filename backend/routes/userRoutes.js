import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getMe, updateMe, getStats } from '../controllers/userController.js';

const router = Router();

router.get('/me', requireAuth, getMe);
router.put('/me', requireAuth, updateMe);
router.get('/stats', requireAuth, getStats);

export default router;
