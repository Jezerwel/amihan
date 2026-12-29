// What a guest searches for on the home page, and how it travels in the address: /?in=2026-03-12&out=2026-03-15&guests=2
import { destinations } from '../site';
import { parseIsoDate, type IsoDate } from './dates';
import { stayProblem, type Stay } from './rules';

/** `where` is an island group, a place's slug, or '' for anywhere; a check-in can wait for its check-out while a guest chooses */
export type Search = { where: string; checkIn?: IsoDate; checkOut?: IsoDate; guests: number };
type Params = Record<string, string | string[] | undefined>;

export const ANY: Search = { where: '', guests: 1 };
export const MOST_GUESTS = Math.max(...destinations.map((p) => p.guests));

export const stayOf = (s: Search): Stay | null => (s.checkIn && s.checkOut ? { checkIn: s.checkIn, checkOut: s.checkOut } : null);

/** the nights in an address, only when a guest can ask for them */
export function askedStay(q: Params, ctx: { today: IsoDate; taken: readonly Stay[] }): Stay | undefined {
  const [checkIn, checkOut] = [parseIsoDate(String(q.in)), parseIsoDate(String(q.out))];
  if (!checkIn || !checkOut || stayProblem({ checkIn, checkOut }, { ...ctx, guests: 1, maxGuests: 1 })) return undefined;
  return { checkIn, checkOut };
}

/** the number of guests in an address, only when `most` allows it */
export function askedGuests(q: Params, most: number): number | undefined {
  const n = Number(q.guests);
  return Number.isInteger(n) && n >= 1 && n <= most ? n : undefined;
}

/** the search in the home page's address; without `today` this site does not know which nights are free, so it takes no dates */
export function searchFrom(q: Params, today?: IsoDate): Search {
  const guests = askedGuests(q, MOST_GUESTS) ?? 1;
  const stay = today && askedStay(q, { today, taken: [] });
  const where = destinations.some((p) => p.slug === q.where || p.island === q.where) ? String(q.where) : '';
  return { where, ...stay, guests };
}

/** the search as the end of an address: "?in=…&out=…&guests=2", or '' when it asks for nothing */
export function searchQuery(s: Search): string {
  const q = new URLSearchParams();
  const stay = stayOf(s);
  if (stay) { q.set('in', stay.checkIn); q.set('out', stay.checkOut); }
  if (stay || s.guests > 1) q.set('guests', String(s.guests));
  if (s.where) q.set('where', s.where);
  return String(q) && `?${q}`;
}
