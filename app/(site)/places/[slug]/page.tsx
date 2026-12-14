import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/SiteShell';
import { Body } from '@/components/CondoDetails';
import { MorePlaces, WhatToKnow } from '@/components/PlaceExtras';
import { factsLine, islandOf } from '@/components/variants/shared';
import { destinationBySlug, destinations, peso, placePath, site, withBase } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

// one page for each of the seven places, built ahead; any other slug is a 404
export const dynamicParams = false;
export const generateStaticParams = () => destinations.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = destinationBySlug((await params).slug);
  if (!p) return {};
  const title = `${p.name}, ${p.location} | Amihan`;
  const description = `${p.name} in ${p.location}: ${factsLine(p)}, ${peso(p.pricePerNight)} a night. Check-in ${site.checkIn.toLowerCase()}, check-out ${site.checkOut.toLowerCase()}.`;
  // the share card: the place's photograph cropped to 1200 × 630 (scripts/build-share-images.py)
  const image = { url: withBase(`/assets/img/share-${p.slug}.jpg`), width: 1200, height: 630, alt: p.photo.alt };
  return {
    title,
    description,
    alternates: { canonical: placePath(p) },
    openGraph: { type: 'website', siteName: site.name, locale: 'en_PH', url: placePath(p), title, description, images: image },
    twitter: { card: 'summary_large_image', title, description, images: image },
  };
}

export default async function PlacePage({ params }: Props) {
  const p = destinationBySlug((await params).slug);
  if (!p) notFound();
  // structured data: only facts the client has given (name, city, check-in times); prices and photographs are stand-ins
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': p.kind === 'resort' ? 'Resort' : 'LodgingBusiness',
    name: p.name,
    url: `${site.url}${placePath(p)}`,
    address: { '@type': 'PostalAddress', addressLocality: p.city, addressCountry: 'PH' },
    checkinTime: '14:00',
    checkoutTime: '11:00',
    parentOrganization: { '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: site.url },
  };
  return (
    <SiteShell back={{ href: `/#${islandOf(p).toLowerCase()}`, label: 'All places' }}>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <article className="v2-wrap place">
        {/* the kind and island group above the name, as a small label (after KOBU's hotel pages) */}
        <Body condo={p} title={<div className="place__title">
          <p className="place__eyebrow">{p.kind === 'resort' ? 'Beach resort' : 'Condo residence'} in {islandOf(p) === 'Visayas' ? 'the Visayas' : islandOf(p)}</p>
          <h1 className="details__title">{p.name}</h1>
        </div>} />
        <WhatToKnow p={p} />
        <MorePlaces p={p} />
      </article>
    </SiteShell>
  );
}
