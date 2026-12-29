import type { Metadata } from 'next';
import { connection } from 'next/server';
import { HomeView } from '@/components/HomeView';
import type { Availability } from '@/components/StaySearch';
import { manilaToday } from '@/lib/booking/dates';
import { destinations, directChannelOn, placeData, site } from '@/lib/site';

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

/** which nights are taken, read on each visit; null while the Direct channel is off, when the page is built ahead */
async function availability(): Promise<Availability> {
  if (!directChannelOn) return null;
  await connection();
  const now = new Date();
  try {
    const { takenStays } = await import('@/lib/server/stays');
    const taken = await Promise.all(destinations.map(async (p) => [p.slug, await takenStays(p.slug, now)] as const));
    return { today: manilaToday(now), taken: Object.fromEntries(taken) };
  } catch (e) {
    // the places still show when the database cannot be reached; only the search by date is missing
    console.error('home: could not read the taken nights', e);
    return null;
  }
}

export default async function Home() {
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <HomeView known={await availability()} />
    </>
  );
}
