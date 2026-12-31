// The seven places in order, and the small pieces every page shows them with. Every fact comes from lib/site.ts.
import { destinations, srcSet, type Island, type Photo, type Property } from '@/lib/site';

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

/** Asks for a photograph on the first screen before the layout is known, only where `media` shows it. A place's page holds
 *  a grid and a strip and hides one with CSS: a hidden lazy photograph is never downloaded, a hidden eager one is. */
export const PreloadPhoto = ({ photo, sizes, media }: { photo: Photo; sizes: string; media: string }) =>
  <link rel="preload" as="image" imageSrcSet={srcSet(photo)} imageSizes={sizes} media={media} fetchPriority="high" />;

/** a place's photograph at its published widths; `first` is for the one photograph a page opens on */
export function PlacePhoto({ photo, sizes, first = false }: { photo: Photo; sizes: string; first?: boolean }) {
  return (
    <img src={`/assets/img/photo-${photo.id}-960.webp`} srcSet={srcSet(photo)}
      sizes={sizes} width={photo.width} height={photo.height} alt={photo.alt}
      loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" data-source={photo.own ? undefined : 'stand-in'} />
  );
}
