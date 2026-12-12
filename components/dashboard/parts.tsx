// Small pieces the dashboard screens share: a stay's state, the time left on a request, a figure card, a section head.
import type { ReactNode } from 'react';
import { IconClock } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { statusLabel } from '@/lib/booking/rules';
import type { StayView } from '@/lib/server/dashboard';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export const initials = (name: string) =>
  name.trim().split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

/** "5 h 20 min" until the hold runs out */
export function timeLeft(until: string, now: number) {
  const m = Math.max(0, Math.round((new Date(until).getTime() - now) / 60_000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

const dot: Record<StayView['status'], string> = {
  requested: 'bg-amber-500', awaiting_payment: 'bg-sky-500', paid: 'bg-emerald-500',
  declined: 'bg-muted-foreground/50', expired: 'bg-muted-foreground/50', cancelled: 'bg-red-400',
};

/** a stay's state, with its dot */
export function StatusBadge({ status, className }: { status: StayView['status']; className?: string }) {
  return (
    <Badge variant="outline" className={cn('text-foreground gap-1.5 font-normal', className)}>
      <span className={cn('size-1.5 rounded-full', dot[status], status === 'requested' && 'motion-safe:animate-pulse')} aria-hidden />
      {statusLabel[status]}
    </Badge>
  );
}

/** the time left to answer a request, and how much of the hold is used; amber under 4 hours */
export function HoldTimer({ stay, now, className }: { stay: StayView; now: number; className?: string }) {
  const end = new Date(stay.holdUntil).getTime();
  const start = new Date(stay.createdAt).getTime();
  const left = Math.max(0, Math.min(100, ((end - now) / Math.max(1, end - start)) * 100));
  const urgent = end - now < 4 * 3_600_000;
  return (
    <div className={cn('flex min-w-32 flex-col gap-1.5', className)}>
      <span className={cn('flex items-center justify-end gap-1 font-mono text-xs tabular-nums', urgent ? 'text-amber-700' : 'text-muted-foreground')}>
        <IconClock className="size-3.5" aria-hidden />Expires in {timeLeft(stay.holdUntil, now)}
      </span>
      <Progress value={left} aria-label="Time left to answer" className={cn('h-1', urgent ? 'bg-amber-500/20' : 'bg-muted')}
        indicatorClassName={urgent ? 'bg-amber-500' : 'bg-primary'} />
    </div>
  );
}

/** a figure, and a line on what it means */
export function StatCard({ label, value, foot }: { label: string; value: string; foot: string }) {
  return (
    <Card className="gap-2 py-4 shadow-xs">
      <CardHeader className="px-4"><CardDescription>{label}</CardDescription></CardHeader>
      <CardContent className="px-4"><span className="font-mono text-2xl font-semibold tracking-tight tabular-nums">{value}</span></CardContent>
      <CardFooter className="text-muted-foreground px-4 text-xs">{foot}</CardFooter>
    </Card>
  );
}

/** a section's title, its count and an optional action on the right */
export function SectionHead({ id, title, count, action }: { id: string; title: string; count?: number; action?: ReactNode }) {
  return (
    <div className="flex min-h-8 items-center gap-2">
      <h2 id={id} className="text-sm font-medium">{title}</h2>
      {count !== undefined && <Badge variant="secondary" className="font-mono tabular-nums">{count}</Badge>}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}

/** a screen's title, a line under it and its buttons */
export function PageHead({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {lead && <p className="text-muted-foreground text-sm">{lead}</p>}
      </div>
      {children && <div className="ml-auto flex gap-2">{children}</div>}
    </div>
  );
}
