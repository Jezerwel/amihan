'use client';

// A direct stay that needs Staff: who, which place and nights, how to reach the guest, and the next answer.
import { IconId, IconMail, IconPhone } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { daysBetween, formatShort, type IsoDate } from '@/lib/booking/dates';
import { peso } from '@/lib/site';
import type { StayView } from '@/lib/server/dashboard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { HoldTimer, StatusBadge } from './parts';
import { Clashes, useStayActions } from './stay-actions';

const contact = 'text-muted-foreground hover:text-foreground inline-flex min-h-8 items-center gap-2 break-all underline-offset-4 hover:underline';

export function StayCard({ stay, placeName, defaultPayment, now }: {
  stay: StayView; placeName: string; defaultPayment: string; now: number;
}) {
  const { pending, open, panels, markPaid } = useStayActions(stay, placeName, defaultPayment);
  const nights = daysBetween(stay.checkIn as IsoDate, stay.checkOut as IsoDate);
  const facts = [
    ['Dates', `${formatShort(stay.checkIn as IsoDate)} – ${formatShort(stay.checkOut as IsoDate)}`],
    ['Nights', String(nights)],
    ['Guests', String(stay.guests)],
    ['Total', peso(stay.estimatedTotal)],
  ];

  return (
    <Card className="stay gap-4 py-4" aria-labelledby={`s-${stay.id}`} role="article">
      {/* the name and place wrap rather than cut off; the timer or state sits under them, never squeezing them */}
      <CardHeader className="gap-2 px-4">
        <CardTitle id={`s-${stay.id}`} className="text-base">{stay.guestName}</CardTitle>
        <CardDescription>{placeName}</CardDescription>
        <div className="pt-1">
          {stay.status === 'requested' ? <HoldTimer stay={stay} now={now} /> : <StatusBadge status={stay.status} />}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 px-4">
        {stay.clashes.length > 0 && <Clashes clashes={stay.clashes} status={stay.status} />}
        <dl className="grid grid-cols-2 gap-x-2 gap-y-3 text-xs sm:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <ul className="flex flex-wrap gap-x-4 text-xs">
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
          <dl className="bg-muted grid gap-2 rounded-md px-3 py-2 text-xs">
            {stay.arrivalTime && <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3"><dt className="text-muted-foreground">Arrival</dt><dd>{stay.arrivalTime}</dd></div>}
            {stay.note && <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3"><dt className="text-muted-foreground">Note</dt><dd className="break-words whitespace-pre-line">{stay.note}</dd></div>}
          </dl>
        )}
        {stay.closeReason && <p className="text-muted-foreground text-xs">Reason given: {stay.closeReason}</p>}
      </CardContent>

      <CardFooter className="flex-wrap gap-2 border-t px-4 pt-4 [.border-t]:pt-4">
        <span className="text-muted-foreground mr-auto text-xs tabular-nums">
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
            <Button variant="ghost" size="sm" onClick={() => open('cancel')}>Cancel stay</Button>
            <Button size="sm" disabled={pending} onClick={markPaid}>
              <span className="grid"><span className={cn('col-start-1 row-start-1', pending && 'invisible')}>Mark paid</span>
                <span className={cn('col-start-1 row-start-1', !pending && 'invisible')} aria-hidden={!pending}>Saving…</span></span>
            </Button>
          </>
        )}
        {stay.status === 'paid' && <Button variant="ghost" size="sm" onClick={() => open('cancel')}>Cancel stay</Button>}
      </CardFooter>
      {panels}
    </Card>
  );
}
