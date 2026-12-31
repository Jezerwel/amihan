import type { NextConfig } from 'next';

// A Next.js server on Vercel (docs/adr/0001): the request page, the Dashboard and the jobs need one. The pages that
// can be static still are; `next build` decides per route.
const nextConfig: NextConfig = {
  images: { unoptimized: true },
  turbopack: { root: __dirname },
  // the credits used to be a plain file at this address
  async redirects() {
    return [{ source: '/credits.html', destination: '/credits', permanent: true }];
  },
  // Vercel has the browser ask again for every file in public/ on every page. A photograph is kept for a day, and shown
  // while a newer one is fetched after that.
  async headers() {
    return [{ source: '/assets/img/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }] }];
  },
  experimental: {
    // a Booking request carries its Proof of identity: a photo (downscaled in the browser) or a PDF of up to 4 MB.
    // Vercel refuses request bodies over 4.5 MB, so this stays under that.
    serverActions: { bodySizeLimit: '4.4mb' },
    // the 404 for addresses that match no page (app/global-not-found.tsx): the public pages and the Dashboard have
    // separate root layouts, so there is no single one to draw it in
    globalNotFound: true,
  },
};

export default nextConfig;
