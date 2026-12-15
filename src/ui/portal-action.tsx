'use client';
import { useSyncExternalStore } from 'react';
import { Mail } from 'lucide-react';
import { isSelfLoop } from '@/lib/portal';
import { Action } from './common';

const noop = () => () => {};
const getHost = () => window.location.hostname;
const getServerHost = () => '';

export function useSafeDestination(candidate: string | null): string | null {
  const host = useSyncExternalStore(noop, getHost, getServerHost);
  if (!candidate || !host) return null;
  return isSelfLoop(candidate, host) ? null : candidate;
}

export function AdminPortalStatus({ candidate }: { candidate: string | null }) {
  const destination = useSafeDestination(candidate);

  let hostname: string | null = null;
  if (destination) {
    try {
      hostname = new URL(destination).hostname;
    } catch {
      hostname = null;
    }
  }

  return (
    <>
      <p>
        For authorised studio staff only.{' '}
        {hostname
          ? `Continue to ${hostname} to sign in. No credentials are collected here.`
          : 'Use the private sign-in link issued to you by the studio or request access below.'}
      </p>
      {destination && hostname && (
        <Action kind="paper" href={destination} external>
          Open staff portal
        </Action>
      )}
    </>
  );
}

export function InternPortalStatus({ candidate }: { candidate: string | null }) {
  const signIn = useSafeDestination(candidate);

  return signIn ? (
    <Action href={signIn} external>
      Open intern workspace
    </Action>
  ) : (
    <div className="invite-note">
      <Mail size={21} />
      <div>
        <h2>Open your invitation</h2>
        <p>
          Find your SS Code Hub onboarding email and follow the private sign-in link. If it’s missing or has
          expired, request a new invitation from the same email account.
        </p>
      </div>
    </div>
  );
}
