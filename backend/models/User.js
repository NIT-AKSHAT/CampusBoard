import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    role: { type: String, enum: ['student', 'recruiter'], default: 'student' },
    cgpa: { type: Number, min: 0, max: 10, default: null },
    branch: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
