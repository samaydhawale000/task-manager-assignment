'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import {
  Home,
  CheckSquare,
  Calendar,
  BarChart3,
  Settings,
  Users,
  FileText,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

const sidebarItems = [
  {
    title: 'Overview',
    items: [
      { title: 'Dashboard', href: '/dashboard', icon: Home },
      { title: 'Tasks', href: '/tasks', icon: CheckSquare },
      { title: 'Calendar', href: '/calendar', icon: Calendar },
      { title: 'Analytics', href: '/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'Team',
    items: [
      { title: 'Team Members', href: '/team', icon: Users },
      { title: 'Projects', href: '/projects', icon: FileText },
    ],
  },
  {
    title: 'Tools',
    items: [
      { title: 'AI Assistant', href: '/ai', icon: Sparkles },
      { title: 'Settings', href: '/settings', icon: Settings },
      { title: 'Help', href: '/help', icon: HelpCircle },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:pt-16">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r bg-white px-6 pb-4">
        <nav className="flex flex-1 flex-col pt-8">
          {sidebarItems.map((section, sectionIdx) => (
            <div key={section.title} className={sectionIdx > 0 ? 'mt-8' : ''}>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {section.title}
              </h3>
              <ul role="list" className="mt-2 space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium',
                          pathname === item.href
                            ? 'bg-primary text-primary-foreground'
                            : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
                        )}
                      >
                        <Icon className="h-5 w-5 shrink-0" />
                        {item.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* AI Assistant Card */}
        <div className="mt-auto rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h4 className="font-medium">AI Assistant</h4>
              <p className="text-sm text-gray-600">Get help with your tasks</p>
            </div>
          </div>
          <Button className="w-full mt-3" size="sm" asChild>
            <Link href="/ai/chat">Ask AI</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}