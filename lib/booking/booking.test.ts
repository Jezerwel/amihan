import { describe, expect, it } from 'vitest';
import { fromLocalDate, manilaToday, parseIsoDate, toLocalDate, type IsoDate } from './dates';
import { emitIcal, parseIcal } from './ical';
import {
  effectiveStatus, estimatedTotal, fullNights, HOLD_HOURS, idDeleteAfter, lastCheckOutAfter, needsExpiryWarning, nightsList, nightsOf,
  overlaps, stayProblem,
} from './rules';
import { askedGuests, askedStay, searchFrom, searchQuery } from './search';

const d = (s: string) => parseIsoDate(s) as IsoDate;
const stay = (a: string, b: string) => ({ checkIn: d(a), checkOut: d(b) });

describe('nights', () => {
  it('a stay takes check-in up to, not including, check-out', () => {
    expect(nightsOf(stay('2026-03-12', '2026-03-15'))).toBe(3);
    expect(nightsList(stay('2026-03-12', '2026-03-15'))).toEqual(['2026-03-12', '2026-03-13', '2026-03-14']);
  });
  it('back-to-back stays do not overlap; shared nights do', () => {
    expect(overlaps(stay('2026-03-12', '2026-03-15'), stay('2026-03-15', '2026-03-17'))).toBe(false);
    expect(overlaps(stay('2026-03-12', '2026-03-15'), stay('2026-03-14', '2026-03-16'))).toBe(true);
    expect(overlaps(stay('2026-03-14', '2026-03-16'), stay('2026-03-12', '2026-03-20'))).toBe(true);
  });
  it('the estimated total is nights times the nightly price', () => {
    expect(estimatedTotal(stay('2026-03-12', '2026-03-15'), 4300)).toBe(12900);
  });
  it('today is the Manila date, eight hours ahead of UTC', () => {
    expect(manilaToday(new Date('2026-03-11T15:59:00Z'))).toBe('2026-03-11');
    expect(manilaToday(new Date('2026-03-11T16:00:00Z'))).toBe('2026-03-12');
  });
  it('rejects impossible dates', () => {
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('12/03/2026')).toBeNull();
  });
  it('a date picked in the calendar is the same date everywhere', () => {
    const picked = toLocalDate(d('2026-03-12'));
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2026, 2, 12]);
    expect(fromLocalDate(picked)).toBe('2026-03-12');
  });
});

describe('what a guest may ask for', () => {
  const ctx = { today: d('2026-03-01'), guests: 2, maxGuests: 4, taken: [stay('2026-03-12', '2026-03-15')] };
  it('accepts free nights from tomorrow', () => {
    expect(stayProblem(stay('2026-03-02', '2026-03-05'), ctx)).toBeNull();
    expect(stayProblem(stay('2026-03-15', '2026-03-18'), ctx)).toBeNull();
  });
  it('refuses today, the wrong order, too far, too many guests and taken nights', () => {
    expect(stayProblem(stay('2026-03-01', '2026-03-03'), ctx)).toBe('too-soon');
    expect(stayProblem(stay('2026-03-05', '2026-03-05'), ctx)).toBe('order');
    expect(stayProblem(stay('2027-02-27', '2027-03-02'), ctx)).toBe('too-far');
    expect(stayProblem(stay('2026-03-02', '2026-03-05'), { ...ctx, guests: 5 })).toBe('guests');
    expect(stayProblem(stay('2026-03-10', '2026-03-13'), ctx)).toBe('taken');
  });
  it('allows the last day of the window, and one guest up to as many as the place takes', () => {
    const last = stay('2027-02-26', '2027-03-01');
    expect(stayProblem(last, ctx)).toBeNull();
    expect(stayProblem(last, { ...ctx, guests: 1 })).toBeNull();
    expect(stayProblem(last, { ...ctx, guests: 4 })).toBeNull();
    expect(stayProblem(last, { ...ctx, guests: 0 })).toBe('guests');
    expect(stayProblem(last, { ...ctx, guests: 1.5 })).toBe('guests');
  });
  it('the last check-out after a check-in is the next taken night, which can be a check-out day', () => {
    expect(lastCheckOutAfter(d('2026-03-05'), ctx.taken, d('2027-03-01'))).toBe('2026-03-12');
    expect(lastCheckOutAfter(d('2026-03-12'), ctx.taken, d('2027-03-01'))).toBe('2026-03-12'); // a taken night: no stay fits
    expect(lastCheckOutAfter(d('2026-03-15'), ctx.taken, d('2027-03-01'))).toBe('2027-03-01');
  });
});

