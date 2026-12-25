import type { Metadata, Viewport } from 'next';
import { NotFoundBody } from '@/components/NotFoundBody';
import SiteLayout, { metadata as siteMetadata, viewport as siteViewport } from './(site)/layout';

// An address that matches no page. With two root layouts (app/(site) and app/(staff)) Next has no single layout to
// draw a 404 in, so this page draws its own in the public site's layout: the header and the seven places to carry on from.
export const metadata: Metadata = { ...siteMetadata, title: 'Page not found | Amihan', robots: { index: false } };
export const viewport: Viewport = siteViewport;

export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFoundBody />
    </SiteLayout>
  );
}
