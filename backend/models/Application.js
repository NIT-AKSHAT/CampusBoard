import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
  },
  { timestamps: true }
);

// A student can apply to a given job only once (enforced by MongoDB itself)
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
