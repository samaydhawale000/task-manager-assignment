'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Calendar, Clock, Edit, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/button';

interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  tags: string[];
  assignedTo: {
    _id: string;
    name: string;
    email: string;
  };
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
}

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-orange-100 text-orange-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    setIsDeleting(true);
    try {
      await axios.delete(`/api/tasks/${task._id}`);
      toast.success('Task deleted successfully');
      router.refresh();
    } catch (error) {
      toast.error('Failed to delete task');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusUpdate = async (newStatus: 'pending' | 'in-progress' | 'completed') => {
    try {
      await axios.put(`/api/tasks/${task._id}`, { status: newStatus });
      toast.success('Task status updated');
      router.refresh();
    } catch (error) {
      toast.error('Failed to update task status');
    }
  };

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <Card className={`hover:shadow-md transition-shadow ${isOverdue ? 'border-red-300' : ''}`}>
      <CardHeader className="pb-3">
  <div className="flex justify-between items-start">
    <div className="space-y-1">
      <CardTitle className="text-lg">{task.title}</CardTitle>
      <CardDescription className="line-clamp-2">
        {task.description}
      </CardDescription>
    </div>

    <div className="flex items-center gap-2">
      <Badge className={getStatusColor(task.status)}>
        {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
      </Badge>
      <Badge className={getPriorityColor(task.priority)}>
        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
      </Badge>
    </div>
  </div>
</CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {task.tags.map((tag, index) => (
              <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="mr-1 h-4 w-4" />
                {format(new Date(task.dueDate), 'MMM dd, yyyy')}
              </div>
              {isOverdue && (
                <div className="flex items-center text-sm text-red-500">
                  <AlertCircle className="mr-1 h-4 w-4" />
                  Overdue
                </div>
              )}
              <div className="flex items-center">
                <Avatar className="h-6 w-6">
                  <AvatarFallback>{task.assignedTo?.name?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <span className="ml-2 text-sm text-gray-600">{task.assignedTo?.name || 'Unknown'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {task.status !== 'completed' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatusUpdate('completed')}
                  className="flex items-center gap-1"
                >
                  <CheckCircle className="h-4 w-4" />
                  Mark Complete
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push(`/tasks/${task._id}`)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDelete}
                disabled={isDeleting}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}