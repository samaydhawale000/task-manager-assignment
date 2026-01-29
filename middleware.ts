import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Public routes (accessible without authentication)
  const publicRoutes = ['/', '/login', '/register'];
  
  // Protected routes (require authentication)
  const protectedRoutes = ['/dashboard', '/tasks', '/api/tasks', '/api/submissions', '/api/users'];

  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  );

  // Check if the route is public
  const isPublicRoute = publicRoutes.includes(pathname);

  // If there's no token and trying to access protected route, redirect to login
  if (!token && isProtectedRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If there's a token, verify it
  if (token) {
    const user = verifyToken(token);
    
    // If token is invalid and trying to access protected route, redirect to login
    if (!user && isProtectedRoute) {
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('token');
      return response;
    }

    // If token is valid and trying to access auth pages, redirect to dashboard
    if (user && (pathname === '/login' || pathname === '/register')) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Check role-based access for specific routes
    if (user) {
      // Instructor-only routes
      if (pathname.startsWith('/tasks/create') && user.role !== 'instructor') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }

      // Student-only routes for submission creation
      if (pathname === '/api/submissions' && request.method === 'POST' && user.role !== 'student') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};