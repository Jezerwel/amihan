import { expect, it } from 'vitest';
import { blur } from './blur';
import { destinations, photosOf } from './site';

it('every photograph has its tiny copy (run python scripts/build-blur.py after adding one)', () => {
  const ids = destinations.flatMap((p) => photosOf(p).map((photo) => photo.id));
  expect(ids.filter((id) => !blur[id])).toEqual([]);
});
