import mongoose from 'mongoose';
import Job from '../models/Job.js';
import Application from '../models/Application.js';

const STATUSES = ['Pending', 'Accepted', 'Rejected'];

// POST /api/jobs/:id/apply  (student)
export const applyToJob = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid job ID' });
  }
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });

  const student = req.user;

  // The student must have finished their profile before applying
  if (student.cgpa == null || !student.branch) {
    return res.status(400).json({ message: 'Please complete your profile (CGPA and branch) before applying' });
  }

  // CGPA eligibility is checked here on the server, not in the browser
  if (student.cgpa < job.minimumCGPA) {
    return res.status(403).json({
      message: `Not eligible: this job needs a CGPA of at least ${job.minimumCGPA} (yours is ${student.cgpa})`,
    });
  }

  try {
    const application = await Application.create({ studentId: student._id, jobId: job._id });
    res.status(201).json(application);
  } catch (err) {
    // The unique index (studentId + jobId) rejects duplicates
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You have already applied for this job' });
    }
    throw err;
  }
};

// GET /api/applications/mine  (student)
export const getMyApplications = async (req, res) => {
  const applications = await Application.find({ studentId: req.user._id })
    .populate('jobId', 'title company location salary')
    .sort({ createdAt: -1 });
  res.json(applications);
};

// GET /api/jobs/:id/applications  (recruiter, owner only)
export const getJobApplicants = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid job ID' });
  }
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (!job.recruiterId.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only view applicants for your own jobs' });
  }

  const applications = await Application.find({ jobId: job._id })
    .populate('studentId', 'name email cgpa branch')
    .sort({ createdAt: -1 });

  res.json({ job, applications });
};

// PATCH /api/applications/:id/status  (recruiter who owns the job)
export const updateApplicationStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application ID' });
  }
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(', ')}` });
  }

  const application = await Application.findById(req.params.id);
  if (!application) return res.status(404).json({ message: 'Application not found' });

  // Ownership check: the job behind this application must belong to this recruiter
  const job = await Job.findById(application.jobId);
  if (!job || !job.recruiterId.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only update applications for your own jobs' });
  }

  application.status = status;
  await application.save();
  res.json(application);
};
