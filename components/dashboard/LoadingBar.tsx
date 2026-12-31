'use client';

// The page Staff are on stays up until the next one is ready. After 300 ms a thin bar at the top says it is coming.
import type { ComponentProps } from 'react';
import Link, { useLinkStatus } from 'next/link';
import { toast } from 'sonner';

/** Next leaves for the browser's own error page when a page cannot be fetched, so a lost connection is caught first */
export function canLoad() {
  if (navigator.onLine) return true;
  toast.error('You are offline, so this page did not open. Check your connection and try again.');
  return false;
}

// hidden from a screen reader: Next announces the next page when it is there
export const LoadingBar = () => <span className="dash-loading" aria-hidden />;

const Status = () => useLinkStatus().pending && <LoadingBar />;

/** a link between the Dashboard's screens */
export const NavLink = ({ children, ...props }: ComponentProps<typeof Link>) => (
  <Link {...props} onNavigate={(e) => { if (!canLoad()) e.preventDefault(); }}>{children}<Status /></Link>
);
