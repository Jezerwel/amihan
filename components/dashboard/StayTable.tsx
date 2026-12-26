'use client';

// Paid stays coming up, and stays closed in the last 30 days: one row each, a table where all its
// columns fit, a list on anything narrower.
import { IconId, IconMail, IconPhone } from '@tabler/icons-react';
import { daysBetween, formatShort, type IsoDate } from '@/lib/booking/dates';
import { peso } from '@/lib/site';
import type { StayView } from '@/lib/server/dashboard';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from './parts';
import { useShowAll } from './show-all';
import { Clashes, useStayActions } from './stay-actions';

type Row = { stay: StayView; placeName: string; defaultPayment: string };
/** a list of paid stays does not say Paid on every row; the closed ones ended in different ways, so they say how */
type RowProps = Row & { closed: boolean };

const dates = (s: StayView) => {
  const n = daysBetween(s.checkIn as IsoDate, s.checkOut as IsoDate);
  return { range: `${formatShort(s.checkIn as IsoDate)} – ${formatShort(s.checkOut as IsoDate)}`, nights: `${n} ${n === 1 ? 'night' : 'nights'}` };
};

/** mail, phone and ID as icon links, so a row stays one line */
function Reach({ stay }: { stay: StayView }) {
  const icon = 'text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-8 pointer-coarse:size-11 items-center justify-center rounded-md';
  return (
    <span className="inline-flex">
      <a className={icon} href={`mailto:${stay.email}`} title={stay.email} aria-label={`Email ${stay.guestName}`}><IconMail className="size-4" /></a>
      <a className={icon} href={`tel:${stay.phone.replace(/[^+\d]/g, '')}`} title={stay.phone} aria-label={`Call ${stay.guestName}`}><IconPhone className="size-4" /></a>
      {stay.hasId && (
        <a className={icon} href={`/dashboard/id/${stay.id}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${stay.guestName}'s ID`} title="View ID">
          <IconId className="size-4" />
        </a>
      )}
    </span>
  );
}

function Guest({ stay }: { stay: StayView }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="text-sm font-medium break-words">{stay.guestName}</span>
      <span className="text-muted-foreground text-xs tabular-nums">{stay.ref}</span>
    </div>
  );
}

/** what can still be done: only a paid stay can be cancelled here */
function useRow({ stay, placeName, defaultPayment }: Row) {
  const { open, panels } = useStayActions(stay, placeName, defaultPayment);
  const cancel = stay.status === 'paid' ? <Button variant="ghost" size="sm" onClick={() => open('cancel')}>Cancel stay</Button> : null;
  return { cancel, panels };
}

function WideRow(row: RowProps) {
  const { stay, placeName, closed } = row;
  const { cancel, panels } = useRow(row);
  const d = dates(stay);
  return (
    <TableRow>
      <TableCell className="max-w-64 py-3 pl-4 whitespace-normal"><Guest stay={stay} /></TableCell>
      <TableCell className="whitespace-normal">{placeName}</TableCell>
      <TableCell className="text-xs"><span className="block tabular-nums">{d.range}</span><span className="text-muted-foreground">{d.nights}</span>
        {stay.clashes.length > 0 && <span className="text-destructive block font-medium whitespace-normal">Also on {stay.clashes.join('; ')}</span>}
      </TableCell>
      <TableCell className="text-right tabular-nums">{peso(stay.estimatedTotal)}</TableCell>
      {closed && (
        <TableCell className="pl-6 whitespace-normal">
          <StatusBadge status={stay.status} />
          {stay.closeReason && <span className="text-muted-foreground block pt-1 text-xs">{stay.closeReason}</span>}
        </TableCell>
      )}
      <TableCell className="pr-4"><div className="flex items-center justify-end gap-1"><Reach stay={stay} />{cancel}</div>{panels}</TableCell>
    </TableRow>
  );
}

function NarrowRow(row: RowProps) {
  const { stay, placeName, closed } = row;
  const { cancel, panels } = useRow(row);
  const d = dates(stay);
  return (
    <li className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1"><Guest stay={stay} /></div>
        <span className="text-sm tabular-nums">{peso(stay.estimatedTotal)}</span>
      </div>
      <p className="text-muted-foreground text-xs">{placeName}</p>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs tabular-nums">{d.range} <span className="text-muted-foreground">· {d.nights}</span></span>
        {closed && <StatusBadge status={stay.status} />}
      </div>
      {stay.clashes.length > 0 && <Clashes clashes={stay.clashes} status={stay.status} />}
      {stay.closeReason && <p className="text-muted-foreground text-xs">Reason given: {stay.closeReason}</p>}
      <div className="flex items-center justify-between gap-2"><Reach stay={stay} />{cancel}</div>
      {panels}
    </li>
  );
}

export function StayTable({ rows, label, closed = false }: { rows: Row[]; label: string; closed?: boolean }) {
  const { shown, more } = useShowAll(rows);
  return (
    <>
      <div className="hidden xl:block">
        <Table aria-label={label}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-4">Guest</TableHead><TableHead>Place</TableHead><TableHead>Dates</TableHead>
              <TableHead className="text-right">Total</TableHead>{closed && <TableHead className="pl-6">Status</TableHead>}<TableHead className="pr-4 text-right">Contact</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{shown.map((r) => <WideRow key={r.stay.id} {...r} closed={closed} />)}</TableBody>
        </Table>
      </div>
      <ul className="divide-y xl:hidden" aria-label={label}>{shown.map((r) => <NarrowRow key={r.stay.id} {...r} closed={closed} />)}</ul>
      {more}
    </>
  );
}
