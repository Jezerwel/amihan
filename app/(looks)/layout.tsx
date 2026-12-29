import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { display, text } from '@/components/fonts';
import { siteIcons } from '@/lib/head';
import './looks.css';

// Three looks to choose from. Not linked from the site and kept out of search; the chosen one replaces app/(site)'s look.
export const metadata: Metadata = { title: 'Amihan: a look to choose from', robots: { index: false, follow: false }, icons: siteIcons };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function LooksLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <Script src="/looks/looks.js" />
      </body>
    </html>
  );
}
