import type { MetadataRoute } from 'next';
import { destinations, directChannelOn, placePath, site } from '@/lib/site';

// the public pages: home, each place's page and, only where the Direct channel is on, each place's request page
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: 'weekly', priority: 1 },
    ...destinations.map((p) => ({ url: `${site.url}${placePath(p)}`, changeFrequency: 'weekly' as const, priority: 0.9 })),
    ...(directChannelOn
      ? destinations.map((p) => ({ url: `${site.url}/book/${p.slug}`, changeFrequency: 'daily' as const, priority: 0.8 }))
      : []),
    { url: `${site.url}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
