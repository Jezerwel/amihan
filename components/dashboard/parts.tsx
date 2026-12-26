// Small pieces the dashboard screens share: a stay's state, the time left on a request, a section head, an empty list.
import type { ReactNode } from 'react';
import { IconClock } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { statusLabel } from '@/lib/booking/rules';
import type { StayView } from '@/lib/server/dashboard';
import { Badge } from '@/components/ui/badge';

/** "5 h 20 min" until the hold runs out */
export function timeLeft(until: string, now: number) {
  const m = Math.max(0, Math.round((new Date(until).getTime() - now) / 60_000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

// the dot only repeats the label, in the site's colours: open states in the action colour, closed ones muted
const dot: Record<StayView['status'], string> = {
  requested: 'bg-primary', awaiting_payment: 'bg-primary/40', paid: 'bg-foreground',
  declined: 'bg-muted-foreground/50', expired: 'bg-muted-foreground/50', cancelled: 'bg-destructive',
};

/** a stay's state, with its dot */
export function StatusBadge({ status, className }: { status: StayView['status']; className?: string }) {
  return (
    <Badge variant="outline" className={cn('text-foreground gap-2 font-normal', className)}>
      <span className={cn('size-2 rounded-full', dot[status])} aria-hidden />
      {statusLabel[status]}
    </Badge>
  );
}

/** the time left to answer a request; in the error colour under 4 hours */
export function HoldTimer({ stay, now, className }: { stay: StayView; now: number; className?: string }) {
  const urgent = new Date(stay.holdUntil).getTime() - now < 4 * 3_600_000;
  return (
    <span className={cn('flex items-center gap-1 text-xs whitespace-nowrap tabular-nums', urgent ? 'text-destructive' : 'text-muted-foreground', className)}>
      <IconClock className="size-4" aria-hidden />Expires in {timeLeft(stay.holdUntil, now)}
    </span>
  );
}

/** a section's title, what it holds in a few words (a count, a sum) and an optional action on the right */
export function SectionHead({ id, title, note, action }: { id: string; title: string; note?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-8 flex-wrap items-baseline gap-x-3">
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      {note !== undefined && <span className="text-muted-foreground text-sm tabular-nums">{note}</span>}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}

/** what a list says when it holds nothing */
export const Empty = ({ children }: { children: ReactNode }) => <p className="text-muted-foreground text-sm">{children}</p>;

/** a screen's title and its buttons */
export function PageHead({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children && <div className="ml-auto flex gap-2">{children}</div>}
    </div>
  );
}
