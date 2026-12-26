import { connection } from 'next/server';
import { IconChevronRight } from '@tabler/icons-react';
import { destinationBySlug, peso } from '@/lib/site';
import { paymentMessage, requestLists, type StayView } from '@/lib/server/dashboard';
import { whereOf } from '@/components/places';
import { requireStaff } from '@/lib/server/staff';
import { Card } from '@/components/ui/card';
import { Empty, PageHead, SectionHead } from '@/components/dashboard/parts';
import { StayCard } from '@/components/dashboard/StayCard';
import { StayTable } from '@/components/dashboard/StayTable';

const placeName = (slug: string) => {
  const p = destinationBySlug(slug);
  return p ? `${p.name}, ${whereOf(p)}` : slug;
};

function Cards({ id, title, note, empty, stays, payment, now }: { id: string; title: string; note: string; empty: string; stays: StayView[]; payment: string; now: number }) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby={id}>
      <SectionHead id={id} title={title} note={stays.length ? note : undefined} />
      {stays.length ? (
        <div className="grid items-start gap-3 xl:grid-cols-2">
          {stays.map((s) => <StayCard key={s.id} stay={s} placeName={placeName(s.destination)} defaultPayment={payment} now={now} />)}
        </div>
      ) : <Empty>{empty}</Empty>}
    </section>
  );
}

const rows = (stays: StayView[], payment: string) => stays.map((s) => ({ stay: s, placeName: placeName(s.destination), defaultPayment: payment }));
/** "28 stays, ₱350,600": how many, and the money they add up to */
const countAndSum = (stays: StayView[]) => `${stays.length} ${stays.length === 1 ? 'stay' : 'stays'}, ${peso(stays.reduce((t, s) => t + s.estimatedTotal, 0))}`;

export default async function RequestsPage() {
  await connection();
  // the layout's check does not stop this page rendering: without its own, a signed-out visitor is sent guests' details
  await requireStaff();
  const now = new Date();
  const [lists, payment] = await Promise.all([requestLists(now), paymentMessage()]);
  const t = now.getTime();
  const { waiting, awaiting, upcoming, closed } = lists;

  return (
    <div className="flex flex-col gap-8">
      <PageHead title="Requests" />

      <Cards id="h-waiting" title="Waiting for you" note={String(waiting.length)} empty="No requests are waiting." stays={waiting} payment={payment} now={t} />
      <Cards id="h-awaiting" title="Awaiting payment" note={countAndSum(awaiting)} empty="No accepted stays are waiting for payment." stays={awaiting} payment={payment} now={t} />

      <section className="flex flex-col gap-3" aria-labelledby="h-upcoming">
        <SectionHead id="h-upcoming" title="Coming up" note={upcoming.length ? countAndSum(upcoming) : undefined} />
        {upcoming.length
          ? <Card className="gap-0 py-0"><StayTable rows={rows(upcoming, payment)} label="Coming up" /></Card>
          : <Empty>No paid stays are coming up.</Empty>}
      </section>

      {closed.length > 0 && (
        <details className="group flex flex-col gap-3">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
            <IconChevronRight className="text-muted-foreground size-4 group-open:rotate-90" aria-hidden />
            <span className="text-lg font-semibold">Closed in the last 30 days</span>
            <span className="text-muted-foreground text-sm tabular-nums">{closed.length}</span>
          </summary>
          <Card className="mt-3 gap-0 py-0"><StayTable rows={rows(closed, payment)} label="Closed in the last 30 days" closed /></Card>
        </details>
      )}
    </div>
  );
}
