// The nights and guests a guest searched for on the home page, carried to a request page in its address.
import { parseIsoDate, type IsoDate } from './dates';
import { stayProblem, type Stay } from './rules';

/** the search in the address, or undefined when any part of it cannot be asked for at this place */
export function askedStay(
  q: Record<string, string | string[] | undefined>,
  ctx: { today: IsoDate; taken: readonly Stay[]; maxGuests: number },
): (Stay & { guests: number }) | undefined {
  const [checkIn, checkOut] = [parseIsoDate(String(q.in)), parseIsoDate(String(q.out))];
  const guests = Number(q.guests);
  if (!checkIn || !checkOut || stayProblem({ checkIn, checkOut }, { ...ctx, guests })) return undefined;
  return { checkIn, checkOut, guests };
}
