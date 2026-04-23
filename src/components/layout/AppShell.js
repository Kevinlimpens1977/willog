'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useEffect } from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import TopBar from './TopBar';

// Routes that don't require authentication
const publicRoutes = ['/'];

export default function AppShell({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    if (!loading && !user && !isPublicRoute) {
      router.replace('/');
    }
  }, [user, loading, isPublicRoute, router]);

  // Show nothing while checking auth
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        background: 'var(--bg-app)'
      }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  // Public routes (login) — no shell
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Redirect if not authenticated
  if (!user) {
    return null;
  }

  // Authenticated layout
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-shell__content">
        <TopBar />
        <main className="app-shell__main">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
