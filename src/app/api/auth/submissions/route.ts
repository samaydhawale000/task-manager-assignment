import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Submission from '@/models/Submission';
import Task from '@/models/Task';
import { getCurrentUser } from '@/lib/auth';
import { submissionSchema } from '@/lib/validators';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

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

    // Check if submission already exists
    const existingSubmission = await Submission.findOne({
      task: taskId,
      student: user.userId,
    });

    if (existingSubmission) {
      return NextResponse.json(
        { error: 'You have already submitted an answer for this task' },
        { status: 400 }
      );
    }

    // Create submission
    const submission = await Submission.create({
      task: taskId,
      student: user.userId,
      answer,
      status: 'submitted',
    });


    // Generate AI feedback
    try {
      const aiResponse = await generateText({
        model: openai('gpt-3.5-turbo'),
        prompt: `You are an educational AI assistant. Evaluate the student's answer for the following task:

        Task Question: ${task.question}
        
        Student's Answer: ${answer}
        
        Maximum Points: ${task.points}
        
        Please provide:
        1. A score out of ${task.points} points
        2. Detailed feedback on the answer
        3. 2-3 suggestions for improvement
        
        Format your response as JSON with this structure:
        {
          "score": number,
          "feedback": "detailed feedback text",
          "suggestions": ["suggestion1", "suggestion2", "suggestion3"]
        }`,
      });

      let aiFeedback;
      try {
        aiFeedback = JSON.parse(aiResponse.text);
      } catch {
        // Fallback if JSON parsing fails
        aiFeedback = {
          score: Math.floor(Math.random() * task.points),
          feedback: "Thank you for your submission. Your answer has been received.",
          suggestions: ["Review the question requirements", "Provide more specific examples", "Check your formatting"]
        };
      }

      // Update submission with AI feedback
      submission.aiFeedback = {
        feedback: aiFeedback.feedback,
        score: aiFeedback.score,
        suggestions: aiFeedback.suggestions,
        evaluatedAt: new Date(),
      };
      submission.status = 'evaluated';
      await submission.save();

    } catch (aiError) {
      console.error('AI feedback error:', aiError);
      // Continue even if AI feedback fails
    }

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