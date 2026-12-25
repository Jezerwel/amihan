import Link from 'next/link';
import { connection } from 'next/server';
import { IconCalendarOff } from '@tabler/icons-react';
import { destinationBySlug, peso } from '@/lib/site';
import { paymentMessage, requestLists, type StayView } from '@/lib/server/dashboard';
import { requireStaff } from '@/lib/server/staff';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHead, SectionHead, StatCard } from '@/components/dashboard/parts';
import { StayCard } from '@/components/dashboard/StayCard';
import { StayTable } from '@/components/dashboard/StayTable';
import { SyncButton } from '@/components/dashboard/SettingsForms';

const placeName = (slug: string) => {
  const p = destinationBySlug(slug);
  return p ? `${p.name}, ${p.location}` : slug;
};

const Empty = ({ children }: { children: string }) => (
  <p className="text-muted-foreground rounded-xl border border-dashed px-4 py-6 text-center text-sm">{children}</p>
);

function Cards({ id, title, empty, stays, payment, now }: { id: string; title: string; empty: string; stays: StayView[]; payment: string; now: number }) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby={id}>
      <SectionHead id={id} title={title} count={stays.length} />
      {stays.length ? (
        <div className="grid items-start gap-3 xl:grid-cols-2">
          {stays.map((s) => <StayCard key={s.id} stay={s} placeName={placeName(s.destination)} defaultPayment={payment} now={now} />)}
        </div>
      ) : <Empty>{empty}</Empty>}
    </section>
  );
}

const rows = (stays: StayView[], payment: string) => stays.map((s) => ({ stay: s, placeName: placeName(s.destination), defaultPayment: payment }));
const sum = (stays: StayView[]) => stays.reduce((t, s) => t + s.estimatedTotal, 0);

export default async function RequestsPage() {
  await connection();
  // the layout's check does not stop this page rendering: without its own, a signed-out visitor is sent guests' details
  await requireStaff();
  const now = new Date();
  const [lists, payment] = await Promise.all([requestLists(now), paymentMessage()]);
  const t = now.getTime();
  const { waiting, awaiting, upcoming, closed } = lists;

  return (
    <div className="flex flex-col gap-6">
      <PageHead title="Requests">
        <SyncButton />
        <Link href="/dashboard/calendar" className={buttonVariants({ size: 'sm' })}><IconCalendarOff />Block dates</Link>
      </PageHead>

      {/* the counts sit on each section's head below; these two figures are the money, shown nowhere else */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Awaiting payment" value={peso(sum(awaiting))} />
        <StatCard label="Paid, coming up" value={peso(sum(upcoming))} />
      </div>

      <Cards id="h-waiting" title="Waiting for you" empty="No requests are waiting." stays={waiting} payment={payment} now={t} />
      <Cards id="h-awaiting" title="Awaiting payment" empty="No accepted stays are waiting for payment." stays={awaiting} payment={payment} now={t} />

      <section className="flex flex-col gap-3" aria-labelledby="h-upcoming">
        <SectionHead id="h-upcoming" title="Coming up" count={upcoming.length}
          action={<Link href="/dashboard/calendar" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>See calendar</Link>} />
        {upcoming.length
          ? <Card className="gap-0 py-0"><StayTable rows={rows(upcoming, payment)} label="Coming up" /></Card>
          : <Empty>No paid stays are coming up.</Empty>}
      </section>

      {closed.length > 0 && (
        <details className="group flex flex-col gap-3">
          <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
            <span className="text-muted-foreground transition-transform group-open:rotate-90" aria-hidden>›</span>
            <span className="text-sm font-medium">Closed in the last 30 days</span>
            <span className="bg-secondary text-secondary-foreground rounded-md px-2 py-1 text-xs tabular-nums">{closed.length}</span>
          </summary>
          <Card className="mt-3 gap-0 py-0"><StayTable rows={rows(closed, payment)} label="Closed in the last 30 days" /></Card>
        </details>
      )}
    </div>
  );
}
