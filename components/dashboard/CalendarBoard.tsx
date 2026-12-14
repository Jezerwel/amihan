'use client';

// One place's nights across every Channel, and Staff blocks. Pick nights on the calendar to block them.
import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { IconChevronDown } from '@tabler/icons-react';
import { addBlock, removeBlock } from '@/app/(staff)/dashboard/actions';
import { addDays, daysBetween, formatShort, fromLocalDate, toLocalDate, type IsoDate } from '@/lib/booking/dates';
import type { CalendarEntry } from '@/lib/server/dashboard';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { SectionHead } from './parts';

const KINDS: { kind: CalendarEntry['kind']; label: string }[] = [
  { kind: 'direct', label: 'Direct' },
  { kind: 'requested', label: 'Request' },
  { kind: 'airbnb', label: 'Airbnb' },
  { kind: 'booking_com', label: 'Booking.com' },
  { kind: 'staff', label: 'Blocked' },
];
const kindLabel = Object.fromEntries(KINDS.map(({ kind, label }) => [kind, label])) as Record<CalendarEntry['kind'], string>;

const Swatch = ({ kind }: { kind: CalendarEntry['kind'] }) => <i className={cn('inline-block size-3 shrink-0 rounded-[3px]', `cal-swatch--${kind}`)} aria-hidden />;

export function CalendarBoard({ places, place, entries, today }: {
  places: { slug: string; label: string }[]; place: string; entries: CalendarEntry[]; today: IsoDate;
}) {
  const router = useRouter();
  const [from, setFrom] = useState<IsoDate>();
  const [to, setTo] = useState<IsoDate>();
  const [note, setNote] = useState('');
  const [pending, start] = useTransition();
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

  const run = (job: () => Promise<{ ok: boolean; message: string }>) => start(async () => {
    const res = await job();
    if (res.ok) { toast.success(res.message); setFrom(undefined); setTo(undefined); setNote(''); router.refresh(); }
    else toast.error(res.message);
  });

  const upcoming = entries.filter((e) => e.checkOut > today);
  // a block is chosen by its first and last night; it ends the morning after the last night
  const lastNight = to ?? from;
  const count = from && lastNight ? daysBetween(from, lastNight) + 1 : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="gap-4 py-4">
          <CardHeader className="flex flex-wrap items-center gap-3 px-4">
            <div className="relative w-full max-w-sm">
              <label htmlFor="cal-place" className="sr-only">Place</label>
              <select id="cal-place" value={place} onChange={(e) => router.push(`/dashboard/calendar?place=${e.target.value}`)}
                className={cn(
                  'border-input h-9 w-full appearance-none rounded-md border bg-transparent pr-8 pl-3 text-sm font-medium outline-none',
                  'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                )}>
                {places.map((p) => <option key={p.slug} value={p.slug}>{p.label}</option>)}
              </select>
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
                : 'Tap the first and last free night.'}
            </CardDescription>
          </CardHeader>
          {/* the form is always there and waits for nights, so choosing them moves nothing on the page */}
          <CardContent className="px-4">
            <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (lastNight) run(() => addBlock(place, from!, addDays(lastNight, 1), note)); }}>
              <div className="grid gap-2">
                <Label htmlFor="cal-note">Reason</Label>
                <Input id="cal-note" placeholder="For example, owner visit" value={note} maxLength={120} disabled={!lastNight}
                  onChange={(e) => setNote(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="flex-1" disabled={!lastNight} onClick={() => { setFrom(undefined); setTo(undefined); }}>Clear</Button>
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
        <SectionHead id="h-from-today" title="From today" count={upcoming.length} />
        {upcoming.length ? (
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4">Dates</TableHead><TableHead>Channel</TableHead>
                  <TableHead className="hidden sm:table-cell">Who or why</TableHead><TableHead className="pr-4"><span className="sr-only">Action</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upcoming.map((e) => (
                  <TableRow key={`${e.kind}-${e.id}`}>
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
          </Card>
        ) : <p className="text-muted-foreground rounded-xl border border-dashed px-4 py-6 text-center text-sm">Every night is free.</p>}
      </section>
    </div>
  );
}
