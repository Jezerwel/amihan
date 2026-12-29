// The end of a place's page: the places to look at next.
import { byNorthToSouth } from '@/components/places';
import { StayCard } from '@/components/StayCard';
import { type Property } from '@/lib/site';

/** the three places nearest this one: the same island group first, then the rest from north to south */
export const nearestPlaces = (p: Property, count = 3) => {
  const others = byNorthToSouth.filter((o) => o.slug !== p.slug);
  return [...others.filter((o) => o.island === p.island), ...others.filter((o) => o.island !== p.island)].slice(0, count);
};

export function MorePlaces({ p }: { p: Property }) {
  return (
    <section className="section" aria-labelledby="place-more-h">
      <h2 id="place-more-h">More places to stay</h2>
      <ul className="stays__grid stays__grid--three">
        {nearestPlaces(p).map((o) => <StayCard key={o.slug} p={o} stay={null} guests={1} />)}
      </ul>
    </section>
  );
}
