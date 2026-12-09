import type { MetadataRoute } from 'next';
import { destinations, directChannelOn, site } from '@/lib/site';

// the public pages; a place's request page exists only where the Direct channel is on
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: 'weekly', priority: 1 },
    ...(directChannelOn
      ? destinations.map((p) => ({ url: `${site.url}/book/${p.slug}`, changeFrequency: 'daily' as const, priority: 0.8 }))
      : []),
    { url: `${site.url}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
