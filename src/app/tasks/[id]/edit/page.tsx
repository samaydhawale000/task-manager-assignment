import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Task from '@/models/Task';
import { TaskForm } from '@/src/components/tasks/TaskForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/src/components/ui/button';

interface EditTaskPageProps {
  params: {
    id: string;
  };
}

export default async function EditTaskPage({ params }: EditTaskPageProps) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== 'instructor') {
    redirect('/dashboard');
  }

  await connectToDatabase();

  const task = await Task.findById(params.id).lean();

  if (!task) {
    redirect('/tasks');
  }

  // Check if the instructor owns the task
  if (task.instructor.toString() !== user.userId) {
    redirect('/tasks');
  }

  // Convert the task to a plain object and adjust the date
  const taskData = {
    ...task,
    _id: task._id.toString(),
    deadline: new Date(task.deadline),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/tasks/${task._id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Task</h1>
          <p className="text-gray-600">Update the task details</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
          <CardDescription>
            Update the task details below. This will be reflected for all students.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TaskForm task={taskData} />
        </CardContent>
      </Card>
    </div>
  );
}