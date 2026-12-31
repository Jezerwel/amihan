'use client';

// A place's photographs on a wide screen: one large and four small, or two side by side, and all of them in a dialog.
import { useRef } from 'react';
import { IconLayoutGrid, IconX } from '@tabler/icons-react';
import { PlacePhoto, PreloadPhoto } from '@/components/places';
import { type Photo } from '@/lib/site';

export function PhotoGrid({ photos, name }: { photos: readonly Photo[]; name: string }) {
  const all = useRef<HTMLDialogElement>(null);
  const shown = photos.length >= 5 ? photos.slice(0, 5) : photos.slice(0, 2);
  return (
    <>
    {/* outside the grid: inside it, the link would be its first child and take the large photograph's place */}
    <PreloadPhoto photo={shown[0]} sizes="656px" media="(min-width: 744px)" />
    <div className="photos" data-count={shown.length}>
      {shown.map((photo, i) => <PlacePhoto key={photo.id} photo={photo} sizes={i === 0 || shown.length === 2 ? '656px' : '328px'} />)}
      {photos.length > shown.length && (
        <button type="button" className="photos__all" onClick={() => all.current?.showModal()}><IconLayoutGrid size={18} stroke={1.75} aria-hidden /> Show all {photos.length} photos</button>
      )}
      <dialog ref={all} className="photos__dialog" aria-label={`Photographs of ${name}`}>
        <button type="button" className="gallery__btn" aria-label="Close" onClick={() => all.current?.close()}><IconX size={20} stroke={1.75} aria-hidden /></button>
        {photos.map((photo) => <PlacePhoto key={photo.id} photo={photo} sizes="(max-width: 900px) 92vw, 840px" />)}
      </dialog>
    </div>
    </>
  );
}
