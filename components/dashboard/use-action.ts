import { useTransition } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { toast } from 'sonner';
import type { ActionResult } from '@/app/(staff)/dashboard/actions';

/** runs a Dashboard action: says how it went, and on success calls `after`; the action itself has the page read again */
export function useAction() {
  const [pending, start] = useTransition();
  const run = (job: () => Promise<ActionResult>, after?: () => void) => start(async () => {
    try {
      const res = await job();
      if (res.ok) { toast.success(res.message); after?.(); } else toast.error(res.message);
    } catch (e) {
      unstable_rethrow(e); // signed out: the redirect to sign-in
      // caught here, so an error or a lost connection does not replace the page and what was typed on it
      toast.error('Something went wrong, and this may not have been saved. Check your connection and try again.');
    }
  });
  return { pending, run };
}
