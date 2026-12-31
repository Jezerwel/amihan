'use client';

// A place as a card in the search results: its photographs to swipe through, what and where it is, its price, and the
// button that books it. Every card is the same size. The photographs and the title open the place's page.
import { useRef, useState } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { PlacePhoto, factsLine, whereOf } from '@/components/places';
import { estimatedTotal, nightsOf } from '@/lib/booking/rules';
import { ANY, searchQuery, stayOf, type Search } from '@/lib/booking/search';
import { directChannelOn, peso, photosOf, placePath, type Property } from '@/lib/site';

export function StayCard({ p, search = ANY, first = false }: { p: Property; search?: Search; /** the card a page opens on */ first?: boolean }) {
  const where = whereOf(p);
  const photos = photosOf(p).slice(0, 5);
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const last = photos.length - 1;
  const go = (to: number) => {
    if (to < 0 || to > last) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.current?.scrollTo({ left: to * strip.current.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  };
  const stay = stayOf(search);
  const nights = stay ? nightsOf(stay) : 0;
  const query = searchQuery(search);
  const page = placePath(p) + query;
  return (
    <li className="stay" id={p.slug}>
      <div className="stay__photos">
        {/* out of the Tab order: the buttons step through it, and the title is the same link */}
        <div className="stay__strip" ref={strip} tabIndex={-1} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {photos.map((photo, i) => (
            <a key={photo.id} href={page} tabIndex={-1} aria-hidden={i !== at}>
              <PlacePhoto photo={photo} first={first && i === 0} sizes="(max-width: 549px) calc(100vw - 32px), (max-width: 949px) 50vw, 320px" />
            </a>
          ))}
        </div>
        {photos.length > 1 && (
          <>
            {/* the ends hide with aria-disabled, not hidden, so keyboard focus is never dropped on the last photograph */}
            <button type="button" className="stay__step stay__step--back" aria-disabled={at === 0} aria-label={`Previous photograph of ${p.name}, ${where}`} onClick={() => go(at - 1)}><IconChevronLeft size={18} stroke={2} aria-hidden /></button>
            <button type="button" className="stay__step stay__step--next" aria-disabled={at === last} aria-label={`Next photograph of ${p.name}, ${where}`} onClick={() => go(at + 1)}><IconChevronRight size={18} stroke={2} aria-hidden /></button>
            <span className="stay__count" aria-hidden="true">{at + 1}/{photos.length}</span>
          </>
        )}
      </div>
      <h2 className="stay__title"><a href={page}>{p.kind === 'resort' ? 'Resort' : 'Condo'} in {where}</a></h2>
      <p>{p.name}</p>
      <p data-assumed="">{factsLine(p)}</p>
      <p className="stay__price">
        <strong data-assumed="" className="num">{peso(stay ? estimatedTotal(stay, p.pricePerNight) : p.pricePerNight)}</strong>
        {stay ? ` for ${nights} ${nights === 1 ? 'night' : 'nights'}` : ' a night'}
      </p>
      {directChannelOn
        ? <a className="btn stay__book" href={`/book/${p.slug}${query}`} aria-label={`Request to book ${p.name}, ${where}`}>Request to book</a>
        : <a className="btn stay__book" href={p.airbnbUrl} target="_blank" rel="noopener" aria-label={`Book on Airbnb: ${p.name}, ${where}`}>Book on Airbnb</a>}
    </li>
  );
}
