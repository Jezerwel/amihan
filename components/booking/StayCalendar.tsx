'use client';

// The calendar a guest chooses a stay on: in the home page's search and on the request form.
import { useMemo, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { formatDate, fromLocalDate, toLocalDate, type IsoDate } from '@/lib/booking/dates';
import { bookingWindow, lastCheckOutAfter, nightsList, type Stay } from '@/lib/booking/rules';

export function StayCalendar({ today, taken, checkIn, checkOut, onChange, months }: {
  today: IsoDate; taken: readonly Stay[]; checkIn?: IsoDate; checkOut?: IsoDate;
  onChange: (checkIn: IsoDate, checkOut?: IsoDate) => void; months: 1 | 2;
}) {
  const { firstCheckIn, lastCheckOut } = bookingWindow(today);
  /** the date under the pointer or the focus: while a guest chooses a check-out, the nights up to it show */
  const [over, setOver] = useState<IsoDate>();
  const takenNights = useMemo(() => new Set(taken.flatMap(nightsList)), [taken]);
  const canCheckIn = (d: IsoDate) => d >= firstCheckIn && d < lastCheckOut && !takenNights.has(d);
  const choosingOut = !!checkIn && !checkOut;
  const limit = checkIn ? lastCheckOutAfter(checkIn, taken, lastCheckOut) : lastCheckOut;
  const canCheckOut = (d: IsoDate) => choosingOut && d > checkIn! && d <= limit;
  /** a taken night is unavailable, except as the check-out day of the stay being chosen: the guest leaves that morning */
  const isTaken = (d: IsoDate) => takenNights.has(d) && !canCheckOut(d) && d !== checkOut;

  const pick = (d: IsoDate) => {
    if (canCheckOut(d)) onChange(checkIn!, d);
    else if (canCheckIn(d)) onChange(d);
  };

  return (
    <DayPicker
      mode="range"
      numberOfMonths={months}
      pagedNavigation
      fixedWeeks
      weekStartsOn={1}
      today={toLocalDate(today)}
      defaultMonth={toLocalDate(checkIn ?? firstCheckIn)}
      startMonth={toLocalDate(firstCheckIn)}
      endMonth={toLocalDate(lastCheckOut)}
      selected={checkIn ? { from: toLocalDate(checkIn), to: checkOut ? toLocalDate(checkOut) : undefined } : undefined}
      onSelect={(_, day) => pick(fromLocalDate(day))}
      disabled={(date: Date) => {
        const d = fromLocalDate(date);
        return choosingOut && d > checkIn! ? d > limit : !canCheckIn(d);
      }}
      onDayMouseEnter={(date) => setOver(fromLocalDate(date))}
      onDayMouseLeave={() => setOver(undefined)}
      onDayFocus={(date) => setOver(fromLocalDate(date))}
      onDayBlur={() => setOver(undefined)}
      modifiers={{
        start: (date: Date) => choosingOut && fromLocalDate(date) === checkIn,
        taken: (date: Date) => isTaken(fromLocalDate(date)),
        preview: (date: Date) => {
          const d = fromLocalDate(date);
          return !!over && canCheckOut(over) && d > checkIn! && d <= over;
        },
      }}
      modifiersClassNames={{ taken: 'rdp-taken', preview: 'rdp-preview', start: 'rdp-start' }}
      labels={{
        // the red of a taken night, in words for a screen reader
        labelDayButton: (date, m) =>
          `${m.today ? 'Today, ' : ''}${formatDate(fromLocalDate(date))}${m.selected ? ', chosen' : ''}${m.taken ? ', unavailable' : ''}`,
      }}
    />
  );
}

/** what the red and the Blue Green days mean */
export const CalendarKey = () => (
  <ul className="book__key">
    <li><span className="book__swatch book__swatch--taken" aria-hidden="true">8</span> Unavailable</li>
    <li><span className="book__swatch book__swatch--chosen" aria-hidden="true">8</span> Your stay</li>
  </ul>
);
