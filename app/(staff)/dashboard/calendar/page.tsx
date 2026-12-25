import { connection } from 'next/server';
import { CalendarBoard } from '@/components/dashboard/CalendarBoard';
import { PageHead } from '@/components/dashboard/parts';
import { destinationBySlug, destinations } from '@/lib/site';
import { manilaToday } from '@/lib/booking/dates';
import { calendarFor } from '@/lib/server/dashboard';
import { requireStaff } from '@/lib/server/staff';

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  await connection();
  // the layout's check does not stop this page rendering: without its own, a signed-out visitor is sent guests' details
  await requireStaff();
  const requested = (await searchParams).place;
  const place = destinationBySlug(requested ?? '') ?? destinations[0];
  const now = new Date();
  const entries = await calendarFor(place.slug, now);
  return (
    <div className="flex flex-col gap-6">
      <PageHead title="Calendar" />
      <CalendarBoard
        key={place.slug}
        places={destinations.map((p) => ({ slug: p.slug, label: `${p.name}, ${p.location}` }))}
        place={place.slug}
        entries={entries}
        today={manilaToday(now)}
      />
    </div>
  );
}
