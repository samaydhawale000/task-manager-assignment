import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Task from '@/models/Task';
import Submission from '@/models/Submission';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Separator } from '@/src/components/ui/separator';
import { 
  ArrowLeft, 
  Calendar, 
  Users, 
  FileText, 
  Award,
  Clock,
  Edit
} from 'lucide-react';
import Link from 'next/link';
import { SubmissionForm } from '@/src/components/tasks/SubmissionForm';
import { DeleteTaskButton } from '@/src/components/tasks/DeleteTaskButton';

interface TaskDetailPageProps {
  params: {
    id: string;
  };
}

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  await connectToDatabase();

  const task = await Task.findById(params.id)

  if (!task) {
    redirect('/tasks');
  }

  let submission: any = null;
  if (user.role === 'student') {
    submission = await Submission.findOne({
      task: params.id,
      student: user.userId,
    }).lean();
  }


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/tasks">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{task.title}</h1>
            {/* <p className="text-gray-600">
              Created by {(task.instructor as any).name}
            </p> */}
          </div>
        </div>
        
        {user.role === 'instructor' && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/tasks/${task._id}/edit`}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Link>
            </Button>
            <DeleteTaskButton taskId={task._id.toString()} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Task Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Task Details</span>
                <Badge variant="outline">{task.points} points</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {task.description && (
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700">{task.description}</p>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Question</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-wrap">{task.question}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Deadline</p>
                    <p className="font-medium">{new Date(task.deadline).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Instructor</p>
                    <p className="font-medium">{(task.instructor as any).name}</p>
                  </div>
                </div> */}
              </div>
            </CardContent>
          </Card>

          {/* Submission Form or Submission Details */}
          {user.role === 'student' && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {submission ? 'Your Submission' : 'Submit Your Answer'}
                </CardTitle>
                <CardDescription>
                  {submission 
                    ? 'View your submission and AI feedback'
                    : 'Submit your answer to get instant AI feedback'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SubmissionForm 
                  taskId={task._id.toString()} 
                  existingSubmission={submission}
                />
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              {user.role === 'student' ? (
                submission ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Status</span>
                      <Badge className={
                        submission.status === 'evaluated' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }>
                        {submission.status === 'evaluated' ? 'Evaluated' : 'Submitted'}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Submitted On</span>
                      <span className="text-sm font-medium">
                        {new Date(submission.submittedAt).toLocaleDateString()}
                      </span>
                    </div>

                    {submission.aiFeedback?.score && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Your Score</span>
                        <span className="text-lg font-bold">
                          {submission.aiFeedback.score}/{task.points}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="font-medium">Not Submitted</p>
                    <p className="text-sm text-gray-600 mt-1">Submit your answer to get AI feedback</p>
                  </div>
                )
              ) : (
                <div className="text-center py-4">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="font-medium">Instructor View</p>
                  <p className="text-sm text-gray-600 mt-1">Students can submit answers here</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Feedback Card */}
          {user.role === 'student' && submission?.aiFeedback && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  AI Feedback
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Overall Feedback</p>
                    <p className="text-sm bg-yellow-50 p-3 rounded-lg">
                      {submission.aiFeedback.feedback}
                    </p>
                  </div>

                  {submission.aiFeedback.suggestions && submission.aiFeedback.suggestions.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Suggestions for Improvement</p>
                      <ul className="text-sm space-y-2">
                        {submission.aiFeedback.suggestions.map((suggestion: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-2" />
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    <p>AI feedback generated on {new Date(submission.aiFeedback.evaluatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}