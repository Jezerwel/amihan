// A place as a card: its photograph, where it is, its name, facts and price, linking to the place's page.
import { peso, placePath, type Property } from '@/lib/site';
import { PlacePhoto, factsLine, whereOf } from '@/components/places';

export function PlaceCard({ p, sizes }: { p: Property; sizes: string }) {
  return (
    <a href={placePath(p)} className="card" data-island={p.island}>
      <span className="card__photo"><PlacePhoto photo={p.photo} sizes={sizes} /></span>
      <span className="card__text">
        <h3 className="card__where">{whereOf(p)}</h3>
        <span>{p.name}</span>
        <span className="card__meta" data-assumed="">{factsLine(p)}</span>
        <span className="card__price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> a night</span>
      </span>
    </a>
  );
}
