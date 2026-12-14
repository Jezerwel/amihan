// The register page shell, for `/`: `wind` puts the amihan behind the title, the register and the booking field;
// `gust` changes the frame's photographs in a gust of it.
import { display, rootFaces, text } from '@/components/fonts';
import { Register, type FrameMode } from '@/components/variants/Register';
import { WindField } from '@/components/variants/WindField';
import { directChannelOn, lowestPrice, peso, site, withBase } from '@/lib/site';
import '@/components/variants/v2.css';

export function RegisterPage({ mode = 'hover', wind = false, gust = false }: { mode?: FrameMode; wind?: boolean; gust?: boolean }) {
  return (
    <div className={`v2 v2--${mode}${wind ? ' v2--wind' : ''}${gust ? ' v2--gust' : ''} ${display.variable} ${text.variable}`}>
      {/* the faces on :root as well, for the details dialog and drawer, which portal out of this element */}
      <style>{rootFaces}</style>
      <a className="v2-skip" href="#top">Skip to content</a>
      <header className="v2-top">
        <div className="v2-wrap v2-top__bar">
          <a href="#top" className="v2-logo" aria-label={site.name}>
            <img src={withBase('/assets/brand/amihan-lockup.svg')} alt="" width={180} height={46} />
          </a>
          <nav aria-label="Main" className="v2-nav">
            <a className="v2-nav__phone" href="#luzon">Places</a>
            <a href="#luzon">Luzon</a>
            <a href="#visayas">Visayas</a>
            <a href="#mindanao">Mindanao</a>
            <a href="#booking">Booking</a>
          </nav>
        </div>
      </header>

      {/* the sections sit in a div: the kit's system.css sizes every `main > section` to a screen */}
      <main id="top" tabIndex={-1}>
        {/* one field behind the title and the whole register, carried by the scroll and gusted by its speed */}
        {wind && <WindField tone="cream" className="v2-wind v2-wind--page" follow strength={0.8}
          avoid=".v2-intro h1, .v2-intro p, .v2-group__name, .v2-row__name, .v2-row__price, .v2-row__actions, .v2-row__thumb, .v2-index__stick" />}
        <div className="v2-wrap">
          <div className="v2-intro">
            <h1>Seven places to stay in the Philippines</h1>
            <p>
              Welcome to Amihan. A beach resort and six condo residences, from Pampanga in the north to Davao in the south,
              from <span data-assumed="">{peso(lowestPrice)}</span> a night. {directChannelOn ? 'Send us a request, or book on Airbnb.' : 'You book each one on Airbnb.'}
            </p>
          </div>
          <Register mode={mode} gust={gust} />
        </div>
      </main>

      <section className="v2-booking" id="booking" aria-labelledby="v2-booking-h">
        <div className="v2-wrap v2-booking__grid">
          <h2 id="v2-booking-h">{directChannelOn ? 'Book with us, or on Airbnb' : 'Book your stay on Airbnb'}</h2>
          <div className="v2-booking__text">
            {directChannelOn ? <p>
              Choose your nights on a place&rsquo;s page and send us a request. We hold the nights for you for 24 hours
              and reply by email. Once we accept, we send the payment details; you pay nothing before that. Every place
              is also on Airbnb, if you would rather book there. We look forward to welcoming you.
            </p> : <p>
              Every Amihan place is listed on Airbnb. You book, pay and message us there, and Airbnb pays us only
              after you check in. We look forward to welcoming you.
            </p>}
            <dl>
              <div><dt>Check-in from</dt><dd><span className="v2-time">{site.checkInTime}</span><span className="v2-time-note">Self check-in</span></dd></div>
              <div><dt>Check-out by</dt><dd><span className="v2-time">{site.checkOutTime}</span></dd></div>
            </dl>
          </div>
        </div>
      </section>

      <footer className="v2-footer">
        <div className="v2-wrap v2-footer__grid">
          <img className="v2-footer__logo" src={withBase('/assets/brand/amihan-logo.svg')} alt={site.name} width={900} height={500} />
          <p className="v2-footer__tagline">{site.tagline}</p>
          <ul className="v2-footer__links">
            <li><a href="#luzon">Luzon</a></li>
            <li><a href="#visayas">Visayas</a></li>
            <li><a href="#mindanao">Mindanao</a></li>
            {directChannelOn && <li><a href="/privacy">Privacy</a></li>}
            <li><a href="https://www.airbnb.com/help" target="_blank" rel="noopener">Airbnb help</a></li>
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href={withBase('/credits')}>Photographs via Wikimedia Commons</a></li>
          </ul>
          <p className="v2-footer__legal">&copy; 2026 {site.name}</p>
        </div>
      </footer>
    </div>
  );
}
