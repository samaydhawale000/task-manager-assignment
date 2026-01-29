'use client';

import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Sparkles, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { Input } from '../ui/input';

interface Suggestion {
  type: string;
  title: string;
  description: string;
  actionItems: string[];
}

export function TaskSuggestions() {
  const [prompt, setPrompt] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);

  const generateSuggestions = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/ai/suggestions', { prompt });
      setSuggestions(response.data.suggestions);
      toast.success('Suggestions generated successfully!');
    } catch (error) {
      toast.error('Failed to generate suggestions');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'How can I prioritize my tasks?',
    'Suggest ways to reduce task overload',
    'Best practices for time management',
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-yellow-500" />
          AI Task Assistant
        </CardTitle>
        <CardDescription>
          Get intelligent suggestions for your task management
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Input
            placeholder="Ask for task management advice..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && generateSuggestions()}
          />
          <Button 
            onClick={generateSuggestions} 
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Suggestions
              </>
            )}
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Quick Prompts:</p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((quickPrompt, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => {
                  setPrompt(quickPrompt);
                  generateSuggestions();
                }}
                className="text-xs"
              >
                {quickPrompt}
              </Button>
            ))}
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold">Suggestions:</h4>
            {suggestions.map((suggestion, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                    {suggestion.type}
                  </span>
                  <h5 className="font-medium">{suggestion.title}</h5>
                </div>
                <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                <ul className="text-sm space-y-1">
                  {suggestion.actionItems.map((action, actionIndex) => (
                    <li key={actionIndex} className="flex items-center gap-2">
                      <div className="h-1 w-1 rounded-full bg-gray-400" />
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}