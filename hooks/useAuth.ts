'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'instructor' | 'student';
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
   const checkAuth = async () => {
      try {
        const response = await axios.get('/api/users/profile');
        setUser(response.data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

  useEffect(() => {

    checkAuth();
  }, []);

  return { user, isLoading, checkAuth };
}