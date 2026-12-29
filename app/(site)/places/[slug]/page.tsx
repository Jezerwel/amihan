import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/SiteShell';
import { BookBar, PlaceBody } from '@/components/PlaceBody';
import { MorePlaces } from '@/components/PlaceExtras';
import { factsLine } from '@/components/places';
import { destinationBySlug, destinations, peso, placeData, placePath, site } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

// one page for each of the seven places, built ahead; any other slug is a 404
export const dynamicParams = false;
export const generateStaticParams = () => destinations.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = destinationBySlug((await params).slug);
  if (!p) return {};
  const title = `${p.name}, ${p.location} | Amihan`;
  const description = `${p.name} in ${p.location}: ${factsLine(p)}, ${peso(p.pricePerNight)} a night. Check-in from ${site.checkInTime}, self check-in, check-out by ${site.checkOutTime}.`;
  // the share card: the place's photograph cropped to 1200 × 630 (scripts/build-share-images.py)
  const image = { url: `/assets/img/share-${p.slug}.jpg`, width: 1200, height: 630, alt: p.photo.alt };
  return {
    title,
    description,
    alternates: { canonical: placePath(p) },
    openGraph: { type: 'website', siteName: site.name, locale: 'en_PH', url: placePath(p), title, description, images: image },
  };
}

export default async function PlacePage({ params }: Props) {
  const p = destinationBySlug((await params).slug);
  if (!p) notFound();
  const structuredData = { '@context': 'https://schema.org', ...placeData(p) };
  return (
    <SiteShell back={{ href: `/#${p.island.toLowerCase()}`, label: 'All places' }}>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <article className="wrap place" data-island={p.island}>
        <PlaceBody p={p} />
        <MorePlaces p={p} />
      </article>
      <BookBar p={p} />
    </SiteShell>
  );
}
