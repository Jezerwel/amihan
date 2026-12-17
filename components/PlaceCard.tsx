// A place as a card: its photograph, name, where it is and its price, linking to the place's page.
// With actions, a row under it books the place straight away or opens it on Airbnb.
import { directChannelOn, peso, placePath, type Property } from '@/lib/site';
import { PlacePhoto, factsLine } from '@/components/places';

export function PlaceCard({ p, sizes, eager = false, heading = 'h3', actions = false }: {
  p: Property; sizes: string; eager?: boolean; heading?: 'h2' | 'h3'; actions?: boolean;
}) {
  const Name = heading;
  const link = (
    <a href={placePath(p)} className="card">
      <span className="card__photo"><PlacePhoto photo={p.photo} subject={p.name} sizes={sizes} eager={eager} /></span>
      <Name className="card__name">{p.name}</Name>
      <span className="card__meta">{p.location} · <span data-assumed="">{factsLine(p)}</span></span>
      <span className="card__price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> <span>a night</span></span>
    </a>
  );
  if (!actions) return link;
  return (
    <div className="card-wrap">
      {link}
      <div className="card__actions">
        {directChannelOn
          ? <a className="btn btn--small" href={`/book/${p.slug}`} aria-label={`Request to book ${p.name}, ${p.location}`}>Request to book</a>
          : <a className="btn btn--small" href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`Book ${p.name}, ${p.location}, on Airbnb`}>Book on Airbnb</a>}
        {directChannelOn && <a href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`${p.name}, ${p.location}, on Airbnb`}>Airbnb</a>}
        {p.bookingComUrl && <a href={p.bookingComUrl} target="_blank" rel="noopener" aria-label={`${p.name}, ${p.location}, on Booking.com`}>Booking.com</a>}
      </div>
    </div>
  );
}
