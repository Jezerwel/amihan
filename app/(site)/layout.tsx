import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { display, text } from '@/components/fonts';
import './site.css';
import { directChannelOn, site, withBase } from '@/lib/site';
import { siteIcons } from '@/lib/head';

// The public pages' root layout: the two faces and the one stylesheet (site.css), both in the page head, so nothing
// arrives after the first paint. The Dashboard has its own root layout in app/(staff).

const title = 'Amihan Luxury Estate Collection: condos and a resort in the Philippines';
const howToBook = directChannelOn ? 'Send us a request, or book on Airbnb.' : 'Book on Airbnb.';
const description =
  `Six condo residences and a beach resort, from Boracay and Antique to Iloilo, Manila and Davao. See each place. ${howToBook}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  icons: siteIcons,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_PH', title, description: `Seven places to stay across the Philippines. ${howToBook}`, images: withBase('/share.jpg') },
  twitter: { card: 'summary_large_image' },
  // canonical: each public page sets its own (a canonical here would pass down to every page)
  other: { 'site-kind': 'other', 'page-type': 'place', 'page-kind': 'place' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f3eee5',
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
