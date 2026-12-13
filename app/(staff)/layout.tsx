import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { site } from '@/lib/site';
import { siteIcons } from '@/lib/head';

// The Dashboard's root layout: none of the public site's kit stylesheets or scripts, only its own Tailwind CSS
// (app/(staff)/dashboard/layout.tsx). Moving between this and the public pages is a full page load.
export const metadata: Metadata = { metadataBase: new URL(site.url), icons: siteIcons };

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
