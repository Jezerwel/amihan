// A place as a card: its photograph, name, where it is and its price. The whole card links to the place's page.
import { peso, placePath, type Property } from '@/lib/site';
import { PlacePhoto, factsLine } from '@/components/places';

export function PlaceCard({ p, sizes, eager = false, heading = 'h3' }: {
  p: Property; sizes: string; eager?: boolean; heading?: 'h2' | 'h3';
}) {
  const Name = heading;
  return (
    <a href={placePath(p)} className="card">
      <span className="card__photo"><PlacePhoto photo={p.photo} subject={p.name} sizes={sizes} eager={eager} /></span>
      <Name className="card__name">{p.name}</Name>
      <span className="card__meta">{p.location} · <span data-assumed="">{factsLine(p)}</span></span>
      <span className="card__price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> <span>a night</span></span>
    </a>
  );
}
