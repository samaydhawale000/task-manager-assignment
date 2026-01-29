import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Task from '@/models/Task';
import Submission from '@/models/Submission';
import User from '@/models/User';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { 
  PlusCircle, 
  FileText, 
  CheckCircle, 
  Clock, 
  Users,
  Award,
  AlertCircle,
  BookOpen,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  await connectToDatabase();

  let tasks: any[] = [];
  let submissions: any[] = [];
  let stats: any = {};

  if (user.role === 'instructor') {
    // Get instructor's tasks
    tasks = await Task.find({ instructor: user?.userId })
      .sort({ deadline: 1 })
      .limit(5)
      .lean();

    // Get all students
    const students = await User?.find({ role: 'student' })
      .select('name email')
      .lean();

    // Get stats
    const totalTasks = await Task.countDocuments({ instructor: user?.userId });
    const totalSubmissions = await Submission.countDocuments({
      task: { $in: tasks.map(t => t._id) }
    });

    stats = {
      totalTasks,
      totalStudents: students.length,
      totalSubmissions,
    };
  } else {
    // Get all tasks for student
    tasks = await Task.find()
      .populate('instructor', 'name email')
      .sort({ deadline: 1 })
      .limit(5)
      .lean();

    // Get student's submissions
    submissions = await Submission.find({ student: user.userId })
      .populate('task')
      .lean();

    // Get stats
    const totalTasks = await Task.countDocuments();
    const pendingTasks = totalTasks - submissions.length;
    const evaluatedTasks = submissions.filter(s => s.status === 'evaluated').length;

    stats = {
      totalTasks,
      pendingTasks,
      evaluatedTasks,
      totalSubmissions: submissions.length,
    };
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {user.role === 'instructor' ? 'Instructor Dashboard' : 'Student Dashboard'}
          </h1>
          <p className="text-gray-600">
            Welcome back, {user.name || user.email}
          </p>
        </div>
        {user.role === 'instructor' ? (
          <Button asChild>
            <Link href="/tasks/create" className="flex w-full items-center justify-start">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Task
            </Link>
          </Button>
        ) : (
          <Button asChild>
            <Link href="/tasks" className="flex w-full items-center justify-start">
              <BookOpen className="mr-2 h-4 w-4" />
              View All Tasks
            </Link>
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {user.role === 'instructor' ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalTasks}</div>
                <p className="text-xs text-muted-foreground">Tasks created</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Students</CardTitle>
                <Users className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalStudents}</div>
                <p className="text-xs text-muted-foreground">Registered students</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Submissions</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalSubmissions}</div>
                <p className="text-xs text-muted-foreground">Total submissions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">AI Feedback</CardTitle>
                <Sparkles className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalSubmissions}</div>
                <p className="text-xs text-muted-foreground">AI evaluations</p>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Tasks</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalTasks}</div>
                <p className="text-xs text-muted-foreground">Total tasks</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.pendingTasks}</div>
                <p className="text-xs text-muted-foreground">Tasks to complete</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Submitted</CardTitle>
                <CheckCircle className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalSubmissions}</div>
                <p className="text-xs text-muted-foreground">Your submissions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Evaluated</CardTitle>
                <Award className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.evaluatedTasks}</div>
                <p className="text-xs text-muted-foreground">With AI feedback</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Recent Tasks/Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                {user.role === 'instructor' ? 'Recent Tasks' : 'Available Tasks'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tasks.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>No tasks available</p>
                  {user.role === 'instructor' && (
                    <Button className="mt-4" asChild>
                      <Link href="/tasks/create">Create Your First Task</Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {tasks.map((task) => (
                    <div key={task._id.toString()} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{task?.title}</h3>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {task?.description || task?.question.substring(0, 100)}...
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            <span>Due: {new Date(task?.deadline).toLocaleDateString()}</span>
                            <span>Points: {task?.points}</span>
                          </div>
                        </div>
                        <Button size="sm" asChild>
                          <Link href={`/tasks/${task?._id}`}>
                            {user.role === 'instructor' ? 'View' : 'Submit Answer'}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {tasks?.length > 0 && (
                <div className="mt-4 text-center">
                  <Button variant="outline" asChild>
                    <Link href="/tasks">
                      View All Tasks
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {user.role === 'instructor' ? (
                <>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/tasks/create" className="flex w-full items-center justify-start">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Create New Task
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/tasks" className="flex w-full items-center justify-start">
                      <FileText className="mr-2 h-4 w-4" />
                      View All Tasks
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full " asChild>
                    <Link href="/users" className="flex w-full items-center justify-start">
                      <Users className="mr-2 h-4 w-4" />
                      View Students
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" className="w-full " asChild>
                    <Link href="/tasks" className="flex w-full items-center justify-start">
                      <BookOpen className="mr-2 h-4 w-4" />
                      View All Tasks
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full " asChild>
                    <Link href="/tasks?status=pending" className="flex w-full items-center justify-start">
                      <Clock className="mr-2 h-4 w-4" />
                      Pending Tasks
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/tasks?status=submitted" className="flex w-full items-center justify-start">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      My Submissions
                    </Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Recent Submissions (Student only) */}
          {user?.role === 'student' && submissions?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Recent Submissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {submissions?.slice(0, 3).map((submission) => (
                    <div key={submission?._id.toString()} className="text-sm">
                      <p className="font-medium">{(submission?.task as any)?.title || ''}</p>
                      <div className="flex justify-between items-center mt-1">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          submission.status === 'evaluated' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {submission.status === 'evaluated' ? 'Evaluated' : 'Submitted'}
                        </span>
                        {submission.aiFeedback?.score && (
                          <span className="font-medium">
                            {submission.aiFeedback.score}/{(submission?.task as any)?.points}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}