describe('a search in the address', () => {
  const today = d('2026-03-01');
  const ctx = { today, taken: [stay('2026-03-12', '2026-03-15')] };
  it('gives a request page only nights a guest can ask for', () => {
    expect(askedStay({ in: '2026-03-15', out: '2026-03-18' }, ctx)).toEqual(stay('2026-03-15', '2026-03-18'));
    for (const [checkIn, checkOut] of [
      ['2026-03-14', '2026-03-16'], ['2026-02-20', '2026-02-22'], ['2026-03-01', '2026-03-03'], ['2026-03-18', '2026-03-15'],
      ['2026-02-30', '2026-03-05'], ['2027-02-27', '2027-03-02'], ['soon', 'later'], ['', ''],
    ]) expect(askedStay({ in: checkIn, out: checkOut }, ctx)).toBeUndefined();
    expect(askedStay({}, ctx)).toBeUndefined();
    expect(askedStay({ in: ['2026-03-15', '2026-03-16'], out: '2026-03-18' }, ctx)).toBeUndefined();
  });
  it('gives only a number of guests the place takes', () => {
    expect(askedGuests({ guests: '4' }, 4)).toBe(4);
    for (const guests of ['5', '0', '-1', '1.5', 'two', '', undefined]) expect(askedGuests({ guests }, 4)).toBeUndefined();
  });
  it('comes back as it was written, and without dates when the free nights are unknown', () => {
    const s = { where: 'Visayas', ...stay('2026-03-15', '2026-03-18'), guests: 3 };
    expect(searchQuery(s)).toBe('?in=2026-03-15&out=2026-03-18&guests=3&where=Visayas');
    const q = Object.fromEntries(new URLSearchParams(searchQuery(s)));
    expect(searchFrom(q, today)).toEqual(s);
    expect(searchFrom(q)).toEqual({ where: 'Visayas', guests: 3 });
    expect(searchFrom({ where: 'nowhere', guests: '99' }, today)).toEqual({ where: '', guests: 1 });
    expect(searchQuery({ where: '', guests: 1 })).toBe('');
  });
  it('a night is full only when no place has it free', () => {
    const [a, b] = [[stay('2026-03-10', '2026-03-13')], [stay('2026-03-12', '2026-03-15')]];
    expect(fullNights([a, b])).toEqual([stay('2026-03-12', '2026-03-13')]);
    expect(fullNights([a, b, []])).toEqual([]);
    expect(fullNights([])).toEqual([]);
  });
});

describe('the life of a request', () => {
  const holdUntil = new Date('2026-03-02T10:00:00Z');
  it('holds its nights until its hold runs out, then counts as expired', () => {
    const r = { status: 'requested' as const, holdUntil };
    expect(effectiveStatus(r, new Date('2026-03-02T09:59:00Z'))).toBe('requested');
    expect(effectiveStatus(r, new Date('2026-03-02T10:00:00Z'))).toBe('expired');
    expect(effectiveStatus({ ...r, status: 'paid' }, new Date('2027-01-01'))).toBe('paid');
  });
  it('Staff have 24 hours to answer and are warned after 20', () => {
    expect(HOLD_HOURS).toBe(24);
    const asked = new Date('2026-03-01T10:00:00Z');
    expect(needsExpiryWarning(asked, new Date('2026-03-02T05:59:59Z'))).toBe(false);
    expect(needsExpiryWarning(asked, new Date('2026-03-02T06:00:00Z'))).toBe(true);
  });
  it('deletes Proof of identity 30 days after a stay, and a day after a request that ended', () => {
    const base = { checkOut: d('2026-03-15'), holdUntil };
    expect(idDeleteAfter({ ...base, status: 'requested', closedAt: null })).toBeNull();
    expect(idDeleteAfter({ ...base, status: 'paid', closedAt: null })?.toISOString()).toBe('2026-04-13T16:00:00.000Z');
    // accepted but not paid yet: the guest may still stay, so the ID is kept as for a stay, never forever
    expect(idDeleteAfter({ ...base, status: 'awaiting_payment', closedAt: null })?.toISOString()).toBe('2026-04-13T16:00:00.000Z');
    expect(idDeleteAfter({ ...base, status: 'declined', closedAt: new Date('2026-03-01T12:00:00Z') })?.toISOString())
      .toBe('2026-03-02T12:00:00.000Z');
    // expired with no job having recorded it yet: a day after the hold ran out
    expect(idDeleteAfter({ ...base, status: 'expired', closedAt: null })?.toISOString()).toBe('2026-03-03T10:00:00.000Z');
  });
});

describe('iCal', () => {
  const airbnb = [
    'BEGIN:VCALENDAR', 'PRODID:-//Airbnb Inc//Hosting Calendar 0.8.8//EN',
    'BEGIN:VEVENT', 'DTEND;VALUE=DATE:20260315', 'DTSTART;VALUE=DATE:20260312', 'UID:1418fb94e984-abc@airbnb.com',
    'SUMMARY:Reserved', 'END:VEVENT',
    'BEGIN:VEVENT', 'DTSTART:20260320T060000Z', 'DTEND:20260322T030000Z', 'UID:x@booking.com',
    'SUMMARY:CLOSED - Not avail', ' able', 'END:VEVENT',
    'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20260401', 'UID:one-night', 'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  it('reads whole-day events, UTC times and folded lines', () => {
    expect(parseIcal(airbnb)).toEqual([
      { uid: '1418fb94e984-abc@airbnb.com', checkIn: '2026-03-12', checkOut: '2026-03-15', summary: 'Reserved' },
      { uid: 'x@booking.com', checkIn: '2026-03-20', checkOut: '2026-03-22', summary: 'CLOSED - Not available' },
      { uid: 'one-night', checkIn: '2026-04-01', checkOut: '2026-04-02', summary: '' },
    ]);
  });
  it('skips an event with no start, and reads one that ends when it starts as one night', () => {
    const feed = ['BEGIN:VEVENT', 'UID:no-start', 'DTEND;VALUE=DATE:20260315', 'END:VEVENT',
      'BEGIN:VEVENT', 'UID:same-day', 'DTSTART;VALUE=DATE:20260320', 'DTEND;VALUE=DATE:20260320', 'END:VEVENT'].join('\r\n');
    expect(parseIcal(feed)).toEqual([{ uid: 'same-day', checkIn: '2026-03-20', checkOut: '2026-03-21', summary: '' }]);
  });
  it('writes a feed that reads back the same', () => {
    const events = [{ uid: 'stay-1@amihan', checkIn: d('2026-03-12'), checkOut: d('2026-03-15'), summary: 'Direct, Amihan; reserved' }];
    const text = emitIcal('Saint Dominique', events, new Date('2026-03-01T00:00:00Z'));
    expect(text).toContain('DTSTART;VALUE=DATE:20260312');
    expect(text.split('\r\n').every((l) => l.length <= 75)).toBe(true);
    expect(parseIcal(text)).toEqual(events);
  });
});
