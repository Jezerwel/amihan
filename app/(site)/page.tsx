import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { PlaceCard } from '@/components/PlaceCard';
import { byNorthToSouth, islandOf, islands } from '@/components/places';
import { destinations, placePath, site } from '@/lib/site';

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

// the seven places, north to south by island group, and the two times every guest needs
export default function Home() {
  return (
    <SiteShell home>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <div className="wrap">
        <div className="intro"><h1>Seven places to stay in the Philippines</h1></div>
        <div id="places">
          {islands.map((island, g) => (
            <section key={island} className="group" aria-labelledby={`g-${island}`} id={island.toLowerCase()}>
              <h2 className="group__name" id={`g-${island}`}>{island}</h2>
              <ul className="cards">
                {byNorthToSouth.filter((p) => islandOf(p) === island).map((p, i) => (
                  <li key={p.slug}>
                    <PlaceCard p={p} eager={g === 0 && i === 0}
                      sizes="(max-width: 703px) calc(100vw - 32px), (max-width: 1103px) 50vw, 384px" />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <dl className="times" id="booking">
          <div><dt>Check-in from</dt><dd>{site.checkInTime}</dd></div>
          <div><dt>Check-out by</dt><dd>{site.checkOutTime}</dd></div>
        </dl>
      </div>
    </SiteShell>
  );
}
