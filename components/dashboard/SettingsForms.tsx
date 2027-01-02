'use client';

import { useState } from 'react';
import { IconCheck, IconChevronRight, IconCopy, IconRefresh } from '@tabler/icons-react';
import { addStaff, removeStaff, savePaymentMessage, saveFeeds, syncNow } from '@/app/(staff)/dashboard/actions';
import { cn } from '@/lib/utils';
import { BusyLabel, Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAction } from './use-action';

export function SyncButton() {
  const { pending, run } = useAction();
  return (
    <Button variant="outline" size="sm" disabled={pending} onClick={() => run(syncNow)}>
      <IconRefresh className={cn(pending && 'motion-safe:animate-spin')} /><BusyLabel busy={pending} doing="Reading…">Sync calendars</BusyLabel>
    </Button>
  );
}

function CopyField({ id, value, label }: { id: string; value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex gap-2">
      <Input id={id} readOnly value={value} aria-label={label} onFocus={(e) => e.currentTarget.select()} className="text-muted-foreground" />
      <Button type="button" variant="outline" size="icon" className="shrink-0" aria-label={copied ? 'Copied' : `Copy ${label}`}
        onClick={async () => { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
        {copied ? <IconCheck aria-hidden /> : <IconCopy aria-hidden />}
      </Button>
    </div>
  );
}

export function FeedRow({ slug, label, airbnb, bookingCom, exportUrl, lastSynced, error }: {
  slug: string; label: string; airbnb: string; bookingCom: string; exportUrl: string; lastSynced: string | null; error: string | null;
}) {
  const { pending, run } = useAction();
  const [a, setA] = useState(airbnb);
  const [b, setB] = useState(bookingCom);
  const dirty = a !== airbnb || b !== bookingCom;
  const read = lastSynced && new Date(lastSynced).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Manila' });
  return (
    // the links are set once: a place is one line until it is opened, or until one of its calendars cannot be read
    <details className="group" open={!!error}>
      <summary className="hover:bg-muted flex min-h-12 cursor-pointer list-none flex-wrap items-center gap-x-3 px-4 py-2 text-sm [&::-webkit-details-marker]:hidden">
        <IconChevronRight className="text-muted-foreground size-4 shrink-0 group-open:rotate-90" aria-hidden />
        <span className="font-medium">{label}</span>
        <span className={cn('ml-auto', error ? 'text-destructive font-medium' : 'text-muted-foreground')}>
          {error ?? (read ? `Read ${read}` : airbnb || bookingCom ? 'Not read yet' : 'No links yet')}
        </span>
      </summary>
      <form className="grid gap-4 px-4 pt-2 pb-4 lg:grid-cols-2 lg:pl-11"
        onSubmit={(e) => { e.preventDefault(); run(() => saveFeeds(slug, a, b), () => { setA(a.trim()); setB(b.trim()); }); }}>
        <div className="grid content-start gap-2">
          <Label htmlFor={`a-${slug}`}>Airbnb calendar link</Label>
          <Input id={`a-${slug}`} type="url" inputMode="url" placeholder="https://www.airbnb.com/calendar/ical/….ics" value={a} onChange={(e) => setA(e.target.value)} />
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor={`b-${slug}`}>Booking.com calendar link</Label>
          <Input id={`b-${slug}`} type="url" inputMode="url" placeholder="https://ical.booking.com/v1/export?t=…" value={b} onChange={(e) => setB(e.target.value)} />
        </div>
        <div className="grid gap-2 lg:col-span-2">
          <Label htmlFor={`x-${slug}`}>Amihan link, to import on Airbnb and Booking.com</Label>
          <CopyField id={`x-${slug}`} value={exportUrl} label={`Amihan calendar link for ${label}`} />
        </div>
        <SaveRow className="lg:col-span-2" dirty={dirty} pending={pending} label="Save links" undo={() => { setA(airbnb); setB(bookingCom); }} />
      </form>
    </details>
  );
}

/** the end of a form: always there and waiting for a change, so typing moves nothing */
function SaveRow({ dirty, pending, label, undo, className }: { dirty: boolean; pending: boolean; label: string; undo: () => void; className?: string }) {
  return (
    <div className={cn('flex justify-end gap-2', className)}>
      <Button type="button" variant="ghost" className={cn(!dirty && 'invisible')} onClick={undo}>Undo</Button>
      <Button disabled={pending || !dirty}><BusyLabel busy={pending} doing="Saving…">{label}</BusyLabel></Button>
    </div>
  );
}

export function PaymentForm({ initial, labelledBy }: { initial: string; labelledBy: string }) {
  const { pending, run } = useAction();
  const [text, setText] = useState(initial);
  return (
    <form className="grid max-w-3xl gap-3" onSubmit={(e) => { e.preventDefault(); run(() => savePaymentMessage(text), () => setText(text.trim())); }}>
      <Textarea aria-labelledby={labelledBy} rows={10} value={text} onChange={(e) => setText(e.target.value)} className="field-sizing-fixed" />
      <SaveRow dirty={text !== initial} pending={pending} label="Save message" undo={() => setText(initial)} />
    </form>
  );
}

export function StaffList({ staff, me }: { staff: { userId: string; email: string }[]; me: string }) {
  const { pending, run } = useAction();
  const [email, setEmail] = useState('');
  return (
    <Card className="max-w-3xl gap-0 py-0">
      <ul className="divide-y">
        {staff.map((s) => (
          <li key={s.userId} className="flex min-h-14 items-center gap-3 px-4 py-2">
            <span className="min-w-0 flex-1 truncate text-sm">{s.email}</span>
            {s.userId === me
              ? <span className="text-muted-foreground px-3 text-sm">You</span>
              : <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => removeStaff(s.userId))}>Remove</Button>}
          </li>
        ))}
      </ul>
      <form className="flex flex-col gap-2 border-t p-4 sm:flex-row" onSubmit={(e) => { e.preventDefault(); run(() => addStaff(email), () => setEmail('')); }}>
        <Input type="email" required aria-label="Email of the person to add" placeholder="name@example.com" autoCapitalize="none"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button className="shrink-0" disabled={pending}>Add staff</Button>
      </form>
    </Card>
  );
}
