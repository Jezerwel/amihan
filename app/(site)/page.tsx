import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { PlaceCard } from '@/components/PlaceCard';
import { PlacePhoto, byNorthToSouth, islandOf, islands } from '@/components/places';
import { destinationBySlug, destinations, directChannelOn, lowestPrice, peso, placePath, site } from '@/lib/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };

// structured data for search engines: the group and its seven places. Only facts the client has given: names, cities
// and check-in times. Prices, districts and photographs are stand-ins and are left out; there are no ratings to show.
const org = { '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: site.url, email: site.email,
  slogan: site.tagline, logo: `${site.url}/assets/brand/amihan-logo.svg` };
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    org,
    { '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, url: site.url, publisher: { '@id': org['@id'] } },
    {
      '@type': 'ItemList',
      name: `Places to stay by ${site.name}`,
      itemListElement: destinations.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': p.kind === 'resort' ? 'Resort' : 'LodgingBusiness',
          name: p.name,
          address: { '@type': 'PostalAddress', addressLocality: p.city, addressCountry: 'PH' },
          checkinTime: '14:00',
          checkoutTime: '11:00',
          url: `${site.url}${placePath(p)}`,
          parentOrganization: { '@id': org['@id'] },
        },
      })),
    },
  ],
};

const countLabel = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`;

// the opening leads with one picture: the coast by the resort, the one place on the sea
const resort = destinationBySlug('sol-del-mar')!;
const coast = resort.gallery?.[0] ?? resort.photo;

// the seven places, north to south by island group, and the two times every guest needs
export default function Home() {
  return (
    <SiteShell home>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <section className="wrap intro" aria-labelledby="intro-h">
        <div className="intro__text">
          <h1 id="intro-h">Seven places to stay in the Philippines</h1>
          <p>
            A beach resort and six condo residences, from Pampanga to Davao,
            from <span data-assumed="" className="num">{peso(lowestPrice)}</span> a night.
          </p>
          <a className="btn" href="#places">See the seven places</a>
        </div>
        <div className="intro__picture">
          <span className="intro__photo">
            <PlacePhoto photo={coast} subject={resort.name} eager
              sizes="(max-width: 1023px) calc(100vw - 32px), 680px" />
          </span>
          <p className="fact-line">
            <a href={placePath(resort)}>{resort.name}</a>, {resort.city}, from <span data-assumed="" className="num">{peso(resort.pricePerNight)}</span>
          </p>
        </div>
      </section>
      {islands.map((island, g) => {
        const here = byNorthToSouth.filter((p) => islandOf(p) === island);
        return (
          <section key={island} className="wrap group" aria-labelledby={`g-${island}`} id={g === 0 ? 'places' : island.toLowerCase()}>
            <div className="group__head">
              <h2 className="group__name" id={`g-${island}`}>{island}</h2>
              <p className="group__count">{countLabel(here.length)}</p>
            </div>
            <ul className="cards" data-list="">
              {here.map((p) => (
                <li key={p.slug}>
                  <PlaceCard p={p} actions
                    sizes={here.length === 1
                      ? '(max-width: 703px) calc(100vw - 32px), (max-width: 1023px) 50vw, 680px'
                      : '(max-width: 703px) calc(100vw - 32px), (max-width: 1103px) 50vw, 384px'} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className="band" id="booking" aria-labelledby="booking-h">
        <div className="wrap band__grid">
          <h2 id="booking-h">{directChannelOn ? 'Book with us, or on Airbnb' : 'Book your stay on Airbnb'}</h2>
          <div className="band__text">
            <p>
              {directChannelOn
                ? 'Choose your nights on a place\u2019s page and send us a request. We hold the nights for 24 hours and reply by email. You pay nothing until we accept.'
                : 'Every Amihan place is listed on Airbnb. You book, pay and message us there.'}
            </p>
            <dl className="band__times">
              <div><dt>Check-in from</dt><dd>{site.checkInTime}</dd><dd className="band__note">Self check-in</dd></div>
              <div><dt>Check-out by</dt><dd>{site.checkOutTime}</dd></div>
            </dl>
            <a className="btn btn--light" href="#places">Choose a place</a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
