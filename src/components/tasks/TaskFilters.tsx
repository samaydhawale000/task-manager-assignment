'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, X } from 'lucide-react';
import { Button } from '../ui/button';

export function TaskFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeStatus = searchParams.get('status') || 'all';
  const activePriority = searchParams.get('priority') || 'all';

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/dashboard?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push('/dashboard');
  };

  const hasActiveFilters = activeStatus !== 'all' || activePriority !== 'all';

  return (
    <div className="bg-white rounded-lg border p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-500" />
          <h3 className="font-medium">Filters</h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8"
          >
            <X className="h-4 w-4 mr-2" />
            Clear
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <h4 className="text-sm font-medium mb-2">Status</h4>
          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'in-progress', 'completed'].map((status) => (
              <Button
                key={status}
                size="sm"
                variant={activeStatus === status ? 'default' : 'outline'}
                onClick={() => updateFilter('status', status)}
                className="capitalize"
              >
                {status === 'all' ? 'All' : status.replace('-', ' ')}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-2">Priority</h4>
          <div className="flex flex-wrap gap-2">
            {['all', 'high', 'medium', 'low'].map((priority) => (
              <Button
                key={priority}
                size="sm"
                variant={activePriority === priority ? 'default' : 'outline'}
                onClick={() => updateFilter('priority', priority)}
                className="capitalize"
              >
                {priority === 'all' ? 'All' : priority}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-2">Due Date</h4>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const today = new Date();
                const params = new URLSearchParams(searchParams.toString());
                params.set('dueDate', today.toISOString().split('T')[0]);
                router.push(`/dashboard?${params.toString()}`);
              }}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                const params = new URLSearchParams(searchParams.toString());
                params.set('dueDate', tomorrow.toISOString().split('T')[0]);
                router.push(`/dashboard?${params.toString()}`);
              }}
            >
              Tomorrow
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                params.delete('dueDate');
                router.push(`/dashboard?${params.toString()}`);
              }}
            >
              Any Date
            </Button>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-2">Sort By</h4>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                params.set('sort', 'dueDate');
                params.set('order', 'asc');
                router.push(`/dashboard?${params.toString()}`);
              }}
            >
              Due Date
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                params.set('sort', 'priority');
                params.set('order', 'desc');
                router.push(`/dashboard?${params.toString()}`);
              }}
            >
              Priority
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}