'use client';

// One place's nights across every Channel, and Staff blocks. Pick nights on the calendar to block them.
import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { IconChevronDown } from '@tabler/icons-react';
import { addBlock, removeBlock } from '@/app/(staff)/dashboard/actions';
import { addDays, daysBetween, formatDate, formatShort, fromLocalDate, toLocalDate, type IsoDate } from '@/lib/booking/dates';
import type { CalendarEntry } from '@/lib/server/dashboard';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LoadingBar, canLoad } from './LoadingBar';
import { Empty, SectionHead } from './parts';
import { useShowAll } from './show-all';
import { useAction } from './use-action';

const KINDS: { kind: CalendarEntry['kind']; label: string }[] = [
  { kind: 'direct', label: 'Direct' },
  { kind: 'requested', label: 'Request' },
  { kind: 'airbnb', label: 'Airbnb' },
  { kind: 'booking_com', label: 'Booking.com' },
  { kind: 'staff', label: 'Blocked' },
];
const kindLabel = Object.fromEntries(KINDS.map(({ kind, label }) => [kind, label])) as Record<CalendarEntry['kind'], string>;

const Swatch = ({ kind }: { kind: CalendarEntry['kind'] }) => <i className={cn('inline-block size-3 shrink-0 rounded-sm', `cal-swatch--${kind}`)} aria-hidden />;

