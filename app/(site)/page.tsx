import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { PlaceFinder } from '@/components/PlaceFinder';
import { destinations, directChannelOn, lowestPrice, peso, placePath, site } from '@/lib/site';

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

// the seven places, north to south beside a map, and the two times every guest needs
export default function Home() {
  return (
    <SiteShell home>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <div className="wrap">
        <PlaceFinder>
          <div className="intro">
            <h1>Seven places to stay in the Philippines</h1>
            <p>
              A beach resort and six condo residences, from Pampanga in the north to Davao in the south,
              from <span data-assumed="" className="num">{peso(lowestPrice)}</span> a night.
            </p>
          </div>
        </PlaceFinder>
      </div>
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
