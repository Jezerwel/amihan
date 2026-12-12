'use client';

// Paid stays coming up, and stays closed in the last 30 days: one row each, a table with a mouse, a list on a phone.
import { IconId, IconMail, IconPhone } from '@tabler/icons-react';
import { daysBetween, formatShort, type IsoDate } from '@/lib/booking/dates';
import { peso } from '@/lib/site';
import type { StayView } from '@/lib/server/dashboard';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { initials, StatusBadge } from './parts';
import { Clashes, useStayActions } from './stay-actions';

type Row = { stay: StayView; placeName: string; defaultPayment: string };

const dates = (s: StayView) => {
  const n = daysBetween(s.checkIn as IsoDate, s.checkOut as IsoDate);
  return { range: `${formatShort(s.checkIn as IsoDate)} – ${formatShort(s.checkOut as IsoDate)}`, nights: `${n} ${n === 1 ? 'night' : 'nights'}` };
};

/** mail, phone and ID as icon links, so a row stays one line */
function Reach({ stay }: { stay: StayView }) {
  const icon = 'text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-8 items-center justify-center rounded-md';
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

function Guest({ stay, size = 'size-7' }: { stay: StayView; size?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar className={size}><AvatarFallback>{initials(stay.guestName)}</AvatarFallback></Avatar>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{stay.guestName}</span>
        <span className="text-muted-foreground font-mono text-xs">{stay.ref}</span>
      </div>
    </div>
  );
}

/** what can still be done: only a paid stay can be cancelled here */
function useRow({ stay, placeName, defaultPayment }: Row) {
  const { open, panels } = useStayActions(stay, placeName, defaultPayment);
  const cancel = stay.status === 'paid' ? <Button variant="ghost" size="sm" onClick={() => open('cancel')}>Cancel stay</Button> : null;
  return { cancel, panels };
}

function WideRow(row: Row) {
  const { stay, placeName } = row;
  const { cancel, panels } = useRow(row);
  const d = dates(stay);
  return (
    <TableRow>
      <TableCell className="py-3 pl-4"><Guest stay={stay} /></TableCell>
      <TableCell className="max-w-56 truncate">{placeName}</TableCell>
      <TableCell><span className="font-mono text-xs tabular-nums">{d.range}</span><span className="text-muted-foreground text-xs"> · {d.nights}</span></TableCell>
      <TableCell className="text-right font-mono tabular-nums">{peso(stay.estimatedTotal)}</TableCell>
      <TableCell>
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={stay.status} />
          {stay.clashes.length > 0 && <span className="text-xs text-amber-700">Shares nights with another channel</span>}
          {stay.closeReason && <span className="text-muted-foreground max-w-48 truncate text-xs" title={stay.closeReason}>{stay.closeReason}</span>}
        </div>
      </TableCell>
      <TableCell className="pr-4"><div className="flex items-center justify-end gap-1"><Reach stay={stay} />{cancel}</div>{panels}</TableCell>
    </TableRow>
  );
}

function NarrowRow(row: Row) {
  const { stay, placeName } = row;
  const { cancel, panels } = useRow(row);
  const d = dates(stay);
  return (
    <li className="flex flex-col gap-2.5 p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1"><Guest stay={stay} size="size-8" /></div>
        <span className="font-mono text-sm tabular-nums">{peso(stay.estimatedTotal)}</span>
      </div>
      <p className="text-muted-foreground truncate text-xs">{placeName}</p>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs tabular-nums">{d.range} <span className="text-muted-foreground font-sans">· {d.nights}</span></span>
        <StatusBadge status={stay.status} />
      </div>
      {stay.clashes.length > 0 && <Clashes clashes={stay.clashes} status={stay.status} />}
      {stay.closeReason && <p className="text-muted-foreground text-xs">Reason given: {stay.closeReason}</p>}
      <div className="flex items-center justify-between gap-2"><Reach stay={stay} />{cancel}</div>
      {panels}
    </li>
  );
}

export function StayTable({ rows, label }: { rows: Row[]; label: string }) {
  return (
    <>
      <div className="hidden md:block">
        <Table aria-label={label}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-4">Guest</TableHead><TableHead>Place</TableHead><TableHead>Dates</TableHead>
              <TableHead className="text-right">Total</TableHead><TableHead>Status</TableHead><TableHead className="pr-4 text-right">Contact</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{rows.map((r) => <WideRow key={r.stay.id} {...r} />)}</TableBody>
        </Table>
      </div>
      <ul className="divide-y md:hidden" aria-label={label}>{rows.map((r) => <NarrowRow key={r.stay.id} {...r} />)}</ul>
    </>
  );
}
