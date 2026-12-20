import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    salary: { type: String, default: '', trim: true }, // free text e.g. "8 LPA"
    minimumCGPA: { type: Number, min: 0, max: 10, default: 0 },
    // Points to the recruiter's User document (set by the server, never by the client)
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);
