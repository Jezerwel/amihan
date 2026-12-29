import type { Metadata } from 'next';
import { connection } from 'next/server';
import { SiteShell } from '@/components/SiteShell';
import { StaySearch, type Availability } from '@/components/StaySearch';
import { manilaToday } from '@/lib/booking/dates';
import { HOLD_HOURS } from '@/lib/booking/rules';
import { searchFrom } from '@/lib/booking/search';
import { takenStays } from '@/lib/server/stays';
import { destinations, directChannelOn, lowestPrice, peso, placeData, site } from '@/lib/site';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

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

/** how long the page waits for the database before it opens without dates */
const DATABASE_WAIT_MS = 4000;

/** which nights are taken, read on each visit; null when this site cannot know */
async function availability(): Promise<Availability> {
  await connection();
  const now = new Date();
  const signal = AbortSignal.timeout(DATABASE_WAIT_MS);
  try {
    const taken = await Promise.all(destinations.map(async (p) => [p.slug, await takenStays(p.slug, now, signal)] as const));
    return { today: manilaToday(now), taken: Object.fromEntries(taken) };
  } catch (e) {
    // the places still show when the database cannot be reached; only the search by date is missing
    console.error('home: could not read the taken nights', e);
    return null;
  }
}

// the search bar and the places it finds, and the two times every guest needs
export default async function Home({ searchParams }: Props) {
  // read on the server, so a search in the address opens on its own results and nothing moves
  const known = directChannelOn ? await availability() : null;
  const start = searchFrom(await searchParams, known?.today);
  return (
    <SiteShell home>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <StaySearch known={known} start={start} intro={
        <>
          <h1>{site.tagline}</h1>
          <p>
            Seven places to stay in the Philippines: a beach resort and six condo residences, from Pampanga in the
            north to Davao in the south, from <span data-assumed="" className="num">{peso(lowestPrice)}</span> a night.
          </p>
        </>
      } />
      <section className="band" id="booking" aria-labelledby="booking-h">
        <div className="wrap band__grid">
          <h2 id="booking-h">{directChannelOn ? 'Book with us, or on Airbnb' : 'Book your stay on Airbnb'}</h2>
          <div className="band__text">
            <p>
              {directChannelOn
                ? `Choose your nights and send us a request. We hold them for ${HOLD_HOURS} hours and reply by email. You pay only after we accept.`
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
