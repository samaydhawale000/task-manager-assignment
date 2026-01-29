import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Task from '@/models/Task';
import Submission from '@/models/Submission';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Badge } from '@/src/components/ui/badge';
import { Search, PlusCircle, Filter, Calendar, Users, Award, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { DeleteTaskButton } from '@/src/components/tasks/DeleteTaskButton';

export default async function TasksPage({
  searchParams,
}: {
  searchParams: { status?: string; search?: string };
}) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  await connectToDatabase();

  let tasks: any[] = [];
  let submissions: any[] = [];

  if (user.role === 'instructor') {
    // Instructor sees their own tasks
    tasks = await Task.find({ instructor: user.userId })
      .sort({ deadline: 1 })
      .lean();
  } else {
    // Student sees all tasks with their submission status
    tasks = await Task.find()
      .lean();

    submissions = await Submission.find({ student: user.userId })
      .select('task status aiFeedback')
      .lean();

    // Map submissions to tasks
    const submissionMap = new Map();
    submissions.forEach(sub => {
      submissionMap.set(sub.task.toString(), {
        status: sub.status,
        score: sub.aiFeedback?.score
      });
    });

    tasks = tasks.map(task => ({
      ...task,
      submission: submissionMap.get(task._id.toString())
    }));
  }

  // Filter by status if provided
  if (user.role === 'student' && searchParams.status) {
    if (searchParams.status === 'pending') {
      tasks = tasks.filter(task => !task.submission);
    } else if (searchParams.status === 'submitted') {
      tasks = tasks.filter(task => task.submission && task.submission.status !== 'evaluated');
    } else if (searchParams.status === 'evaluated') {
      tasks = tasks.filter(task => task.submission && task.submission.status === 'evaluated');
    }
  }

  // Filter by search if provided
  if (searchParams.search) {
    const search = searchParams.search.toLowerCase();
    tasks = tasks.filter(task => 
      task.title.toLowerCase().includes(search) ||
      task.description?.toLowerCase().includes(search) ||
      task.question.toLowerCase().includes(search)
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {user.role === 'instructor' ? 'My Tasks' : 'All Tasks'}
          </h1>
          <p className="text-gray-600">
            {user.role === 'instructor' 
              ? 'Manage your assignments and track submissions' 
              : 'Browse available assignments and submit your answers'}
          </p>
        </div>
        {user.role === 'instructor' && (
          <Button asChild>
            <Link href="/tasks/create">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Task
            </Link>
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search tasks..."
            defaultValue={searchParams.search}
            className="pl-10"
          />
        </div>
        
        {user.role === 'student' && (
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/tasks">All Tasks</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/tasks?status=pending">Pending</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/tasks?status=submitted">Submitted</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/tasks?status=evaluated">Evaluated</Link>
            </Button>
          </div>
        )}
      </div>

      {/* Tasks List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {user.role === 'instructor' ? 'Your Tasks' : 'Available Tasks'} ({tasks.length})
          </CardTitle>
          <CardDescription>
            {user.role === 'instructor'
              ? 'Tasks you have created for students'
              : 'All assignments available for submission'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No tasks found</h3>
              <p className="text-gray-500">
                {user.role === 'instructor'
                  ? 'Create your first task to get started'
                  : 'No tasks available at the moment'
                }
              </p>
              {user.role === 'instructor' && (
                <Button className="mt-4" asChild>
                  <Link href="/tasks/create">Create Task</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div key={task._id.toString()} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">{task.title}</h3>
                        <div className="flex items-center gap-2">
                          {user.role === 'student' && task.submission && (
                            <Badge className={
                              task.submission.status === 'evaluated' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-blue-100 text-blue-800'
                            }>
                              {task.submission.status === 'evaluated' ? 'Evaluated' : 'Submitted'}
                            </Badge>
                          )}
                          <Badge variant="outline">{task.points} points</Badge>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 mt-2 line-clamp-2">
                        {task.description || task.question.substring(0, 150)}...
                      </p>

                      <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Due: {new Date(task.deadline).toLocaleDateString()}
                        </div>
                        {task.submission?.score && (
                          <div className="flex items-center">
                            <Award className="h-4 w-4 mr-1" />
                            Your Score: {task.submission.score}/{task.points}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="ml-4 flex flex-col gap-2">
                      <Button size="sm" asChild>
                        <Link href={`/tasks/${task._id}`}>
                          {user.role === 'instructor' ? 'View Details' : 'View Task'}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}