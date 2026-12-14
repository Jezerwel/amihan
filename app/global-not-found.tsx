import type { Metadata, Viewport } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { byNorthToSouth } from '@/components/variants/shared';
import { peso, placePath, site } from '@/lib/site';
import SiteLayout, { metadata as siteMetadata, viewport as siteViewport } from './(site)/layout';

// An address that matches no page. With two root layouts (app/(site) and app/(staff)) Next has no single layout to
// draw a 404 in, so this page draws its own in the public site's layout: the site's header, a short register of the
// seven places to carry on from, and the way to write to us.
export const metadata: Metadata = { ...siteMetadata, title: 'Page not found | Amihan', robots: { index: false } };
export const viewport: Viewport = siteViewport;

/** the place, short: "Pampanga", "NAIA", "Antique" */
const placeOf = (location: string) => location.split(',')[0];

export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <SiteShell back={{ href: '/', label: 'All places' }}>
        <div className="v2-wrap v2-lost">
          <div>
            <h1>We can&rsquo;t find that page</h1>
            <p className="v2-lost__text">
              The link may be old, or a letter may be off. Every place we host is listed here, so you can carry on from one of them.
            </p>
            <p className="v2-lost__mail"><a href={`mailto:${site.email}`}>Email us</a> if you expected something here.</p>
          </div>
          <ul className="v2-lost__list" aria-label="Our places">
            {byNorthToSouth.map((p) => (
              <li key={p.slug}>
                <a href={placePath(p)} aria-label={`${p.name}, ${p.location}, ${peso(p.pricePerNight)} a night`}>
                  <span className="v2-lost__name">{p.name} <small>{placeOf(p.location)}</small></span>
                  <span className="v2-lost__price" data-assumed="">{peso(p.pricePerNight)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </SiteShell>
    </SiteLayout>
  );
}
