import mongoose from 'mongoose';
import Job from '../models/Job.js';
import Application from '../models/Application.js';

// Makes user text safe to use inside a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/jobs?search=&location=   (public)
export const listJobs = async (req, res) => {
  const { search, location } = req.query;
  const filter = {};

  if (search && String(search).trim()) {
    const pattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ title: pattern }, { company: pattern }];
  }
  if (location && String(location).trim()) {
    filter.location = new RegExp(`^${escapeRegex(String(location).trim())}$`, 'i');
  }

  const jobs = await Job.find(filter).sort({ createdAt: -1 });
  res.json(jobs);
};

// GET /api/jobs/locations  (public) -> distinct locations for the filter dropdown
export const listLocations = async (req, res) => {
  const locations = await Job.distinct('location');
  res.json(locations.sort());
};

// GET /api/jobs/:id  (public)
export const getJob = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid job ID' });
  }
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
};

// GET /api/jobs/mine  (recruiter) -> only the recruiter's own jobs, with applicant counts
export const getMyJobs = async (req, res) => {
  const jobs = await Job.find({ recruiterId: req.user._id }).sort({ createdAt: -1 });

  const counts = await Application.aggregate([
    { $match: { jobId: { $in: jobs.map((j) => j._id) } } },
    { $group: { _id: '$jobId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  res.json(jobs.map((j) => ({ ...j.toObject(), applicantCount: countMap.get(String(j._id)) || 0 })));
};

// POST /api/jobs  (recruiter)
export const createJob = async (req, res) => {
  const { title, company, description, location, salary } = req.body;
  const minimumCGPA = req.body.minimumCGPA === '' || req.body.minimumCGPA == null ? 0 : Number(req.body.minimumCGPA);

  for (const [field, value] of Object.entries({ title, company, description, location })) {
    if (!value || !String(value).trim()) {
      return res.status(400).json({ message: `${field} is required` });
    }
  }
  if (Number.isNaN(minimumCGPA) || minimumCGPA < 0 || minimumCGPA > 10) {
    return res.status(400).json({ message: 'Minimum CGPA must be between 0 and 10' });
  }

  // recruiterId always comes from the logged-in user, never from the request body
  const job = await Job.create({
    title: String(title).trim().slice(0, 120),
    company: String(company).trim().slice(0, 120),
    description: String(description).trim().slice(0, 5000),
    location: String(location).trim().slice(0, 120),
    salary: salary ? String(salary).trim().slice(0, 60) : '',
    minimumCGPA,
    recruiterId: req.user._id,
  });

  res.status(201).json(job);
};

// DELETE /api/jobs/:id  (recruiter, owner only)
export const deleteJob = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid job ID' });
  }
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });

  if (!job.recruiterId.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only delete your own jobs' });
  }

  await Application.deleteMany({ jobId: job._id }); // no orphaned applications
  await job.deleteOne();
  res.json({ message: 'Job deleted' });
};
