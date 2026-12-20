import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getMyApplications, updateApplicationStatus } from '../controllers/applicationController.js';

const router = Router();

router.get('/mine', requireAuth, requireRole('student'), getMyApplications);
router.patch('/:id/status', requireAuth, requireRole('recruiter'), updateApplicationStatus);

export default router;
