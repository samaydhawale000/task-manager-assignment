import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Task from '@/models/Task';
import { getCurrentUser } from '@/lib/auth';
import { taskSchema } from '@/lib/validators';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    if (user.role === 'instructor') {
      // Instructor sees their own tasks
      const tasks = await Task.find({ instructor: user.userId })
        .sort({ deadline: 1 });

      return NextResponse.json(tasks);
    } else {
      // Student sees all tasks
      const tasks = await Task.find()
        .populate('instructor', 'name email')
        .sort({ deadline: 1 });

      return NextResponse.json(tasks);
    }
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'instructor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate input
    const validation = taskSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.format() },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const task = await Task.create({
      ...validation.data,
      instructor: user.userId,
    });

    const populatedTask = await Task.findById(task._id)
      .populate('instructor', 'name email');

    return NextResponse.json(populatedTask, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}