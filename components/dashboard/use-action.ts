import { useTransition } from 'react';
import { toast } from 'sonner';
import type { ActionResult } from '@/app/(staff)/dashboard/actions';

/** runs a Dashboard action: says how it went, and on success calls `after`; the action itself has the page read again */
export function useAction() {
  const [pending, start] = useTransition();
  const run = (job: () => Promise<ActionResult>, after?: () => void) => start(async () => {
    const res = await job();
    if (res.ok) { toast.success(res.message); after?.(); } else toast.error(res.message);
  });
  return { pending, run };
}
