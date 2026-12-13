'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { IconCheck, IconCopy, IconRefresh } from '@tabler/icons-react';
import { addStaff, removeStaff, savePaymentMessage, saveFeeds, syncNow, type ActionResult } from '@/app/(staff)/dashboard/actions';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (job: () => Promise<ActionResult>, after?: () => void) => start(async () => {
    const res = await job();
    if (res.ok) { toast.success(res.message); after?.(); router.refresh(); } else toast.error(res.message);
  });
  return { pending, run };
}

export function SyncButton() {
  const { pending, run } = useAction();
  return (
    <Button variant="outline" size="sm" disabled={pending} onClick={() => run(syncNow)}>
      <IconRefresh className={cn(pending && 'motion-safe:animate-spin')} />{pending ? 'Reading…' : 'Sync calendars'}
    </Button>
  );
}

function CopyField({ id, value, label }: { id: string; value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex gap-2">
      <Input id={id} readOnly value={value} aria-label={label} onFocus={(e) => e.currentTarget.select()} className="text-muted-foreground font-mono text-xs md:text-xs" />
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
  return (
    <Card className="gap-4 py-4 shadow-xs">
      <form className="contents" onSubmit={(e) => { e.preventDefault(); run(() => saveFeeds(slug, a, b)); }}>
        <CardHeader className="px-4">
          <CardTitle className="text-sm">{label}</CardTitle>
          <CardDescription className={cn('text-xs', error && 'text-destructive font-medium')}>
            {error ?? (lastSynced ? `Read ${new Date(lastSynced).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })}` : 'Not read yet')}
          </CardDescription>
          {(error || lastSynced) && (
            <CardAction>
              <Badge variant="outline" className="gap-1.5 font-normal">
                <span className={cn('size-1.5 rounded-full', error ? 'bg-destructive' : 'bg-emerald-500')} aria-hidden />{error ? 'Error' : 'Connected'}
              </Badge>
            </CardAction>
          )}
        </CardHeader>
        <CardContent className="grid gap-4 px-4">
          <div className="grid gap-2">
            <Label htmlFor={`a-${slug}`}>Airbnb calendar link</Label>
            <Input id={`a-${slug}`} type="url" inputMode="url" placeholder="https://www.airbnb.com/calendar/ical/….ics" value={a} onChange={(e) => setA(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`b-${slug}`}>Booking.com calendar link</Label>
            <Input id={`b-${slug}`} type="url" inputMode="url" placeholder="https://ical.booking.com/v1/export?t=…" value={b} onChange={(e) => setB(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`x-${slug}`}>Amihan link, to import on Airbnb and Booking.com</Label>
            <CopyField id={`x-${slug}`} value={exportUrl} label={`Amihan calendar link for ${label}`} />
          </div>
        </CardContent>
        {dirty && (
          <CardFooter className="justify-end gap-2 border-t px-4 [.border-t]:pt-4">
            <Button type="button" variant="ghost" size="sm" onClick={() => { setA(airbnb); setB(bookingCom); }}>Undo</Button>
            <Button size="sm" disabled={pending}>{pending ? 'Saving…' : 'Save links'}</Button>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}

export function PaymentForm({ initial }: { initial: string }) {
  const { pending, run } = useAction();
  const [text, setText] = useState(initial);
  return (
    <Card className="gap-4 py-4 shadow-xs">
      <form className="contents" onSubmit={(e) => { e.preventDefault(); run(() => savePaymentMessage(text)); }}>
        <CardContent className="px-4">
          <Textarea aria-label="Payment message" rows={10} value={text} onChange={(e) => setText(e.target.value)} className="field-sizing-fixed" />
        </CardContent>
        {text !== initial && (
          <CardFooter className="justify-end gap-2 px-4">
            <Button type="button" variant="ghost" size="sm" onClick={() => setText(initial)}>Undo</Button>
            <Button size="sm" disabled={pending}>{pending ? 'Saving…' : 'Save message'}</Button>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}

export function StaffList({ staff, me }: { staff: { userId: string; email: string }[]; me: string }) {
  const { pending, run } = useAction();
  const [email, setEmail] = useState('');
  return (
    <Card className="gap-0 py-0 shadow-xs">
      <ul className="divide-y">
        {staff.map((s) => (
          <li key={s.userId} className="flex min-h-14 items-center gap-3 px-4 py-2">
            <Avatar><AvatarFallback>{s.email.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
            <span className="min-w-0 flex-1 truncate text-sm">{s.email}</span>
            {s.userId === me
              ? <Badge variant="secondary" className="font-normal">You</Badge>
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
