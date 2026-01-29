import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Authentication',
  description: 'Login or register to access Task Manager AI',
};

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // No need to check user here since we want to show auth pages
  // even if user is logged in (they can still access login/register)
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {children}
    </div>
  );
}