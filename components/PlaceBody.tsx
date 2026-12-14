// A place's page: its photographs beside its name, price, facts and the way to book.
import { amenityLabel, directChannelOn, peso, photosOf, site, type Property } from '@/lib/site';
import { factsLine } from '@/components/places';
import { Gallery } from './Gallery';

export function PlaceBody({ p }: { p: Property }) {
  const facts: [string, string][] = [
    ['Size', factsLine(p)],
    [p.kind === 'resort' ? 'At the resort' : 'In the residence', p.amenities.map((a) => amenityLabel[a]).join(', ')],
    ['Check-in', `from ${site.checkInTime}`],
    ['Check-out', `by ${site.checkOutTime}`],
  ];
  return (
    <div className="place__grid">
      <Gallery photos={photosOf(p)} label={`Photographs of ${p.name}`} sizes="(max-width: 899px) calc(100vw - 32px), 640px" />
      <div className="place__text">
        <h1>{p.name}</h1>
        <p className="place__where">{p.location}</p>
        <p className="place__price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> <span>a night</span></p>
        <p data-assumed="">{p.summary}</p>
        <dl className="place__facts" data-assumed="">
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="place__book">
          {directChannelOn
            ? <a className="btn" href={`/book/${p.slug}`}>Request to book</a>
            : <a className="btn" href={p.airbnbUrl} target="_blank" rel="noopener">Book on Airbnb</a>}
          {(directChannelOn || p.bookingComUrl) && (
            <p className="place__also">
              {directChannelOn ? 'Also on ' : 'Or on '}
              {directChannelOn && <a href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`${p.name} on Airbnb`}>Airbnb</a>}
              {directChannelOn && p.bookingComUrl && ' and '}
              {p.bookingComUrl && <a href={p.bookingComUrl} target="_blank" rel="noopener" aria-label={`${p.name} on Booking.com`}>Booking.com</a>}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
