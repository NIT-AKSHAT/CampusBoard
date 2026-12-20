import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  listJobs,
  listLocations,
  getJob,
  getMyJobs,
  createJob,
  deleteJob,
} from '../controllers/jobController.js';
import { applyToJob, getJobApplicants } from '../controllers/applicationController.js';

const router = Router();

// Public
router.get('/', listJobs);
router.get('/locations', listLocations);

// Recruiter only (must come before '/:id' so "mine" isn't treated as an ID)
router.get('/mine', requireAuth, requireRole('recruiter'), getMyJobs);
router.post('/', requireAuth, requireRole('recruiter'), createJob);

router.get('/:id', getJob);
router.delete('/:id', requireAuth, requireRole('recruiter'), deleteJob);
router.get('/:id/applications', requireAuth, requireRole('recruiter'), getJobApplicants);

// Student only
router.post('/:id/apply', requireAuth, requireRole('student'), applyToJob);

export default router;
