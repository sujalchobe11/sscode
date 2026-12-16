'use client';
import { useEffect, type ReactNode } from 'react';
import { ArrowLeft, RefreshCw, ShieldAlert } from 'lucide-react';
import {
  consoleSetup,
  consoleStatus,
  currentAdmin,
  refreshConsole,
  sidebarCounts,
  useConsoleVersion,
} from '@/lib/admin/store';
import AuthScreen from './auth-screen';
import Shell from './shell';

function GateNotice({
  kicker,
  title,
  children,
  retry,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
  retry?: boolean;
}) {
  return (
    <main className="gate gate-solo">
      <section className="gate-form">
        <a className="gate-home" href="/">
          <ArrowLeft size={16} aria-hidden="true" /> Back to website
        </a>
        <div className="gate-inner">
          <p className="c-kicker">{kicker}</p>
          <h1>{title}</h1>
          <p>{children}</p>
          {retry && (
            <button className="c-btn c-btn-hot" type="button" onClick={() => void refreshConsole()}>
              Try again <RefreshCw size={16} aria-hidden="true" />
            </button>
          )}
          <p className="gate-note">
            <ShieldAlert size={16} aria-hidden="true" /> Only studio administrators can open this console.
          </p>
        </div>
      </section>
    </main>
  );
}

/**
 * Client-side console gate. Reads the signed-in session from GET /api/admin/state
 * (served by the console API) and shows first-run setup or sign-in until one exists.
 */
export default function ConsoleGate({ children }: { children: ReactNode }) {
  const version = useConsoleVersion();

  // A session that expires while the console is open drops back to sign-in.
  useEffect(() => {
    if (version < 0) return;
    const timer = window.setInterval(() => {
      if (!currentAdmin()) void refreshConsole();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [version]);

  if (version < 0) {
    // Static export and first hydration pass show the signed-out screen.
    return <AuthScreen mode="login" tokenRequired={false} />;
  }

  const status = consoleStatus();
  if (status.phase === 'loading') {
    // Keep the sign-in screen while the snapshot arrives, so there is no flash.
    return <AuthScreen mode="login" tokenRequired={false} />;
  }
  if (status.phase === 'error') {
    return (
      <GateNotice kicker="Studio console" title="The console could not load" retry>
        {status.message ?? 'The console API could not be reached. Try again in a moment.'}
      </GateNotice>
    );
  }

  const snapshot = status.snapshot!;
  if (!snapshot.configured) {
    return (
      <GateNotice kicker="Studio console" title="Connect the console to Supabase">
        Set <code>SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> on the Cloudflare
        Pages project, then run <code>supabase/migrations/20261215000000_studio_console.sql</code> in
        the Supabase SQL editor. Reload this page once both are in place.
      </GateNotice>
    );
  }

  const admin = currentAdmin();
  if (!admin) {
    return <AuthScreen mode={consoleSetup() ? 'setup' : 'login'} tokenRequired={snapshot.tokenRequired} />;
  }
  return (
    <Shell admin={{ name: admin.name, email: admin.email }} counts={sidebarCounts()}>
      {children}
    </Shell>
  );
}
