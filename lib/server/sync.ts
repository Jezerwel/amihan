import 'server-only';
import { manilaToday } from '@/lib/booking/dates';
import { parseIcal } from '@/lib/booking/ical';
import { adminClient } from './supabase';

type Source = 'airbnb' | 'booking_com';
export type SyncResult = { destination: string; source: Source; ok: boolean; events?: number; error?: string };

async function fetchFeed(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: 'no-store', headers: { accept: 'text/calendar' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  if (!text.includes('BEGIN:VCALENDAR')) throw new Error('not an iCal feed');
  return text;
}

type FeedLinks = { destination: string; airbnb_ical_url: string | null; booking_com_ical_url: string | null };

/** frees the nights that were read from a calendar link which is no longer there. A failure is only logged: the next
 *  sync tries again. */
export async function freeUnlinkedNights(rows: FeedLinks[]) {
  const unlinked = rows.flatMap((r) => [
    ...(r.airbnb_ical_url ? [] : [`and(destination.eq.${r.destination},source.eq.airbnb)`]),
    ...(r.booking_com_ical_url ? [] : [`and(destination.eq.${r.destination},source.eq.booking_com)`]),
  ]);
  if (!unlinked.length) return;
  const { error } = await adminClient().from('blocks').delete().or(unlinked.join(','));
  if (error) console.error('[sync] could not free unlinked nights', error.message);
}

/** reads every configured channel feed and replaces that channel's blocks. A feed that fails keeps its old blocks:
 *  an outage must never free nights that are taken. */
export async function syncCalendars(now = new Date()): Promise<SyncResult[]> {
  const db = adminClient();
  const { data, error } = await db.from('destination_settings').select('destination, airbnb_ical_url, booking_com_ical_url');
  if (error) throw error;
  await freeUnlinkedNights(data);
  const today = manilaToday(now);
  const jobs = data.flatMap((row) =>
    ([['airbnb', row.airbnb_ical_url], ['booking_com', row.booking_com_ical_url]] as const)
      .filter(([, url]) => !!url)
      .map(async ([source, url]): Promise<SyncResult> => {
        try {
          const events = parseIcal(await fetchFeed(url!)).filter((e) => e.checkOut > today);
          const { error: e } = await db.rpc('replace_channel_blocks', { p_destination: row.destination, p_source: source, p_events: events });
          if (e) throw new Error(e.message);
          return { destination: row.destination, source, ok: true, events: events.length };
        } catch (e) {
          return { destination: row.destination, source, ok: false, error: e instanceof Error ? e.message : String(e) };
        }
      }),
  );
  const results = await Promise.all(jobs);
  // written once every channel is read: a channel that worked clears the place's error, also the other channel's
  await Promise.all(data.map(async ({ destination }) => {
    const failed = results.filter((r) => r.destination === destination && !r.ok);
    if (!failed.length) return;
    const last_sync_error = failed.map((r) => `${r.source === 'airbnb' ? 'Airbnb' : 'Booking.com'}: ${r.error}`).join('. ');
    await db.from('destination_settings').update({ last_sync_error }).eq('destination', destination);
  }));
  return results;
}
