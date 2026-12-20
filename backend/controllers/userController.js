import Job from '../models/Job.js';
import Application from '../models/Application.js';

// GET /api/users/me  -> the logged-in user's profile (created on first call)
export const getMe = async (req, res) => {
  res.json(req.user);
};

// PUT /api/users/me  -> students complete their profile
export const updateMe = async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Only students have an editable profile' });
  }

  const { name, branch } = req.body;
  const cgpa = Number(req.body.cgpa);

  if (!name || !String(name).trim()) {
    return res.status(400).json({ message: 'Name is required' });
  }
  if (!branch || !String(branch).trim()) {
    return res.status(400).json({ message: 'Branch is required' });
  }
  if (req.body.cgpa === '' || req.body.cgpa == null || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
    return res.status(400).json({ message: 'CGPA must be a number between 0 and 10' });
  }

  // Only these three fields can be changed. role and clerkId are never read from the body.
  req.user.name = String(name).trim().slice(0, 100);
  req.user.branch = String(branch).trim().slice(0, 100);
  req.user.cgpa = cgpa;
  await req.user.save();

  res.json(req.user);
};

// GET /api/users/stats  -> numbers for the dashboard cards (depends on role)
export const getStats = async (req, res) => {
  if (req.user.role === 'student') {
    const apps = await Application.find({ studentId: req.user._id });
    return res.json({
      role: 'student',
      total: apps.length,
      pending: apps.filter((a) => a.status === 'Pending').length,
      accepted: apps.filter((a) => a.status === 'Accepted').length,
      rejected: apps.filter((a) => a.status === 'Rejected').length,
    });
  }

  const jobs = await Job.find({ recruiterId: req.user._id }).select('_id');
  const apps = await Application.find({ jobId: { $in: jobs.map((j) => j._id) } });
  res.json({
    role: 'recruiter',
    jobs: jobs.length,
    applicants: apps.length,
    pending: apps.filter((a) => a.status === 'Pending').length,
    accepted: apps.filter((a) => a.status === 'Accepted').length,
  });
};
