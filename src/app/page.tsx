'use client';

import { useSyncExternalStore, useCallback, useRef, useEffect } from 'react';
import { useAuth } from '@/stores/auth';
import { AuthView } from '@/components/dashboard/AuthView';
import { TPODashboard } from '@/components/dashboard/TPODashboard';
import { StudentDashboard } from '@/components/dashboard/StudentDashboard';
import { RecruiterDashboard } from '@/components/dashboard/RecruiterDashboard';
import { Toaster } from '@/components/ui/toaster';

function AppRouter() {
  const { view, token, fetchMe } = useAuth();

  // Use useSyncExternalStore to detect hydration without setState in effect
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const didFetchRef = useRef(false);
  useEffect(() => {
    if (token && view !== 'login' && !didFetchRef.current) {
      didFetchRef.current = true;
      fetchMe();
    }
  }, [token, view, fetchMe]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  switch (view) {
    case 'tpo':
      return <TPODashboard />;
    case 'student':
      return <StudentDashboard />;
    case 'recruiter':
      return <RecruiterDashboard />;
    default:
      return <AuthView />;
  }
}

export default function Home() {
  return (
    <>
      <AppRouter />
      <Toaster />
    </>
  );
}