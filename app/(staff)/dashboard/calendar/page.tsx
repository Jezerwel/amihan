import { connection } from 'next/server';
import { CalendarBoard } from '@/components/dashboard/CalendarBoard';
import { PageHead } from '@/components/dashboard/parts';
import { SyncButton } from '@/components/dashboard/SettingsForms';
import { whereOf } from '@/components/places';
import { destinationBySlug, destinations, type Property } from '@/lib/site';
import { manilaToday } from '@/lib/booking/dates';
import { calendarFor } from '@/lib/server/dashboard';
import { requireStaff } from '@/lib/server/staff';

const nameOf = (p: Property) => `${p.name}, ${whereOf(p)}`;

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
      {/* a wide screen changes place in the sidebar, so the title names it; a phone changes it in the field below */}
      <PageHead title={<><span className="lg:hidden">Calendar</span><span className="hidden lg:inline">{nameOf(place)}</span></>}>
        <SyncButton />
      </PageHead>
      <CalendarBoard
        key={place.slug}
        places={destinations.map((p) => ({ slug: p.slug, label: nameOf(p) }))}
        place={place.slug}
        entries={entries}
        today={manilaToday(now)}
      />
    </div>
  );
}
