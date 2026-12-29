// Look B, Big names: the seven destinations are the page, set as large as the window allows. Pointing at a name brings
// up its photograph, and the page turns the colour of its island (Luzon navy, Visayas avocado, Mindanao charcoal).
import { PlacePhoto, factsLine, islands, layoutLine, whereOf, byNorthToSouth } from '@/components/places';
import { amenityLabel, peso, photosOf, srcSet, type Property } from '@/lib/site';
import { Book, Booking, Channels, Has, Intro, Price, Shell, Times, Where, countLabel, inIsland, nearest, pageOf } from './parts';

export function NamesHome() {
  return (
    <Shell look="names" logo="white" home island="Luzon">
      <div className="opening" data-names>
        <div className="opening__intro"><Intro /></div>
        <div className="index" id="places">
          {islands.map((island) => (
            <section key={island} id={island.toLowerCase()} data-island={island} aria-labelledby={`g-${island}`}>
              <h2 id={`g-${island}`}>{island} <span>{countLabel(inIsland(island).length)}</span></h2>
              <ul>
                {inIsland(island).map((p) => (
                  <li key={p.slug} id={p.slug} data-name={p.slug} data-in={p.island} data-on={p === byNorthToSouth[0] || undefined}>
                    <h3><a href={pageOf('names', p)}>{whereOf(p)}</a></h3>
                    <div className="shot"><PlacePhoto photo={p.photo} sizes="(max-width: 999px) 100vw, 520px" eager={p === byNorthToSouth[0]} /></div>
                    <div className="facts">
                      <p>{p.name}</p>
                      <p data-assumed="">{factsLine(p)}</p>
                      <Price p={p} />
                      <Book p={p} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <section className="compare" aria-labelledby="compare-h">
        <h2 id="compare-h">All seven, side by side</h2>
        <table>
          <thead><tr><th scope="col">Place</th><th scope="col">Layout</th><th scope="col">Guests</th><th scope="col">What it has</th><th scope="col">A night</th></tr></thead>
          <tbody>
            {byNorthToSouth.map((p) => (
              <tr key={p.slug}>
                <th scope="row"><a href={pageOf('names', p)}>{whereOf(p)}</a><span>{p.name}</span></th>
                <td data-assumed="">{layoutLine(p)}</td>
                <td className="num" data-assumed=""><span className="phone">Up to </span>{p.guests}<span className="phone"> guests</span></td>
                <td data-assumed="">{p.amenities.map((a) => amenityLabel[a]).join(', ')}</td>
                <td className="num" data-assumed="">{peso(p.pricePerNight)}<span className="phone"> a night</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Booking />
    </Shell>
  );
}

const Photo = ({ f, eager }: { f: Property['photo']; eager?: boolean }) => (
  <img src={`/assets/img/photo-${f.id}-960.webp`} srcSet={srcSet(f)} sizes="(max-width: 999px) 100vw, 56vw" width={f.width} height={f.height} alt={f.alt}
    loading={eager ? 'eager' : 'lazy'} data-source={f.own ? undefined : 'stand-in'} />
);

export function NamesPlace({ p }: { p: Property }) {
  const [first, ...rest] = photosOf(p);
  return (
    <Shell look="names" logo="white" island={p.island}>
      <article className="split">
        <div className="split__name">
          <div>
            <h1>{whereOf(p)}</h1>
            <p className="split__sub">{p.name}</p>
          </div>
          <div className="split__book">
            <p data-assumed="">{factsLine(p)}</p>
            <Price p={p} /><Book p={p} className="btn" /><Channels p={p} />
          </div>
        </div>
        <div className="split__stack">
          <Photo f={first} eager />
          <div className="split__text">
            <p className="summary" data-assumed="">{p.summary}</p>
            <Where p={p} />
            <Has p={p} />
            <Times />
          </div>
          {rest.map((f) => <Photo key={f.id} f={f} />)}
        </div>
      </article>
      <section className="next" aria-labelledby="more-h">
        <h2 id="more-h">More places to stay</h2>
        <ul>{nearest(p).map((o) => (
          <li key={o.slug} data-island={o.island}><a href={pageOf('names', o)}><span>{whereOf(o)}</span><span className="num" data-assumed="">{peso(o.pricePerNight)} a night</span></a></li>
        ))}</ul>
      </section>
    </Shell>
  );
}