export function CalendarBoard({ places, place, entries, today }: {
  places: { slug: string; label: string }[]; place: string; entries: CalendarEntry[]; today: IsoDate;
}) {
  const router = useRouter();
  const [from, setFrom] = useState<IsoDate>();
  const [to, setTo] = useState<IsoDate>();
  const [note, setNote] = useState('');
  const { pending, run } = useAction();
  // the field shows the chosen place at once, while its calendar loads
  const [chosen, setChosen] = useState(place);
  const [loading, load] = useTransition();
  const clear = () => { setFrom(undefined); setTo(undefined); };
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  /** the entry of each night, so a day knows its colour */
  const byNight = useMemo(() => {
    const m = new Map<string, CalendarEntry>();
    for (const e of entries) for (let d = e.checkIn as IsoDate; d < e.checkOut; d = addDays(d, 1)) if (!m.has(d)) m.set(d, e);
    return m;
  }, [entries]);
  const modifiers = Object.fromEntries(
    KINDS.map(({ kind }) => [kind, (date: Date) => byNight.get(fromLocalDate(date))?.kind === kind]),
  );

  const list = entries.filter((e) => e.checkOut > today);
  const { shown, more } = useShowAll(list);
  // a block is chosen by its first and last night; it ends the morning after the last night
  const lastNight = to ?? from;
  const count = from && lastNight ? daysBetween(from, lastNight) + 1 : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="gap-4 py-4">
          <CardHeader className="flex flex-wrap items-center gap-3 px-4">
            <div className="relative w-full lg:hidden">
              <label htmlFor="cal-place" className="sr-only">Place</label>
              <select id="cal-place" value={chosen} aria-busy={loading}
                onChange={(e) => { const slug = e.target.value; if (!canLoad()) return; setChosen(slug); load(() => router.push(`/dashboard/calendar?place=${slug}`)); }}
                className={cn(
                  'border-input h-11 w-full appearance-none rounded-md border bg-transparent pr-8 pl-3 text-base font-medium outline-none',
                  'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                )}>
                {places.map((p) => <option key={p.slug} value={p.slug}>{p.label}</option>)}
              </select>
              {loading && <LoadingBar />}
              <IconChevronDown className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" aria-hidden />
            </div>
            <ul className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Colours">
              {KINDS.map(({ kind, label }) => <li key={kind} className="inline-flex items-center gap-2"><Swatch kind={kind} />{label}</li>)}
            </ul>
          </CardHeader>
          <CardContent className="dash-cal overflow-x-auto overscroll-x-contain px-4" data-calendar-ready={ready}>
            <DayPicker
              mode="range"
              numberOfMonths={2}
              fixedWeeks
              weekStartsOn={1}
              today={toLocalDate(today)}
              defaultMonth={toLocalDate(today)}
              startMonth={toLocalDate(addDays(today, -31))}
              selected={from ? { from: toLocalDate(from), to: to ? toLocalDate(to) : undefined } : undefined}
              onSelect={(_, trigger) => {
                const d = fromLocalDate(trigger);
                if (byNight.has(d)) return;
                if (!from || to || d < from) { setFrom(d); setTo(undefined); }
                else setTo(d);
              }}
              disabled={(date: Date) => byNight.has(fromLocalDate(date)) || fromLocalDate(date) < today}
              modifiers={modifiers}
              labels={{
                // the colour says who has a night; a screen reader hears it
                labelDayButton: (date, m) => {
                  const e = byNight.get(fromLocalDate(date));
                  return `${m.today ? 'Today, ' : ''}${formatDate(fromLocalDate(date))}${m.selected ? ', chosen' : ''}${e ? `, ${kindLabel[e.kind]}` : ''}`;
                },
              }}
              modifiersClassNames={Object.fromEntries(KINDS.map(({ kind }) => [kind, `cal-${kind}`]))}
            />
          </CardContent>
        </Card>

        <Card className="gap-4 py-4" aria-live="polite">
          <CardHeader className="px-4">
            <CardTitle className="text-sm">Block nights</CardTitle>
            <CardDescription className="text-xs">
              {lastNight
                ? <><span className="text-foreground font-medium">{count} {count === 1 ? 'night' : 'nights'}</span>: {formatShort(from!)}{lastNight !== from ? ` to ${formatShort(lastNight)}` : ''}</>
                : 'Choose the first and the last night on the calendar.'}
            </CardDescription>
          </CardHeader>
          {/* the form is always there and waits for nights, so choosing them moves nothing on the page */}
          <CardContent className="px-4">
            <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (lastNight) run(() => addBlock(place, from!, addDays(lastNight, 1), note), () => { clear(); setNote(''); }); }}>
              <div className="grid gap-2">
                <Label htmlFor="cal-note">Reason</Label>
                <Input id="cal-note" placeholder="For example, owner visit" value={note} maxLength={120} disabled={!lastNight}
                  onChange={(e) => setNote(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="flex-1" disabled={!lastNight} onClick={clear}>Clear</Button>
                <Button className="flex-1" disabled={pending || !lastNight}>
                  <span className="grid"><span className={cn('col-start-1 row-start-1', pending && 'invisible')}>Block these nights</span>
                    <span className={cn('col-start-1 row-start-1', !pending && 'invisible')} aria-hidden={!pending}>Blocking…</span></span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="h-from-today">
        <SectionHead id="h-from-today" title="From today" note={list.length || undefined} />
        {list.length ? (
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4">Dates</TableHead><TableHead>Channel</TableHead>
                  <TableHead className="hidden sm:table-cell">Who or why</TableHead><TableHead className="pr-4"><span className="sr-only">Action</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((e) => (
                  <TableRow key={`${e.kind}-${e.id}`} className="h-12">
                    <TableCell className="pl-4 text-xs whitespace-nowrap tabular-nums">{formatShort(e.checkIn as IsoDate)} – {formatShort(e.checkOut as IsoDate)}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-2 text-sm"><Swatch kind={e.kind} />{kindLabel[e.kind]}</span>
                      <span className="text-muted-foreground block max-w-48 truncate text-xs sm:hidden">{e.label}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground hidden max-w-80 truncate sm:table-cell">{e.label}</TableCell>
                    <TableCell className="pr-4 text-right">
                      {e.removable && <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => removeBlock(e.id))}>Unblock</Button>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {more}
          </Card>
        ) : <Empty>Every night is free.</Empty>}
      </section>
    </div>
  );
}
