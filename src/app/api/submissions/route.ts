import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Submission from '@/models/Submission';
import Task from '@/models/Task';
import { getCurrentUser } from '@/lib/auth';
import { submissionSchema } from '@/lib/validators';
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

// POST: Create a new submission (Student only)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate input
    const validation = submissionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.format() },
        { status: 400 }
      );
    }

    const { taskId, answer } = body;

    await connectToDatabase();

    // Check if task exists
    const task = await Task.findById(taskId);
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Check if student has already submitted for this task
    const existingSubmission = await Submission.findOne({
      task: taskId,
      student: user.userId,
    });

    if (existingSubmission) {
      // Update existing submission
      existingSubmission.answer = answer;
      existingSubmission.status = 'submitted';
      existingSubmission.submittedAt = new Date();
      await existingSubmission.save();

      // Generate AI feedback
      await generateAIFeedback(existingSubmission, task);

      const populatedSubmission = await Submission.findById(existingSubmission._id)
        .populate('task')
        .populate('student', 'name email');

      return NextResponse.json(populatedSubmission);
    }

    // Create new submission
    const submission = await Submission.create({
      task: taskId,
      student: user.userId,
      answer,
      status: 'submitted',
      submittedAt: new Date(),
    });

    // Generate AI feedback
    await generateAIFeedback(submission, task);

    const populatedSubmission = await Submission.findById(submission._id)
      .populate('task')
      .populate('student', 'name email');

    return NextResponse.json(populatedSubmission, { status: 201 });
  } catch (error) {
    console.error('Error creating submission:', error);
    return NextResponse.json(
      { error: 'Failed to create submission' },
      { status: 500 }
    );
  }
}

// GET: Get submissions (Instructor gets all, Student gets their own)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const taskId = searchParams.get('taskId');

    let query: any = {};

    if (user.role === 'instructor') {
      // Instructor can see all submissions for their tasks
      const instructorTasks = await Task.find({ instructor: user.userId }).select('_id');
      const taskIds = instructorTasks.map(task => task._id);
      
      if (taskId) {
        // Check if this task belongs to the instructor
        const task = await Task.findById(taskId);
        if (!task || task.instructor.toString() !== user.userId) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }
        query.task = taskId;
      } else {
        query.task = { $in: taskIds };
      }
    } else {
      // Student can only see their own submissions
      query.student = user.userId;
      if (taskId) {
        query.task = taskId;
      }
    }

    const submissions = await Submission.find(query)
      .populate('task')
      .populate('student', 'name email')
      .sort({ submittedAt: -1 });

    return NextResponse.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}

// Helper function to generate AI feedback
async function generateAIFeedback(submission: any, task: any) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      console.log("OpenAI API key not available, skipping AI feedback");
      return;
    }

    const prompt = `
You are an educational AI assistant.

Evaluate the student's answer strictly but fairly.

Task Title: ${task.title}
Task Question: ${task.question}
Maximum Points: ${task.points}

Student Answer:
${submission.answer}

Return ONLY valid JSON in this exact format:
{
  "score": number,
  "feedback": "detailed feedback",
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]
}
`;

    const aiResponse = await generateText({
      model: openai("gpt-3.5-turbo"), // ✅ FREE model
      prompt,
      temperature: 0.6,
      maxTokens: 400,
    });

    console.log("AI raw aiResponse=====================:", aiResponse.text);

    let aiFeedback: any;

    try {
      aiFeedback = JSON.parse(aiResponse.text);
    } catch {
      aiFeedback = {
        score: Math.floor(task.points * 0.6),
        feedback:
          "The answer shows some understanding, but important points are missing or unclear.",
        suggestions: [
          "Address all parts of the question",
          "Explain concepts more clearly",
          "Add relevant examples",
        ],
      };
    }

    // Clamp score safely
    aiFeedback.score = Math.max(
      0,
      Math.min(task.points, aiFeedback.score),
    );

    submission.aiFeedback = {
      feedback: aiFeedback.feedback,
      score: aiFeedback.score,
      suggestions: aiFeedback.suggestions,
      evaluatedAt: new Date(),
    };

    submission.status = "evaluated";
    await submission.save();

    console.log("AI feedback generated:", submission._id);
  } catch (error) {
    console.error("AI feedback error:", error);
    submission.status = "submitted";
    await submission.save();
  }
}
