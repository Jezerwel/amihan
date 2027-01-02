'use client';

// What Staff can do to a direct stay: accept, decline, mark paid, cancel. The rows to answer and the tables share it.
import { useState } from 'react';
import { IconAlertTriangle } from '@tabler/icons-react';
import { acceptRequest, cancelStay, declineRequest, markPaid } from '@/app/(staff)/dashboard/actions';
import { formatDate, type IsoDate } from '@/lib/booking/dates';
import type { StayView } from '@/lib/server/dashboard';
import { BusyLabel, Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetActions } from './Sheet';
import { useAction } from './use-action';

/** another channel has a booking on some of these nights: check it before saying yes */
const clashAdvice: Partial<Record<StayView['status'], string>> = {
  requested: 'Check it before you accept.',
  awaiting_payment: 'Check it before the guest pays.',
  paid: 'Check it with the other channel and the guest.',
};

export function Clashes({ clashes, status }: { clashes: string[]; status: StayView['status'] }) {
  return (
    <div role="note" className="flex gap-2 rounded-md border border-destructive text-destructive px-3 py-2 text-xs">
      <IconAlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden />
      <div className="flex flex-col gap-1">
        <p className="font-medium">Shares nights with {clashes.length === 1 ? 'a booking' : 'bookings'} on another channel. {clashAdvice[status]}</p>
        <ul className="flex flex-col gap-1">{clashes.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
    </div>
  );
}

type Panel = null | 'accept' | 'decline' | 'cancel';

/** the stay's actions and the two confirm panels; render `panels` once next to the buttons */
export function useStayActions(stay: StayView, placeName: string, defaultPayment: string) {
  const [panel, setPanel] = useState<Panel>(null);
  const [text, setText] = useState('');
  const { pending, run } = useAction();

  const open = (p: Exclude<Panel, null>) => { setText(p === 'accept' ? defaultPayment : ''); setPanel(p); };
  const close = (o: boolean) => { if (!o) setPanel(null); };

  const panels = (
    <>
      <Sheet open={panel === 'accept'} onOpenChange={close} title={`Accept ${stay.guestName}`}>
        <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); run(() => acceptRequest(stay.id, text), () => setPanel(null)); }}>
          <p className="text-muted-foreground text-sm">
            {placeName}, {formatDate(stay.checkIn as IsoDate)} to {formatDate(stay.checkOut as IsoDate)}. We email the guest this message with
            the stay&rsquo;s details.
          </p>
          {stay.clashes.length > 0 && <Clashes clashes={stay.clashes} status={stay.status} />}
          <Label htmlFor={`pm-${stay.id}`}>Payment message</Label>
          <Textarea id={`pm-${stay.id}`} value={text} onChange={(e) => setText(e.target.value)} rows={9} required className="field-sizing-fixed" />
          <SheetActions>
            <Button type="button" variant="outline" onClick={() => setPanel(null)}>Back</Button>
            <Button type="submit" disabled={pending}><BusyLabel busy={pending} doing="Sending…">Accept and send</BusyLabel></Button>
          </SheetActions>
        </form>
      </Sheet>

      <Sheet open={panel === 'decline' || panel === 'cancel'} onOpenChange={close}
        title={panel === 'cancel' ? `Cancel ${stay.guestName}'s stay` : `Decline ${stay.guestName}`}>
        <form className="grid gap-3" onSubmit={(e) => {
          e.preventDefault();
          run(() => (panel === 'cancel' ? cancelStay(stay.id, text) : declineRequest(stay.id, text)), () => setPanel(null));
        }}>
          <p className="text-muted-foreground text-sm">The nights become free again and we email the guest. We delete their ID now.</p>
          <Label htmlFor={`rs-${stay.id}`}>Message to the guest <span className="text-muted-foreground font-normal">(optional)</span></Label>
          <Textarea id={`rs-${stay.id}`} value={text} onChange={(e) => setText(e.target.value)} rows={4} className="field-sizing-fixed" />
          <SheetActions>
            <Button type="button" variant="outline" onClick={() => setPanel(null)}>Back</Button>
            <Button type="submit" variant="destructive" disabled={pending}>
              <BusyLabel busy={pending} doing="Sending…">{panel === 'cancel' ? 'Cancel the stay' : 'Decline'}</BusyLabel>
            </Button>
          </SheetActions>
        </form>
      </Sheet>
    </>
  );

  return { pending, open, panels, markPaid: () => run(() => markPaid(stay.id)) };
}
