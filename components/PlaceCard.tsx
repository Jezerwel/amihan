// A place as a card: its photograph, where it is, its price, name and facts. The whole card opens the place's page, and
// one link books it. Every card is the same size.
import { directChannelOn, peso, placePath, type Property } from '@/lib/site';
import { PlacePhoto, factsLine, whereOf } from '@/components/places';

export function PlaceCard({ p }: { p: Property }) {
  const where = whereOf(p);
  return (
    <li className="card" id={p.slug}>
      <div className="card__photo"><PlacePhoto photo={p.photo} sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) 50vw, 422px" /></div>
      <h3 className="card__where"><a href={placePath(p)}>{where}</a></h3>
      <p className="card__price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> a night</p>
      <p className="card__name">{p.name}</p>
      <p className="card__facts" data-assumed="">{factsLine(p)}</p>
      {directChannelOn
        ? <a className="link card__book" href={`/book/${p.slug}`} aria-label={`Request to book ${p.name}, ${where}`}>Request to book</a>
        : <a className="link card__book" href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`Book on Airbnb: ${p.name}, ${where}`}>Book on Airbnb</a>}
    </li>
  );
}
