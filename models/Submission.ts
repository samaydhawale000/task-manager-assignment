import mongoose from 'mongoose';

export interface ISubmission extends mongoose.Document {
  task: mongoose.Schema.Types.ObjectId;
  student: mongoose.Schema.Types.ObjectId;
  answer: string;
  status: 'pending' | 'submitted' | 'evaluated';
  aiFeedback?: {
    feedback: string;
    score: number;
    suggestions: string[];
    evaluatedAt: Date;
  };
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new mongoose.Schema<ISubmission>(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    answer: {
      type: String,
      required: [true, 'Please provide an answer'],
      maxlength: [5000, 'Answer cannot be more than 5000 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'submitted', 'evaluated'],
      default: 'pending',
    },
    aiFeedback: {
      feedback: String,
      score: Number,
      suggestions: [String],
      evaluatedAt: Date,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ensure one submission per student per task
SubmissionSchema.index({ task: 1, student: 1 }, { unique: true });
SubmissionSchema.index({ student: 1, status: 1 });

export default mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);