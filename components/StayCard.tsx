'use client';

// A place as a card in the search results: its photographs to swipe through, what and where it is, its price, and the
// button that books it. Every card is the same size. The photographs and the title open the place's page.
import { useRef, useState } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { PlacePhoto, factsLine, whereOf } from '@/components/places';
import { estimatedTotal, nightsOf, type Stay } from '@/lib/booking/rules';
import { directChannelOn, peso, photosOf, placePath, type Property } from '@/lib/site';

export function StayCard({ p, stay, guests }: { p: Property; stay: Stay | null; guests: number }) {
  const where = whereOf(p);
  const photos = photosOf(p).slice(0, 5);
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (to: number) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.current?.scrollTo({ left: to * strip.current.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  };
  const nights = stay ? nightsOf(stay) : 0;
  const ask = `/book/${p.slug}${stay ? `?in=${stay.checkIn}&out=${stay.checkOut}&guests=${guests}` : ''}`;
  return (
    <li className="stay" id={p.slug}>
      <div className="stay__photos">
        <div className="stay__strip" ref={strip} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {photos.map((photo, i) => (
            <a key={photo.id} href={placePath(p)} tabIndex={-1} aria-hidden={i !== at}>
              <PlacePhoto photo={photo} sizes="(max-width: 549px) calc(100vw - 32px), (max-width: 949px) 50vw, 320px" />
            </a>
          ))}
        </div>
        {photos.length > 1 && (
          <>
            <button type="button" className="stay__step stay__step--back" hidden={at === 0} aria-label={`Previous photograph of ${p.name}, ${where}`} onClick={() => go(at - 1)}><IconChevronLeft size={18} stroke={2} aria-hidden /></button>
            <button type="button" className="stay__step stay__step--next" hidden={at === photos.length - 1} aria-label={`Next photograph of ${p.name}, ${where}`} onClick={() => go(at + 1)}><IconChevronRight size={18} stroke={2} aria-hidden /></button>
            <span className="stay__count" aria-hidden="true">{at + 1}/{photos.length}</span>
          </>
        )}
      </div>
      <h2 className="stay__title"><a href={placePath(p)}>{p.kind === 'resort' ? 'Resort' : 'Condo'} in {where}</a></h2>
      <p>{p.name}</p>
      <p data-assumed="">{factsLine(p)}</p>
      <p className="stay__price">
        <strong data-assumed="" className="num">{peso(stay ? estimatedTotal(stay, p.pricePerNight) : p.pricePerNight)}</strong>
        {stay ? ` for ${nights} ${nights === 1 ? 'night' : 'nights'}` : ' a night'}
      </p>
      {directChannelOn
        ? <a className="btn stay__book" href={ask} aria-label={`Request to book ${p.name}, ${where}`}>Request to book</a>
        : <a className="btn stay__book" href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`Book on Airbnb: ${p.name}, ${where}`}>Book on Airbnb</a>}
    </li>
  );
}
