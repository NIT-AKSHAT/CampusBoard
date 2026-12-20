import { getAuth, clerkClient } from '@clerk/express';
import User from '../models/User.js';

// The role is decided ONLY by the server: the approved recruiter's Clerk ID
// lives in an environment variable. Everyone else is a student.
const roleFor = (clerkId) =>
  process.env.RECRUITER_CLERK_ID && clerkId === process.env.RECRUITER_CLERK_ID
    ? 'recruiter'
    : 'student';

// Finds the MongoDB profile for a Clerk user, creating it on the first request.
const findOrCreateUser = async (clerkId) => {
  const role = roleFor(clerkId);
  let user = await User.findOne({ clerkId });

  // Seeded placeholder recruiter (email ends in .example): fill in real details on first login
  const isPlaceholder = user && user.email.endsWith('.example');

  if (!user || isPlaceholder) {
    let name = 'Campus User';
    let email = '';
    try {
      const clerkUser = await clerkClient.users.getUser(clerkId);
      const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ');
      name = fullName || clerkUser.username || name;
      email = clerkUser.emailAddresses?.[0]?.emailAddress || '';
    } catch (err) {
      console.warn('Could not fetch Clerk user details:', err.message);
    }
    if (!user) return User.create({ clerkId, name, email, role });
    user.name = name;
    user.email = email;
  }

  // Keep the stored role in sync with the environment variable
  if (user.role !== role) user.role = role;
  if (user.isModified()) await user.save();
  return user;
};

// Blocks the request unless a valid Clerk session token is present.
// Attaches the MongoDB user to req.user.
export const requireAuth = async (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) {
    return res.status(401).json({ message: 'Please sign in to continue' });
  }
  req.user = await findOrCreateUser(userId);
  next();
};

// Use after requireAuth: allows only the given role
export const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({ message: `Only ${role}s can do this` });
  }
  next();
};
