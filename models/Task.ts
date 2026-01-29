import mongoose from 'mongoose';

export interface ITask extends mongoose.Document {
  title: string;
  description: string;
  question: string;
  deadline: Date;
  points: number;
  instructor: mongoose.Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new mongoose.Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot be more than 500 characters'],
    },
    question: {
      type: String,
      required: [true, 'Please provide a question'],
      maxlength: [2000, 'Question cannot be more than 2000 characters'],
    },
    deadline: {
      type: Date,
      required: [true, 'Please provide a deadline'],
    },
    points: {
      type: Number,
      required: true,
      default: 100,
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

TaskSchema.index({ instructor: 1 });
TaskSchema.index({ deadline: 1 });

export default mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);