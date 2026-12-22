'use client';

// The seven places as a list beside a map of the country. Pointing at a row marks its place on the map, and a place
// on the map is a link to its row, so the map works before the script runs.
import { useState, type PointerEvent, type ReactNode } from 'react';
import { PlacePhoto, byNorthToSouth, islandOf, islands, layoutLine, whereOf } from '@/components/places';
import { directChannelOn, peso, placePath, withBase, type Property } from '@/lib/site';

/** where each place sits on philippines.svg (500 × 630), and which side its label goes. `labelY` moves a label clear
 *  of its neighbour: Metro Manila and Panay each hold places a few pixels apart. */
const pins: Record<string, { x: number; y: number; side: 'left' | 'right'; labelY?: number; label?: string }> = {
  'smdc-pampanga': { x: 171, y: 188, side: 'left', labelY: 172 },
  'smdc-quezon-city': { x: 187, y: 203, side: 'right' },
  'megaworld-naia': { x: 186, y: 215, side: 'left', labelY: 226, label: 'NAIA' },
  'coastal-coast': { x: 227, y: 325, side: 'right', labelY: 316 },
  'sol-del-mar': { x: 231, y: 350, side: 'left' },
  'saint-dominique': { x: 253, y: 382, side: 'right' },
  'megaworld-davao': { x: 389, y: 544, side: 'right' },
};
const at = (x: number, y: number) => ({ left: `${x / 5}%`, top: `${y / 6.3}%` });
/** a mouse that moves, not a tap or a page that scrolls under a still mouse, as it does after a click on the map */
const onMouse = (point: () => void) => (e: PointerEvent) => { if (e.pointerType === 'mouse') point(); };
const countLabel = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`;

/** `children` is the page's heading, which sits above the list and beside the map */
export function PlaceFinder({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="finder">
      {children}
      <nav className="map" aria-label="Places on the map">
        <div className="map__in">
        <img src={withBase('/assets/img/philippines.svg')} alt="" width={500} height={630} />
        <ul>
          {byNorthToSouth.map((p) => {
            const pin = pins[p.slug];
            if (!pin) return null;
            return (
              <li key={p.slug} data-active={active === p.slug || undefined}>
                <span className="map__dot" style={at(pin.x, pin.y)} />
                <a className={`map__pin map__pin--${pin.side}`} style={at(pin.x, pin.labelY ?? pin.y)} href={`#${p.slug}`}
                  onPointerMove={onMouse(() => setActive(p.slug))} onFocus={() => setActive(p.slug)} onClick={() => setActive(p.slug)}>
                  <span>{pin.label ?? whereOf(p)}</span>
                </a>
              </li>
            );
          })}
        </ul>
        </div>
      </nav>
      <div className="finder__list" id="places">
        {islands.map((island, g) => {
          const places = byNorthToSouth.filter((p) => islandOf(p) === island);
          return (
            <section key={island} className="group" aria-labelledby={`g-${island}`} id={island.toLowerCase()}>
              <h2 className="group__name" id={`g-${island}`}>
                {island}<span className="vh">, </span><span className="group__count">{countLabel(places.length)}</span>
              </h2>
              <ul>
                {places.map((p, i) => (
                  <PlaceRow key={p.slug} p={p} eager={g === 0 && i === 0} active={active === p.slug} onPoint={() => setActive(p.slug)} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** one place: the whole row opens its page, and one link books it */
function PlaceRow({ p, eager, active, onPoint }: { p: Property; eager: boolean; active: boolean; onPoint: () => void }) {
  const where = whereOf(p);
  return (
    <li className="row" id={p.slug} data-active={active || undefined} onPointerMove={onMouse(onPoint)} onFocus={onPoint}>
      <div className="row__photo"><PlacePhoto photo={p.photo} subject={p.name} sizes="(max-width: 639px) calc(100vw - 32px), 400px" eager={eager} /></div>
      <h3 className="row__where"><a href={placePath(p)}>{where}</a></h3>
      <p className="row__name">{p.name}</p>
      <p className="row__layout" data-assumed="">{layoutLine(p)}</p>
      <p className="row__guests num" data-assumed="">Up to {p.guests} guests</p>
      <p className="row__price"><span data-assumed="" className="num">{peso(p.pricePerNight)}</span> a night</p>
      {directChannelOn
        ? <a className="link row__book" href={`/book/${p.slug}`} aria-label={`Request to book ${p.name}, ${where}`}>Request to book</a>
        : <a className="link row__book" href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`Book on Airbnb: ${p.name}, ${where}`}>Book on Airbnb</a>}
    </li>
  );
}
