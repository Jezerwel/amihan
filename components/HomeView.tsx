// The home page: the search bar, the places it finds, and the two times every guest needs.
import { SiteShell } from '@/components/SiteShell';
import { StaySearch, type Availability } from '@/components/StaySearch';
import { directChannelOn, lowestPrice, peso, site } from '@/lib/site';

export function HomeView({ known }: { known: Availability }) {
  return (
    <SiteShell home>
      <StaySearch known={known} intro={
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
