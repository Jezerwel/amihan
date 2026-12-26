'use client';

// A direct stay that needs Staff: one line to scan, which opens in place to the guest's details and the next answer.
import { IconChevronRight, IconId, IconMail, IconPhone } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { daysBetween, formatShort, type IsoDate } from '@/lib/booking/dates';
import { peso } from '@/lib/site';
import type { StayView } from '@/lib/server/dashboard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HoldTimer } from './parts';
import { Clashes, useStayActions } from './stay-actions';

type Row = { stay: StayView; placeName: string; defaultPayment: string };

const contact = 'text-muted-foreground hover:text-foreground inline-flex min-h-8 pointer-coarse:min-h-11 items-center gap-2 break-all underline-offset-4 hover:underline';
// the same columns for the head and every row, in both lists, so the figures line up down the page
const columns = 'xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_190px_56px_80px_96px_16px] xl:gap-x-4';

function StayRow({ stay, placeName, defaultPayment, now }: Row & { now: number }) {
  const { pending, open, panels, markPaid } = useStayActions(stay, placeName, defaultPayment);
  const n = daysBetween(stay.checkIn as IsoDate, stay.checkOut as IsoDate);
  const range = `${formatShort(stay.checkIn as IsoDate)} – ${formatShort(stay.checkOut as IsoDate)}`;
  const nights = `${n} ${n === 1 ? 'night' : 'nights'}`;
  const guests = stay.guests === 1 ? 'guest' : 'guests';

  return (
    <li className="stay">
      <details className="group/stay">
        {/* narrow: name and total, then place and time left; wide: one line under the column heads */}
        <summary className={cn('hover:bg-muted group-open/stay:bg-muted grid min-h-12 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-x-3 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden', columns)}>
          <span className="font-medium break-words">{stay.guestName}</span>
          <span className="text-muted-foreground max-xl:col-start-1 max-xl:row-start-2">{placeName}</span>
          <span className="tabular-nums max-xl:hidden">{range}<span className="text-muted-foreground">, {nights}</span></span>
          <span className="text-right tabular-nums max-xl:hidden">{stay.guests}<span className="sr-only"> {guests}</span></span>
          <span className="text-right tabular-nums max-xl:col-start-2 max-xl:row-start-1">{peso(stay.estimatedTotal)}</span>
          <span className="text-right max-xl:col-start-2 max-xl:row-start-2">{stay.status === 'requested' && <HoldTimer stay={stay} now={now} />}</span>
          <IconChevronRight className="text-muted-foreground size-4 group-open/stay:rotate-90 max-xl:col-start-3 max-xl:row-span-2 max-xl:row-start-1" aria-hidden />
          {stay.clashes.length > 0 && <span className="text-destructive col-span-full pt-1 font-medium group-open/stay:hidden">Also on {stay.clashes.join('; ')}</span>}
        </summary>

        <div className="bg-muted flex flex-col gap-3 px-4 pt-1 pb-4 text-sm">
          {stay.clashes.length > 0 && <Clashes clashes={stay.clashes} status={stay.status} />}
          <p className="tabular-nums xl:hidden">{range}, {nights}, {stay.guests} {guests}</p>
          <ul className="flex flex-wrap gap-x-4">
            <li><a className={contact} href={`mailto:${stay.email}`}><IconMail className="size-3.5 shrink-0" aria-hidden />{stay.email}</a></li>
            <li><a className={contact} href={`tel:${stay.phone.replace(/[^+\d]/g, '')}`}><IconPhone className="size-3.5 shrink-0" aria-hidden />{stay.phone}</a></li>
            <li>
              {stay.hasId ? (
                <a className={cn(contact, 'text-foreground font-medium')} href={`/dashboard/id/${stay.id}`} target="_blank" rel="noopener noreferrer">
                  <IconId className="size-3.5 shrink-0" aria-hidden />View ID
                </a>
              ) : (
                <span className="text-muted-foreground inline-flex min-h-8 items-center gap-2">
                  <IconId className="size-3.5 shrink-0" aria-hidden />{stay.idDeleted ? 'ID deleted' : 'No ID'}
                </span>
              )}
            </li>
          </ul>
          {(stay.arrivalTime || stay.note) && (
            <dl className="grid gap-2">
              {stay.arrivalTime && <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3"><dt className="text-muted-foreground">Arrival</dt><dd>{stay.arrivalTime}</dd></div>}
              {stay.note && <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3"><dt className="text-muted-foreground">Note</dt><dd className="break-words whitespace-pre-line">{stay.note}</dd></div>}
            </dl>
          )}
          <div className="flex flex-wrap items-center gap-2 max-sm:[&>button]:flex-1">
            <span className="text-muted-foreground mr-auto tabular-nums max-sm:w-full">
              Ref {stay.ref} · received {new Date(stay.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })}
            </span>
            {stay.status === 'requested' && (
              <>
                <Button variant="outline" size="sm" onClick={() => open('decline')}>Decline</Button>
                <Button size="sm" onClick={() => open('accept')}>Accept</Button>
              </>
            )}
            {stay.status === 'awaiting_payment' && (
              <>
                <Button variant="outline" size="sm" onClick={() => open('cancel')}>Cancel stay</Button>
                <Button size="sm" disabled={pending} onClick={markPaid}>
                  <span className="grid"><span className={cn('col-start-1 row-start-1', pending && 'invisible')}>Mark paid</span>
                    <span className={cn('col-start-1 row-start-1', !pending && 'invisible')} aria-hidden={!pending}>Saving…</span></span>
                </Button>
              </>
            )}
          </div>
        </div>
      </details>
      {panels}
    </li>
  );
}

/** the stays that wait for an answer or a payment, all of them: each is work to do, so none hides behind a button */
export function StayRows({ rows, label, now }: { rows: Row[]; label: string; now: number }) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className={cn('text-muted-foreground hidden h-10 items-center border-b px-4 text-sm font-medium xl:grid', columns)} aria-hidden>
        <span>Guest</span><span>Place</span><span>Dates</span><span className="text-right">Guests</span><span className="text-right">Total</span>
        <span className="text-right">{rows.some((r) => r.stay.status === 'requested') && 'Time left'}</span>
      </div>
      <ul className="divide-y" aria-label={label}>{rows.map((r) => <StayRow key={r.stay.id} {...r} now={now} />)}</ul>
    </Card>
  );
}
