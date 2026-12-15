'use client';
import { useEffect, type ReactNode } from 'react';
import {
  adminCount,
  currentAdmin,
  refreshConsole,
  sidebarCounts,
  useConsoleVersion,
} from '@/lib/admin/store';
import AuthScreen from './auth-screen';
import Shell from './shell';

/**
 * Client-side console gate. Reads the signed-in session from this browser's
 * console store and shows first-run setup or sign-in until one exists.
 */
export default function ConsoleGate({ children }: { children: ReactNode }) {
  const version = useConsoleVersion();

  // A session that expires while the console is open drops back to sign-in.
  useEffect(() => {
    if (version < 0) return;
    const timer = window.setInterval(() => {
      if (!currentAdmin()) refreshConsole();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [version]);

  if (version < 0) {
    // Static export and first hydration pass show the signed-out screen.
    return <AuthScreen mode="login" tokenRequired={false} />;
  }
  const admin = currentAdmin();
  if (!admin) {
    const setup = adminCount() === 0;
    return <AuthScreen mode={setup ? 'setup' : 'login'} tokenRequired={false} />;
  }
  return (
    <Shell admin={{ name: admin.name, email: admin.email }} counts={sidebarCounts()}>
      {children}
    </Shell>
  );
}
