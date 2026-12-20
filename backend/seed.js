// Fills the database with 12 fictional demo jobs.
// Run with:  npm run seed
// Safe to re-run: it only replaces jobs that belong to the seed recruiter.
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Job from './models/Job.js';
import Application from './models/Application.js';

const jobs = [
  { title: 'Frontend Developer', company: 'Nimbus Labs', location: 'Bengaluru', salary: '9 LPA', minimumCGPA: 7.0,
    description: 'Build responsive web interfaces with React and Tailwind. You will work with designers and backend engineers to ship new features every sprint.' },
  { title: 'Backend Engineer', company: 'Orbit Systems', location: 'Hyderabad', salary: '11 LPA', minimumCGPA: 7.5,
    description: 'Design and maintain REST APIs using Node.js and MongoDB. Experience with Express and clean code practices is a plus.' },
  { title: 'Data Analyst', company: 'Lumen Analytics', location: 'Pune', salary: '7 LPA', minimumCGPA: 6.5,
    description: 'Turn raw data into dashboards and insights for business teams. Strong SQL and spreadsheet skills are expected.' },
  { title: 'Machine Learning Intern', company: 'Quantum Leaf AI', location: 'Remote', salary: '40,000 per month', minimumCGPA: 8.0,
    description: 'Assist the research team in training and evaluating machine learning models. Python and basic statistics required.' },
  { title: 'DevOps Engineer', company: 'Stackwave', location: 'Chennai', salary: '10 LPA', minimumCGPA: 7.0,
    description: 'Automate builds, monitor services and keep our cloud infrastructure reliable. Linux and scripting knowledge needed.' },
  { title: 'Full Stack Developer', company: 'Brightpath Software', location: 'Bengaluru', salary: '12 LPA', minimumCGPA: 7.5,
    description: 'Own features end to end across a React frontend and a Node.js backend. Great for graduates who like variety.' },
  { title: 'QA Engineer', company: 'Veritas Digital', location: 'Noida', salary: '6 LPA', minimumCGPA: 6.0,
    description: 'Write test plans, run manual and automated tests and help us catch bugs before customers do.' },
  { title: 'Mobile App Developer', company: 'Pixelforge Studio', location: 'Mumbai', salary: '9.5 LPA', minimumCGPA: 7.0,
    description: 'Build cross-platform mobile apps for consumer products. Knowledge of React Native or Flutter is helpful.' },
  { title: 'Cybersecurity Analyst', company: 'Ironclad Secure', location: 'Gurugram', salary: '10 LPA', minimumCGPA: 7.5,
    description: 'Monitor security alerts, run vulnerability scans and help the team respond to incidents.' },
  { title: 'UI/UX Designer', company: 'Canvas & Co', location: 'Remote', salary: '8 LPA', minimumCGPA: 6.0,
    description: 'Create wireframes, prototypes and polished interfaces. A portfolio of design projects is required.' },
  { title: 'Cloud Support Associate', company: 'Skyline Cloudworks', location: 'Hyderabad', salary: '6.5 LPA', minimumCGPA: 6.5,
    description: 'Help customers troubleshoot cloud deployments and learn the platform from experienced engineers.' },
  { title: 'Software Engineer Trainee', company: 'Meridian Tech', location: 'Chennai', salary: '5.5 LPA', minimumCGPA: 6.0,
    description: 'A six-month training programme followed by a full-time role. Learn programming, testing and teamwork on real projects.' },
];

const seed = async () => {
  await connectDB();

  // Jobs need an owner. Use the approved recruiter if their Clerk ID is configured.
  const clerkId = process.env.RECRUITER_CLERK_ID || 'seed_recruiter_placeholder';
  if (!process.env.RECRUITER_CLERK_ID) {
    console.warn('RECRUITER_CLERK_ID is not set: seeded jobs will belong to a placeholder recruiter.');
  }

  let recruiter = await User.findOne({ clerkId });
  if (!recruiter) {
    recruiter = await User.create({
      clerkId,
      name: 'Demo Recruiter',
      email: 'recruiter@campusboard.example', // replaced with real details on first login
      role: 'recruiter',
    });
  }

  // Remove this recruiter's old jobs (and their applications), then insert fresh ones
  const oldJobs = await Job.find({ recruiterId: recruiter._id }).select('_id');
  await Application.deleteMany({ jobId: { $in: oldJobs.map((j) => j._id) } });
  await Job.deleteMany({ recruiterId: recruiter._id });

  await Job.insertMany(jobs.map((j) => ({ ...j, recruiterId: recruiter._id })));
  console.log(`Seeded ${jobs.length} jobs.`);
};

seed()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
