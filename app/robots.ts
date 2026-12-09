import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

// search engines may read the public pages; the Dashboard, sign-in and the server routes stay out
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/dashboard', '/sign-in', '/auth', '/api'] },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
