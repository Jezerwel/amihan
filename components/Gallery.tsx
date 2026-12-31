'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { PreloadPhoto, blurOf } from '@/components/places';
import { srcSet, type Photo } from '@/lib/site';

/**
 * A place's photographs: one strip at one height, an Embla carousel to swipe or step through with the buttons. It runs
 * on to the edge of the screen. The height is fixed (site.css) and each width comes from the picture, so nothing moves on load.
 */
export function Gallery({ photos, label }: { photos: readonly Photo[]; label: string }) {
  const many = photos.length > 1;
  const sizes = many ? '(max-width: 799px) 92vw, 900px' : '(max-width: 1439px) 100vw, 1312px';
  const [viewport, embla] = useEmblaCarousel({ align: 'start', containScroll: 'keepSnaps', active: many });
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!embla) return;
    const sync = () => setIndex(embla.selectedScrollSnap());
    sync();
    embla.on('select', sync).on('reInit', sync);
    return () => { embla.off('select', sync).off('reInit', sync); };
  }, [embla]);

  /** with reduced motion the carousel jumps instead of gliding */
  const go = useCallback((to: number) => {
    if (!embla) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    embla.scrollTo(to, calm);
  }, [embla]);

  // the ends stay focusable (aria-disabled, not disabled), so keyboard focus is never dropped on the last photograph
  return (
    <div className="gallery" role="group" aria-label={label} data-count={photos.length}>
      <PreloadPhoto photo={photos[0]} sizes={sizes} media="(max-width: 743.98px)" />
      <div className="gallery__viewport" ref={viewport}>
        <div className="gallery__track">
          {photos.map((p, i) => (
            <figure key={`${p.id}-${i}`} className="gallery__slide photo" style={blurOf(p)}>
              <img src={`/assets/img/photo-${p.id}-960.webp`} srcSet={srcSet(p)}
                sizes={sizes}
                width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async"
                draggable={false} data-source={p.own ? undefined : 'stand-in'} />
            </figure>
          ))}
        </div>
      </div>
      {many && (
        <div className="gallery__bar">
          <p className="gallery__count" aria-live="polite">{index + 1} of {photos.length}</p>
          <div className="gallery__buttons">
            <button type="button" className="gallery__btn" onClick={() => go(index - 1)} aria-disabled={index === 0} aria-label="Previous photograph">
              <IconChevronLeft size={20} stroke={1.75} aria-hidden />
            </button>
            <button type="button" className="gallery__btn" onClick={() => go(index + 1)} aria-disabled={index === photos.length - 1} aria-label="Next photograph">
              <IconChevronRight size={20} stroke={1.75} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
