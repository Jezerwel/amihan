// The seven places in order, and the small pieces every page shows them with. Every fact comes from lib/site.ts;
// the island group is geography, derived here so lib/site.ts stays untouched.
import { destinations, srcSet, withBase, type Photo, type Property } from '@/lib/site';

export type Island = 'Luzon' | 'Visayas' | 'Mindanao';

const islandBySlug: Record<string, Island> = {
  'smdc-pampanga': 'Luzon', 'smdc-quezon-city': 'Luzon', 'megaworld-naia': 'Luzon',
  'coastal-coast': 'Visayas', 'sol-del-mar': 'Visayas', 'saint-dominique': 'Visayas',
  'megaworld-davao': 'Mindanao',
};
export const islandOf = (p: Property): Island => islandBySlug[p.slug] ?? 'Luzon';

/** the seven places from north to south */
const northToSouth = ['smdc-pampanga', 'smdc-quezon-city', 'megaworld-naia', 'coastal-coast', 'sol-del-mar', 'saint-dominique', 'megaworld-davao'];
export const byNorthToSouth: readonly Property[] = [...destinations].sort(
  (a, b) => northToSouth.indexOf(a.slug) - northToSouth.indexOf(b.slug),
);

export const islands: readonly Island[] = ['Luzon', 'Visayas', 'Mindanao'];

/** where a place is, as its heading in a list: two pairs of places share a name, so the city tells them apart */
export const whereOf = (p: Property) => p.location.replace(/, Philippines$/, '');

/** the layout and size: "Studio, 24 m²" */
export const layoutLine = (p: Property) => [p.layout, p.areaM2 ? `${p.areaM2} m²` : null].filter(Boolean).join(', ');

/** the layout, size and guests in one line: "Studio, 24 m², up to 2 guests" */
export const factsLine = (p: Property) =>
  `${layoutLine(p)}, up to ${p.guests} guests`;

/** a place's stand-in photograph at its published widths */
export function PlacePhoto({ photo, sizes, className, subject, eager = false }: {
  photo: Photo; sizes: string; className?: string; subject: string; eager?: boolean;
}) {
  return (
    <img className={className} src={withBase(`/assets/img/photo-${photo.id}-960.webp`)} srcSet={srcSet(photo)}
      sizes={sizes} width={photo.width} height={photo.height} alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'} decoding="async" data-source="stand-in" data-subject={subject} />
  );
}
