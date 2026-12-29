import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { PlaceFinder } from '@/components/PlaceFinder';
import { destinationBySlug, destinations, directChannelOn, lowestPrice, peso, placeData, site, srcSet } from '@/lib/site';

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
        item: placeData(p),
      })),
    },
  ],
};

// the client's own photograph of the beach in Boracay: the page opens on its sky
const beach = destinationBySlug('coastal-coast')!.photo;

// a sky, the finder and the seven places from north to south, and the two times every guest needs
export default function Home() {
  return (
    <SiteShell home>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <div className="sky">
        <img className="sky__photo" src={`/assets/img/photo-${beach.id}-960.webp`} srcSet={srcSet(beach)} sizes="(max-width: 799px) 240vw, 100vw"
          width={beach.width} height={beach.height} alt={beach.alt} fetchPriority="high" />
        <div className="wrap sky__text">
          <h1>{site.tagline}</h1>
          <p>
            Seven places to stay in the Philippines: a beach resort and six condo residences, from Pampanga in the
            north to Davao in the south, from <span data-assumed="" className="num">{peso(lowestPrice)}</span> a night.
          </p>
        </div>
      </div>
      <PlaceFinder />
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
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
