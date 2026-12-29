// What all three looks share: the words, the facts and the links. Only the arrangement and the styles differ.
import type { ReactNode } from 'react';
import { HOLD_HOURS } from '@/lib/booking/rules';
import { byNorthToSouth, whereOf } from '@/components/places';
import { nearestPlaces } from '@/components/PlaceExtras';
import { amenityLabel, directChannelOn, lowestPrice, mapSearch, peso, site, type Island, type Property } from '@/lib/site';
import type { Look } from '.';

export const homeOf = (look: Look) => `/looks/${look}`;
export const pageOf = (look: Look, p: Property) => `/looks/${look}/${p.slug}`;
export const inIsland = (island: Island) => byNorthToSouth.filter((p) => p.island === island);
export const countLabel = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`;

export function Shell({ look, logo, home = false, island, children }: {
  look: Look; logo: 'navy' | 'white'; home?: boolean; island?: Island; children: ReactNode;
}) {
  return (
    <div className={`look ${look}`} data-island={island}>
      <a className="skip" href="#top">Skip to content</a>
      <header className="bar">
        <a href={homeOf(look)} className="bar__logo" aria-label={`${site.name}, home`}>
          <img src={`/assets/brand/amihan-lockup${logo === 'white' ? '-white' : ''}.svg`} alt="" width={170} height={52} />
        </a>
        <nav aria-label="Main">
          <a href={home ? '#places' : homeOf(look)}>{home ? 'Places' : 'All places'}</a>
          {home && <a href="#booking">How to book</a>}
        </nav>
      </header>
      <main id="top" tabIndex={-1}>{children}</main>
      <footer className="foot">
        <div className="foot__in">
          <div>
            <img src="/assets/brand/amihan-logo-white.svg" alt="" width={140} height={142} loading="lazy" />
            <p className="foot__tagline">{site.tagline}</p>
          </div>
          <ul>
            <li><a href="/about">About</a></li>
            <li><a href="/house-rules">House rules</a></li>
            {directChannelOn && <li><a href="/cancellation">Cancellation</a></li>}
            {directChannelOn && <li><a href="/privacy">Privacy</a></li>}
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href="/credits">Photo credits</a></li>
          </ul>
          <p>&copy; 2026 {site.name}</p>
        </div>
      </footer>
    </div>
  );
}

export const Intro = () => (
  <>
    <h1>{site.tagline}</h1>
    <p>
      Seven places to stay in the Philippines: a beach resort and six condo residences, from Pampanga in the north to
      Davao in the south, from <span data-assumed="" className="num">{peso(lowestPrice)}</span> a night.
    </p>
  </>
);

export const Price = ({ p }: { p: Property }) => (
  <p className="price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> a night</p>
);

export function Book({ p, className = 'link' }: { p: Property; className?: string }) {
  const label = `${p.name}, ${whereOf(p)}`;
  return directChannelOn
    ? <a className={className} href={`/book/${p.slug}`} aria-label={`Request to book ${label}`}>Request to book</a>
    : <a className={className} href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`Book on Airbnb: ${label}`}>Book on Airbnb</a>;
}

export const Booking = () => (
  <section className="booking" id="booking" aria-labelledby="booking-h">
    <div className="booking__in">
      <h2 id="booking-h">{directChannelOn ? 'Book with us, or on Airbnb' : 'Book your stay on Airbnb'}</h2>
      <p>
        {directChannelOn
          ? `Choose your nights on a place\u2019s page and send us a request. We hold the nights for ${HOLD_HOURS} hours and reply by email. You pay nothing until we accept.`
          : 'Every Amihan place is listed on Airbnb. You book, pay and message us there.'}
      </p>
      <Times />
    </div>
  </section>
);

export const Times = () => (
  <dl className="times">
    <div><dt>Check-in from</dt><dd className="num">{site.checkInTime}</dd><dd className="times__note">Self check-in</dd></div>
    <div><dt>Check-out by</dt><dd className="num">{site.checkOutTime}</dd></div>
  </dl>
);

export const Where = ({ p }: { p: Property }) => (
  <p className="where"><span>{p.name === whereOf(p) ? p.location : `${whereOf(p)}, ${p.island}`}</span>{' '}
    <a className="link" href={mapSearch(p)} target="_blank" rel="noopener" data-assumed="">See on Google Maps</a></p>
);

export const Has = ({ p }: { p: Property }) => (
  <section className="has" aria-labelledby="has-h">
    <h2 id="has-h">{p.kind === 'resort' ? 'At the resort' : 'In the residence'}</h2>
    <ul data-assumed="">{p.amenities.map((a) => <li key={a}>{amenityLabel[a]}</li>)}</ul>
  </section>
);

export const Channels = ({ p }: { p: Property }) => {
  const booking = p.bookingComUrl && <a href={p.bookingComUrl} target="_blank" rel="noopener">Booking.com</a>;
  const airbnb = <a href={p.airbnbUrl} target="_blank" rel="noopener">Airbnb</a>;
  return directChannelOn
    ? <p>We hold your nights for {HOLD_HOURS} hours and reply by email. You pay only after we accept. Also on {airbnb}{booking && <> and {booking}</>}.</p>
    : <p>You book, pay and message us on Airbnb{booking && <> or {booking}</>}.</p>;
};

export const nearest = (p: Property) => nearestPlaces(p);
