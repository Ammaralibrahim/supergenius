'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/use-auth-store';
import axios from 'axios';

export function useAuth(requireAuth: boolean = true) {
  const router = useRouter();
  const { user, setUser, logout } = useAuthStore();

  useEffect(() => {
    if (requireAuth && !user) {
      checkAuth();
    }
  }, [requireAuth, user]);

  const checkAuth = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      setUser(response.data.data.user);
    } catch (error) {
      logout();
      router.push('/login');
    }
  };

  return { user, logout };
}