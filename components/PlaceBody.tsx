// A place's page: its name and photographs, what it has, and a panel with the price and the way to book. On a phone
// the price and the button stay at the bottom of the screen instead (BookBar).
import { IconAirConditioning, IconBarbell, IconBeach, IconCoffee, IconDesk, IconParking, IconPool, IconToolsKitchen2, IconWashMachine, IconWifi, type Icon } from '@tabler/icons-react';
import { HOLD_HOURS } from '@/lib/booking/rules';
import { amenityLabel, directChannelOn, mapSearch, peso, photosOf, site, type Amenity, type Property } from '@/lib/site';
import { factsLine } from '@/components/places';
import { Gallery } from './Gallery';
import { PhotoGrid } from './PhotoGrid';
import { SearchLink } from './SearchLink';

const amenityIcon: Record<Amenity, Icon> = {
  wifi: IconWifi, aircon: IconAirConditioning, kitchen: IconToolsKitchen2, pool: IconPool, gym: IconBarbell, parking: IconParking,
  workspace: IconDesk, washer: IconWashMachine, beach: IconBeach, breakfast: IconCoffee,
};

const Price = ({ p }: { p: Property }) => (
  <p className="price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> a night</p>
);
const BookButton = ({ p }: { p: Property }) => directChannelOn
  ? <SearchLink className="btn" href={`/book/${p.slug}`}>Request to book</SearchLink>
  : <a className="btn" href={p.airbnbUrl} target="_blank" rel="noopener">Book on Airbnb</a>;

export function PlaceBody({ p }: { p: Property }) {
  const airbnb = <a href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`${p.name} on Airbnb`}>Airbnb</a>;
  const booking = p.bookingComUrl && <a href={p.bookingComUrl} target="_blank" rel="noopener" aria-label={`${p.name} on Booking.com`}>Booking.com</a>;
  return (
    <>
      <header className="place__head">
        <h1>{p.name}</h1>
        <p className="place__where">
          <span>{p.location}</span>
          <a className="link" href={mapSearch(p)} target="_blank" rel="noopener" data-assumed="">See on Google Maps</a>
        </p>
      </header>
      <PhotoGrid photos={photosOf(p)} name={p.name} />
      <Gallery photos={photosOf(p)} label={`Photographs of ${p.name}`} />
      <div className="place__grid">
        <div>
          <p className="place__summary" data-assumed="">{p.summary}</p>
          <p className="place__size" data-assumed="">{factsLine(p)}</p>
          <section className="section" aria-labelledby="place-has-h">
            <h2 id="place-has-h">{p.kind === 'resort' ? 'At the resort' : 'In the residence'}</h2>
            <ul className="amenities" data-assumed="">
              {p.amenities.map((a) => {
                const Mark = amenityIcon[a];
                return <li key={a}><Mark size={24} stroke={1.5} aria-hidden />{amenityLabel[a]}</li>;
              })}
            </ul>
          </section>
        </div>
        <section className="panel" aria-label="Book this place">
          <div className="panel__main"><Price p={p} /><BookButton p={p} /></div>
          {directChannelOn ? (
            <>
              <p>We hold your nights for {HOLD_HOURS} hours and reply by email. You pay only after we accept.</p>
              <p>Have a photo or PDF of your government ID ready.</p>
              <p>Also on {airbnb}{booking && <> and {booking}</>}.</p>
            </>
          ) : (
            <p>You book, pay and message us on Airbnb{booking && <> or {booking}</>}.</p>
          )}
          <dl>
            <div><dt>Check-in</dt><dd>from {site.checkInTime}, self check-in</dd></div>
            <div><dt>Check-out</dt><dd>by {site.checkOutTime}</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}

/** the price and the button at the bottom of a phone's screen, until the footer */
export function BookBar({ p }: { p: Property }) {
  return <div className="buybar"><Price p={p} /><BookButton p={p} /></div>;
}
