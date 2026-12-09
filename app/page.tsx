import type { Metadata } from 'next';
import { RegisterPage } from '@/components/variants/RegisterPage';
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

// the register, reading itself as it scrolls; the amihan drifts behind it all, gusts with the scroll and carries each
// photograph into the frame
export default function Home() {
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <RegisterPage mode="reads" wind gust />
    </>
  );
}
