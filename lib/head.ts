import type { Metadata } from 'next';

// The favicons, shared by the public pages' and the Dashboard's root layouts.
export const siteIcons: Metadata['icons'] = {
  icon: [
    { url: '/assets/brand/amihan-favicon.svg', type: 'image/svg+xml' },
    { url: '/assets/brand/amihan-favicon-32.png', type: 'image/png', sizes: '32x32' },
  ],
  apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
};
