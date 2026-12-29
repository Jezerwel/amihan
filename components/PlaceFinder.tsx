'use client';

// The finder on the horizon of the home page's sky, and the seven places it narrows: by island group and by how many
// guests a place takes. The server draws all seven, so the page reads and links before the script runs.
import { useState } from 'react';
import { PlaceCard } from '@/components/PlaceCard';
import { byNorthToSouth, islands } from '@/components/places';
import { destinations, type Island } from '@/lib/site';

const countLabel = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`;
const guestCounts = Array.from({ length: Math.max(...destinations.map((p) => p.guests)) }, (_, i) => i + 1);

export function PlaceFinder() {
  const [where, setWhere] = useState<Island | null>(null);
  const [guests, setGuests] = useState(1);
  const found = byNorthToSouth.filter((p) => (!where || p.island === where) && p.guests >= guests);
  const groups = islands.map((island) => ({ island, places: found.filter((p) => p.island === island) })).filter((g) => g.places.length);
  return (
    <div className="wrap">
      <form className="find" aria-label="Find a place" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend>Where</legend>
          {[null, ...islands].map((island) => (
            <label key={island ?? 'all'}>
              <input type="radio" name="where" value={island ?? 'all'} checked={where === island} onChange={() => setWhere(island)} />
              <span>{island ?? 'Anywhere'}</span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Guests</legend>
          {guestCounts.map((n) => (
            <label key={n}>
              <input type="radio" name="guests" value={n} checked={guests === n} onChange={() => setGuests(n)} />
              <span className="num">{n}</span>
            </label>
          ))}
        </fieldset>
        <p className="find__count" role="status">{countLabel(found.length)}</p>
      </form>
      <div className="places" id="places">
        {groups.map(({ island, places }) => (
          <section key={island} className="group" aria-labelledby={`g-${island}`} id={island.toLowerCase()}>
            <h2 className="group__name" id={`g-${island}`}>
              {island}<span className="vh">, </span><span className="group__count">{countLabel(places.length)}</span>
            </h2>
            <ul className="cards">
              {places.map((p) => <PlaceCard key={p.slug} p={p} />)}
            </ul>
          </section>
        ))}
        {!found.length && <p className="places__none">No place there takes {guests} guests. Please choose fewer guests, or look anywhere.</p>}
      </div>
    </div>
  );
}
