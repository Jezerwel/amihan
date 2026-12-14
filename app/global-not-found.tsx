import type { Metadata, Viewport } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { byNorthToSouth } from '@/components/places';
import { peso, placePath } from '@/lib/site';
import SiteLayout, { metadata as siteMetadata, viewport as siteViewport } from './(site)/layout';

// An address that matches no page. With two root layouts (app/(site) and app/(staff)) Next has no single layout to
// draw a 404 in, so this page draws its own in the public site's layout: the header and the seven places to carry on from.
export const metadata: Metadata = { ...siteMetadata, title: 'Page not found | Amihan', robots: { index: false } };
export const viewport: Viewport = siteViewport;

export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <SiteShell>
        <div className="wrap lost">
          <h1>We can&rsquo;t find that page</h1>
          <ul className="lost__list" aria-label="Our places">
            {byNorthToSouth.map((p) => (
              <li key={p.slug}>
                <a href={placePath(p)}>
                  <span>{p.name}, {p.location.split(',')[0]}</span>
                  <span data-assumed="">{peso(p.pricePerNight)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </SiteShell>
    </SiteLayout>
  );
}
