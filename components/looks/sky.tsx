// Look A, Open sky: the brand kit's logo stands in a sky, so the site opens on one. White page, photographs carry the
// colour, and a finder on the horizon narrows the seven by island and number of guests.
import { PlacePhoto, factsLine, islands, whereOf } from '@/components/places';
import { destinationBySlug, photosOf, srcSet, type Property } from '@/lib/site';
import { Book, Booking, Channels, Has, Intro, Price, Shell, Times, Where, countLabel, inIsland, nearest, pageOf } from './parts';

const hero = destinationBySlug('coastal-coast')!.photo;

const Tile = ({ p, sizes }: { p: Property; sizes: string }) => (
  <li className="tile" id={p.slug} data-guests={p.guests} data-in={p.island}>
    <a href={pageOf('sky', p)} className="tile__photo" tabIndex={-1} aria-hidden="true"><PlacePhoto photo={p.photo} sizes={sizes} /></a>
    <div className="tile__text">
      <h3><a href={pageOf('sky', p)}>{whereOf(p)}</a></h3>
      <Price p={p} />
      <p>{p.name}<br /><span data-assumed="">{factsLine(p)}</span></p>
      <Book p={p} />
    </div>
  </li>
);

export function SkyHome() {
  return (
    <Shell look="sky" logo="navy" home>
      <section className="hero">
        <img className="hero__photo" src={`/assets/img/photo-${hero.id}.webp`} srcSet={srcSet(hero)} sizes="100vw" width={hero.width} height={hero.height} alt={hero.alt} />
        <div className="hero__text"><Intro /></div>
      </section>
      <form className="find" data-find aria-label="Find a place">
        <fieldset>
          <legend>Where</legend>
          {['All', ...islands].map((v) => (
            <label key={v}><input type="radio" name="island" value={v} defaultChecked={v === 'All'} /><span>{v === 'All' ? 'Anywhere' : v}</span></label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Guests</legend>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n}><input type="radio" name="guests" value={n} defaultChecked={n === 1} /><span className="num">{n}</span></label>
          ))}
        </fieldset>
        <p role="status" data-find-count>7 places</p>
      </form>
      <div id="places" className="places">
        {islands.map((island) => (
          <section key={island} id={island.toLowerCase()} data-group aria-labelledby={`g-${island}`}>
            <h2 id={`g-${island}`}>{island} <span className="count">{countLabel(inIsland(island).length)}</span></h2>
            <ul className={`tiles tiles--${island.toLowerCase()}`}>
              {inIsland(island).map((p) => <Tile key={p.slug} p={p} sizes={p.slug === 'coastal-coast' ? '(max-width: 799px) 100vw, 1312px' : '(max-width: 799px) 100vw, 760px'} />)}
            </ul>
          </section>
        ))}
        <p className="none" data-find-none hidden>No place there sleeps that many. Please choose fewer guests, or look anywhere.</p>
      </div>
      <Booking />
    </Shell>
  );
}

export function SkyPlace({ p }: { p: Property }) {
  const photos = photosOf(p);
  return (
    <Shell look="sky" logo="navy">
      <article>
        <header className="title"><h1>{p.name}</h1><Where p={p} /></header>
        <div className="film" data-count={photos.length} tabIndex={photos.length > 1 ? 0 : undefined} role="group" aria-label={`Photographs of ${p.name}`}>
          {photos.map((f, i) => (
            <img key={f.id} src={`/assets/img/photo-${f.id}-960.webp`} srcSet={srcSet(f)} sizes="(max-width: 799px) 90vw, 860px" width={f.width} height={f.height} alt={f.alt}
              loading={i < 2 ? 'eager' : 'lazy'} data-source={f.own ? undefined : 'stand-in'} />
          ))}
        </div>
        {photos.length > 1 && (
          <div className="film__bar">
            <p>{photos.length} photographs</p>
            <button type="button" data-film="-1">Previous</button><button type="button" data-film="1">Next</button>
          </div>
        )}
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
        <section className="places more" aria-labelledby="more-h">
          <h2 id="more-h">More places to stay</h2>
          <ul className="tiles tiles--more">{nearest(p).map((o) => <Tile key={o.slug} p={o} sizes="(max-width: 799px) 100vw, 420px" />)}</ul>
        </section>
      </article>
    </Shell>
  );
}
