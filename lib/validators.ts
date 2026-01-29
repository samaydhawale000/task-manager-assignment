import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['instructor', 'student']),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  description: z.string().max(500, 'Description too long').optional(),
  question: z.string().min(1, 'Question is required').max(2000, 'Question too long'),
  deadline:z.preprocess(
    (val) => {
      if (typeof val === "string" || val instanceof Date) {
        return new Date(val);
      }
      return val;
    },
    z.date()
  ),
  points: z.number().min(0).max(1000),
});

export const submissionSchema = z.object({
  answer: z.string().min(1, 'Answer is required').max(5000, 'Answer too long'),
});

export type RegisterData = z.infer<typeof registerSchema>;
export type LoginData = z.infer<typeof loginSchema>;
export type TaskData = z.infer<typeof taskSchema>;
export type SubmissionData = z.infer<typeof submissionSchema>;