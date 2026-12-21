// The end of a place's page: the places to look at next.
import { byNorthToSouth, islandOf } from '@/components/places';
import { PlaceCard } from '@/components/PlaceCard';
import { type Property } from '@/lib/site';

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
          <li key={o.slug}><PlaceCard p={o} sizes="(max-width: 639px) 224px, 384px" /></li>
        ))}
      </ul>
    </section>
  );
}
