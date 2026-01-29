'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form';
import { Textarea } from '../ui/textarea';
import { submissionSchema, type SubmissionData } from '@/lib/validators';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Loader2, CheckCircle, FileText, RefreshCw } from 'lucide-react';

interface SubmissionFormProps {
  taskId: string;
  existingSubmission?: any;
}

export function SubmissionForm({ taskId, existingSubmission }: SubmissionFormProps) {
  const [loading, setLoading] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const form = useForm<SubmissionData>({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      answer: existingSubmission?.answer || '',
    },
  });

  const onSubmit = async (data: SubmissionData) => {
    setLoading(true);
    try {
      if (existingSubmission) {
        // Update existing submission
        await axios.put(`/api/submissions/${existingSubmission._id}`, data);
        toast.success('Submission updated successfully');
      } else {
        // Create new submission
        await axios.post('/api/submissions', {
          taskId,
          answer: data.answer,
        });
        toast.success('Submission submitted successfully! AI feedback is being generated...');
      }
      
      // Refresh the page to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  const regenerateFeedback = async () => {
    if (!existingSubmission) return;
    
    setRegenerating(true);
    try {
      await axios.put(`/api/submissions/${existingSubmission._id}`, {
        answer: existingSubmission.answer,
        regenerate: true,
      });
      toast.success('Regenerating AI feedback...');
      
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    } catch (error: any) {
      toast.error('Failed to regenerate feedback');
    } finally {
      setRegenerating(false);
    }
  };

  if (existingSubmission?.aiFeedback) {
    return (
      <div className="space-y-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <div>
                <h3 className="font-semibold text-green-800">Submission Evaluated</h3>
                <p className="text-sm text-green-700">Your answer has been evaluated by AI</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={regenerateFeedback}
              disabled={regenerating}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              {regenerating ? 'Regenerating...' : 'Regenerate Feedback'}
            </Button>
          </div>
          
          <div className="mb-4">
            <p className="text-sm font-medium mb-2">Your Answer:</p>
            <div className="bg-white p-3 rounded border">
              <p className="text-sm whitespace-pre-wrap">{existingSubmission.answer}</p>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium">Your Score:</p>
              <div className="text-right">
                <span className="text-2xl font-bold">{existingSubmission.aiFeedback.score}</span>
                <span className="text-sm text-gray-600 ml-2">/ 100 points</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-green-600 h-2.5 rounded-full" 
                style={{ width: `${(existingSubmission.aiFeedback.score / 100) * 100}%` }}
              ></div>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">AI Feedback:</p>
            <div className="bg-yellow-50 p-3 rounded border">
              <p className="text-sm whitespace-pre-wrap">{existingSubmission.aiFeedback.feedback}</p>
            </div>
          </div>

          {existingSubmission.aiFeedback.suggestions && existingSubmission.aiFeedback.suggestions.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium mb-2">Suggestions for Improvement:</p>
              <ul className="text-sm space-y-2">
                {existingSubmission.aiFeedback.suggestions.map((suggestion: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-2" />
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-green-200">
            <p className="text-xs text-gray-500">
              AI feedback generated on {new Date(existingSubmission.aiFeedback.evaluatedAt).toLocaleDateString()} at {new Date(existingSubmission.aiFeedback.evaluatedAt).toLocaleTimeString()}
            </p>
          </div>
        </div>

      </div>
    );
  }

  if (existingSubmission && !existingSubmission.aiFeedback) {
    return (
      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <FileText className="h-6 w-6 text-blue-600" />
            <div>
              <h3 className="font-semibold text-blue-800">Submission Submitted</h3>
              <p className="text-sm text-blue-700">Your answer is being evaluated by AI</p>
            </div>
          </div>
          
          <div>
            <p className="text-sm font-medium mb-2">Your Answer:</p>
            <div className="bg-white p-3 rounded border">
              <p className="text-sm whitespace-pre-wrap">{existingSubmission.answer}</p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-100 rounded-lg">
            <div className="flex items-center">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600 mr-2" />
              <p className="text-sm text-blue-700">
                AI is analyzing your answer. This may take a few moments...
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mt-4">
            Please refresh the page in a few moments to see your AI feedback.
          </p>
        </div>

      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="answer"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Answer</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Type your answer here. Be as detailed as possible for better AI feedback..."
                  className="min-h-[200px] font-mono text-sm"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Submit your answer to receive instant AI feedback with score and suggestions
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border">
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Instant AI Feedback</p>
              <p className="text-sm text-gray-700 mt-1">
                After submission, you'll receive immediate AI-powered feedback including:
              </p>
              <ul className="mt-2 space-y-1">
                <li className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Score based on your answer quality</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Detailed feedback on strengths and weaknesses</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Specific suggestions for improvement</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Feedback generated in seconds</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            'Submit Answer for AI Feedback'
          )}
        </Button>
      </form>
    </Form>
  );
}