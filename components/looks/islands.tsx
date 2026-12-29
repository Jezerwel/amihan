// Look C, Island map: the page is the country. The sea is Blue Green, the land Warm Ivory, and every place is a card
// tied to its spot, read from north to south. On a phone the map stays on top and moves to the place being read.
import type { CSSProperties } from 'react';
import { PlacePhoto, factsLine, islands, whereOf, byNorthToSouth } from '@/components/places';
import { photosOf, srcSet, type Property } from '@/lib/site';
import { Book, Booking, Channels, Has, Intro, Price, Shell, Times, Where, countLabel, inIsland, nearest, pageOf } from './parts';

/** each place on philippines.svg (500 × 630), and its card's corner on the 1200 px wide canvas */
const spots: Record<string, { x: number; y: number; card: [number, number] }> = {
  'smdc-pampanga': { x: 171, y: 188, card: [0, 548] },
  'smdc-quezon-city': { x: 187, y: 203, card: [900, 360] },
  'megaworld-naia': { x: 186, y: 215, card: [0, 924] },
  'coastal-coast': { x: 227, y: 325, card: [900, 740] },
  'sol-del-mar': { x: 231, y: 350, card: [0, 1300] },
  'saint-dominique': { x: 253, y: 382, card: [900, 1120] },
  'megaworld-davao': { x: 389, y: 544, card: [540, 1420] },
};
const cardWidth = 300;
/** a point of the map on the canvas */
const onCanvas = ({ x, y }: { x: number; y: number }) => ({ x: 600 + (x - 190) * 2.7, y: 100 + y * 2.7 });

const Card = ({ p }: { p: Property }) => {
  const { x, y, card: [left, top] } = spots[p.slug];
  return (
    <li className="card" id={p.slug} data-x={x} data-y={y} style={{ '--x': `${left}px`, '--y': `${top}px` } as CSSProperties}>
      <PlacePhoto photo={p.photo} sizes="(max-width: 1247px) 100vw, 300px" />
      <div>
        <h3><a href={pageOf('islands', p)}>{whereOf(p)}</a></h3>
        <p>{p.name}</p>
        <p data-assumed="">{factsLine(p)}</p>
        <div className="card__end"><Price p={p} /><Book p={p} /></div>
      </div>
    </li>
  );
};

export function IslandsHome() {
  return (
    <Shell look="islands" logo="white" home>
      <div className="sea">
        <div className="canvas">
          <div className="hello">
            <Intro />
            <ul className="jump">{islands.map((i) => <li key={i}><a href={`#${inIsland(i)[0].slug}`}>{i} <span>{countLabel(inIsland(i).length)}</span></a></li>)}</ul>
          </div>
          <div className="chart" data-chart aria-hidden="true">
            <div className="chart__in">
              <img src="/looks/philippines-ivory.svg" alt="" width={1350} height={1701} />
              {byNorthToSouth.map((p) => <i key={p.slug} data-dot={p.slug} style={{ left: `${spots[p.slug].x / 5}%`, top: `${spots[p.slug].y / 6.3}%` }} />)}
            </div>
          </div>
          <svg className="ties" width={1200} height={1840} viewBox="0 0 1200 1840" aria-hidden="true">
            {byNorthToSouth.map((p) => {
              const at = onCanvas(spots[p.slug]);
              const [left, top] = spots[p.slug].card;
              return <path key={p.slug} data-tie={p.slug} d={`M${left > at.x ? left : left + cardWidth} ${top + 100}L${at.x} ${at.y}`} />;
            })}
          </svg>
          <h2 className="vh">The seven places, north to south</h2>
          <ul className="cards" id="places">{byNorthToSouth.map((p) => <Card key={p.slug} p={p} />)}</ul>
        </div>
      </div>
      <Booking />
    </Shell>
  );
}

export function IslandsPlace({ p }: { p: Property }) {
  const { x, y } = spots[p.slug];
  const photos = photosOf(p);
  const near = nearest(p);
  return (
    <Shell look="islands" logo="white">
      <article>
        <div className="spot">
          <div className="spot__map" style={{ '--px': x / 500, '--py': y / 630 } as CSSProperties} aria-hidden="true">
            <img src="/looks/philippines-ivory.svg" alt="" width={2000} height={2520} />
            {byNorthToSouth.map((o) => <i key={o.slug} data-here={o === p || undefined} style={{ left: `${spots[o.slug].x / 5}%`, top: `${spots[o.slug].y / 6.3}%` }} />)}
          </div>
          <div className="spot__in">
            <header><h1>{p.name}</h1><Where p={p} /></header>
          </div>
        </div>
        <div className="wall" data-count={Math.min(photos.length, 5)}>
          {photos.map((f, i) => (
            <img key={f.id} src={`/assets/img/photo-${f.id}-960.webp`} srcSet={srcSet(f)} sizes="(max-width: 799px) 100vw, 800px" width={f.width} height={f.height} alt={f.alt}
              loading={i < 2 ? 'eager' : 'lazy'} data-source={f.own ? undefined : 'stand-in'} />
          ))}
        </div>
        <div className="body">
          <div>
            <p className="summary" data-assumed="">{p.summary}</p>
            <p data-assumed="">{factsLine(p)}</p>
            <Has p={p} />
          </div>
          <section className="panel" aria-label="Book this place">
            <Price p={p} /><Book p={p} className="btn" /><Channels p={p} /><Times />
          </section>
        </div>
        <section className="near" aria-labelledby="more-h">
          <h2 id="more-h">More places to stay</h2>
          <ul>{near.map((o) => <Card key={o.slug} p={o} />)}</ul>
        </section>
      </article>
    </Shell>
  );
}
