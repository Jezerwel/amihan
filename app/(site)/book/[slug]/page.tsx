import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { SiteShell } from '@/components/SiteShell';
import { whereOf } from '@/components/places';
import { RequestForm } from '@/components/booking/RequestForm';
import { destinationBySlug, directChannelOn, placePath } from '@/lib/site';
import { manilaToday } from '@/lib/booking/dates';
import { askedGuests, askedStay } from '@/lib/booking/search';
import { takenStays } from '@/lib/server/stays';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = destinationBySlug((await params).slug);
  return p ? { title: `Request to book ${p.name}, ${p.location} | Amihan`, description: `Choose your nights at ${p.name} and send a booking request to Amihan.`, alternates: { canonical: `/book/${p.slug}` } } : {};
}

export default async function BookPage({ params, searchParams }: Props) {
  const place = destinationBySlug((await params).slug);
  if (!place || !directChannelOn) notFound();
  await connection(); // availability changes by the minute: never prerender this page
  const now = new Date();
  const taken = await takenStays(place.slug, now);
  const today = manilaToday(now);
  const query = await searchParams;
  return (
    <SiteShell back={{ href: placePath(place), label: 'Back to the place' }}>
      <RequestForm
        place={{ slug: place.slug, name: `${place.name}, ${whereOf(place)}`, guests: place.guests, pricePerNight: place.pricePerNight, photo: place.photo }}
        taken={taken}
        today={today}
        asked={askedStay(query, { today, taken })}
        askedGuests={askedGuests(query, place.guests)}
        turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''}
      />
    </SiteShell>
  );
}
