// The rest of a place's own page, below its details: what a guest should know before booking, and the places to
// look at next. Every fact comes from lib/site.ts, lib/booking/rules.ts and the ADRs; nothing here is invented
// (no cancellation terms, house rules or reviews, which the client has not given).
import { HOLD_HOURS } from '@/lib/booking/rules';
import { byNorthToSouth, islandOf, PlacePhoto } from '@/components/variants/shared';
import { directChannelOn, peso, placePath, site, type Property } from '@/lib/site';

/** "What to know", set as two columns of short answers (after KOBU's retreat pages) */
export function WhatToKnow({ p }: { p: Property }) {
  const channels = p.bookingComUrl ? 'Airbnb and Booking.com' : 'Airbnb';
  const items: { q: string; a: string }[] = [
    { q: 'Arriving and leaving', a: `Check-in is from ${site.checkInTime}, and you let yourself in. Check-out is by ${site.checkOutTime}.` },
    directChannelOn
      ? { q: 'How booking with us works', a: `Choose your nights and send us a request. We hold the nights for you for ${HOLD_HOURS} hours and reply by email. Once we accept, we send the payment details. You pay nothing before that.` }
      : { q: 'How booking works', a: `You book, pay and message us on ${channels}. We look forward to welcoming you.` },
    ...(directChannelOn ? [{ q: 'Your ID', a: 'Please add a photo of your government ID to your request. We use it only to decide on your request and to check you in, keep it private, and delete it on a set schedule.' }] : []),
    { q: 'Other ways to book', a: directChannelOn ? `${p.name} is also on ${channels}, if you would rather book there.` : `${p.name} is listed on ${channels}. Use the links above to open its listing.` },
  ];
  return (
    <section className="place-know" aria-labelledby="place-know-h">
      <h2 id="place-know-h">What to know</h2>
      <dl className="place-know__grid">
        {items.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
      </dl>
      <p className="place-know__ask">
        Any other questions? Please email us at <a href={`mailto:${site.email}`}>{site.email}</a>
        {directChannelOn && <>, or read our <a href="/privacy">privacy notice</a></>}.
      </p>
    </section>
  );
}

/** the three places nearest this one: the same island group first, then the rest from north to south */
export const nearestPlaces = (p: Property, count = 3) => {
  const others = byNorthToSouth.filter((o) => o.slug !== p.slug);
  return [...others.filter((o) => islandOf(o) === islandOf(p)), ...others.filter((o) => islandOf(o) !== islandOf(p))].slice(0, count);
};

/** "More places to stay": photograph, name, price a night and place, set like KOBU's hotel cards */
export function MorePlaces({ p }: { p: Property }) {
  return (
    <section className="place-more" aria-labelledby="place-more-h">
      <div className="place-more__head">
        <h2 id="place-more-h">More places to stay</h2>
        <a href="/#luzon" className="place-more__all">See all seven</a>
      </div>
      <ul className="place-more__grid">
        {nearestPlaces(p).map((o) => (
          <li key={o.slug}>
            <a href={placePath(o)} className="place-card">
              <span className="place-card__photo">
                <PlacePhoto photo={o.photo} subject={o.name} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 380px" />
              </span>
              <span className="place-card__line">
                <span className="place-card__name">{o.name}</span>
                <span className="place-card__price"><span data-assumed="">{peso(o.pricePerNight)}</span> a night</span>
              </span>
              <span className="place-card__where">{o.location}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
