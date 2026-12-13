import type { Metadata, Viewport } from 'next';
// Next's own 404 message, the one it showed here before the site had two root layouts
import NotFound from 'next/dist/client/components/builtin/not-found';
import SiteLayout, { metadata as siteMetadata, viewport as siteViewport } from './(site)/layout';

// An address that matches no page. With two root layouts (app/(site) and app/(staff)) Next has no single layout to
// draw a 404 in, so this page wraps its message in the public site's layout, as before.
export const metadata: Metadata = siteMetadata;
export const viewport: Viewport = siteViewport;

export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
