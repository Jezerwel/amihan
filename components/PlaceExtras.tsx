// The rest of a place's own page, below its details: what a guest should know before booking, and the places to
// look at next. Every fact comes from lib/site.ts, lib/booking/rules.ts and the ADRs; nothing here is invented
// (no cancellation terms, house rules or reviews, which the client has not given).
import { HOLD_HOURS } from '@/lib/booking/rules';
import { byNorthToSouth, islandOf } from '@/components/places';
import { PlaceCard } from '@/components/PlaceCard';
import { directChannelOn, type Property } from '@/lib/site';

/** what a guest should know before booking, in short answers */
export function WhatToKnow({ p }: { p: Property }) {
  const channels = p.bookingComUrl ? 'Airbnb and Booking.com' : 'Airbnb';
  const items: { q: string; a: string }[] = [
    directChannelOn
      ? { q: 'How booking with us works', a: `Send a request for your nights. We hold them for ${HOLD_HOURS} hours and reply by email. You pay only after we accept.` }
      : { q: 'How booking works', a: `You book, pay and message us on ${channels}.` },
    ...(directChannelOn ? [{ q: 'Your ID', a: 'We ask for a photo of a government ID with your request, and delete it on a set schedule.' }] : []),
  ];
  return (
    <section className="section" aria-labelledby="place-know-h">
      <h2 id="place-know-h">What to know</h2>
      <dl className="know">
        {items.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
      </dl>
    </section>
  );
}

/** the three places nearest this one: the same island group first, then the rest from north to south */
export const nearestPlaces = (p: Property, count = 3) => {
  const others = byNorthToSouth.filter((o) => o.slug !== p.slug);
  return [...others.filter((o) => islandOf(o) === islandOf(p)), ...others.filter((o) => islandOf(o) !== islandOf(p))].slice(0, count);
};

export function MorePlaces({ p }: { p: Property }) {
  return (
    <section className="section" aria-labelledby="place-more-h">
      <h2 id="place-more-h">More places to stay</h2>
      <ul className="cards">
        {nearestPlaces(p).map((o) => (
          <li key={o.slug}><PlaceCard p={o} sizes="(max-width: 703px) calc(100vw - 32px), (max-width: 1103px) 50vw, 384px" /></li>
        ))}
      </ul>
    </section>
  );
}
