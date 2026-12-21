'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { srcSet, withBase, type Photo } from '@/lib/site';

/**
 * A place's photographs. On a wide screen they sit side by side; below 760px they become an Embla carousel to swipe,
 * with previous and next buttons and a counter. Every frame has a fixed shape (site.css), so nothing moves on load.
 */
export function Gallery({ photos, label }: { photos: readonly Photo[]; label: string }) {
  const many = photos.length > 1;
  const [viewport, embla] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps', active: many, breakpoints: { '(min-width: 760px)': { active: false } } });
  const [index, setIndex] = useState(0);
  const [ends, setEnds] = useState({ prev: false, next: many });

  useEffect(() => {
    if (!embla) return;
    const sync = () => {
      setIndex(embla.selectedScrollSnap());
      setEnds({ prev: embla.canScrollPrev(), next: embla.canScrollNext() });
    };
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
      <div className="gallery__viewport" ref={viewport}>
        <div className="gallery__track">
          {photos.map((p, i) => (
            <figure key={`${p.id}-${i}`} className="gallery__slide">
              <img src={withBase(`/assets/img/photo-${p.id}-960.webp`)} srcSet={srcSet(p)}
                sizes={many ? `(max-width: 759px) calc(100vw - 32px), ${i === 0 ? 800 : 400}px` : '(max-width: 1295px) calc(100vw - 32px), 1200px'}
                width={p.width} height={p.height} alt={p.alt} loading={i === 0 ? 'eager' : 'lazy'} decoding="async"
                draggable={false} data-source="stand-in" />
            </figure>
          ))}
        </div>
      </div>
      {many && (
        <div className="gallery__bar">
          <p className="gallery__count" aria-live="polite">{index + 1} of {photos.length}</p>
          <div className="gallery__buttons">
            <button type="button" className="gallery__btn" onClick={() => go(index - 1)} aria-disabled={!ends.prev} aria-label="Previous photograph">
              <IconChevronLeft size={20} stroke={1.75} aria-hidden />
            </button>
            <button type="button" className="gallery__btn" onClick={() => go(index + 1)} aria-disabled={!ends.next} aria-label="Next photograph">
              <IconChevronRight size={20} stroke={1.75} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
