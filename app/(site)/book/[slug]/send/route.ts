import { z } from 'zod';
import { destinationBySlug, directChannelOn, type Property } from '@/lib/site';
import { manilaToday, parseIsoDate } from '@/lib/booking/dates';
import { requestReceived, staffNewRequest } from '@/lib/booking/messages';
import { estimatedTotal, stayProblem, stayProblemText } from '@/lib/booking/rules';
import { sendMail, siteUrl } from '@/lib/server/mail';
import { staffEmails } from '@/lib/server/staff';
import { refOf, summaryOf, takenStays, type StayRow } from '@/lib/server/stays';
import { adminClient } from '@/lib/server/supabase';
import { attemptHash, ipOf } from '@/lib/server/waitingIds';

export type Field = 'dates' | 'guests' | 'name' | 'email' | 'phone' | 'arrival' | 'note' | 'id' | 'consent' | 'check';

export type RequestResult =
  | { ok: true; ref: string; email: string }
  /** `idGone`: this form's ID is not here any more, so it has to be uploaded again */
  | { ok: false; message: string; fields: Partial<Record<Field, string>>; idGone?: true };

/** requests one connection may send in an hour. One that is refused, such as for taken nights, does not count. */
const REQUESTS_PER_HOUR = 5;

const schema = z.object({
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.coerce.number().int(),
  name: z.string().trim().min(2, 'Please enter your full name.').max(120, 'Use at most 120 characters.'),
  email: z.string().trim().max(254).pipe(z.email('Please enter an email address like name@example.com.')),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'Please enter a phone number, for example +63 917 123 4567.'),
  arrival: z.string().trim().max(40).optional().default(''),
  note: z.string().trim().max(1000, 'Use at most 1,000 characters.').optional().default(''),
  /** the key of the ID that this form uploaded (app/api/id/route.ts) */
  id: z.uuid('Please add a photo or PDF of a government ID.'),
  consent: z.literal('on', { error: 'Please agree to how we use your ID so we can send your request.' }),
});

const fail = (message: string, fields: Partial<Record<Field, string>> = {}): RequestResult => ({ ok: false, message, fields });

/** the request form sends here (components/booking/RequestForm.tsx) */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const place = destinationBySlug((await params).slug);
  const form = await request.formData().catch(() => null); // the guest stopped it halfway
  if (!directChannelOn || !place || !form) return new Response(null, { status: form ? 404 : 400 });
  return Response.json(await saveRequest(place, form, ipOf(request.headers)));
}

async function saveRequest(place: Property, form: FormData, ip: string): Promise<RequestResult> {
  const raw = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')) as Record<string, string>;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Partial<Record<Field, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]) as Field;
      if (!fields[key]) fields[key] = issue.message;
    }
    return fail('Your request is not sent yet. Please check the details marked below.', fields);
  }
  const v = parsed.data;
  const checkIn = parseIsoDate(v.checkIn);
  const checkOut = parseIsoDate(v.checkOut);
  if (!checkIn || !checkOut) return fail('Please choose your dates.', { dates: 'Please choose a check-in and a check-out date.' });

  // the key was given after the person check, and it works for one request
  const idGone: RequestResult = {
    ok: false, idGone: true, message: 'Your request is not sent yet. Please send it again.',
    fields: { id: 'We no longer have this file. Press Send request to upload it again.' },
  };
  const db = adminClient();
  const waiting = await db.from('waiting_ids').select('id').eq('id', v.id).eq('ready', true).maybeSingle();
  if (waiting.error) throw new Error(waiting.error.message);
  if (!waiting.data) return idGone;

  const now = new Date();
  const stay = { checkIn, checkOut };
  const problem = stayProblem(stay, { today: manilaToday(now), guests: v.guests, maxGuests: place.guests, taken: await takenStays(place.slug, now) });
  if (problem) return fail(stayProblemText[problem], problem === 'guests' ? { guests: stayProblemText[problem] } : { dates: stayProblemText[problem] });

  const { data, error } = await db.rpc('request_with_waiting_id', {
    p_waiting_id: v.id, p_destination: place.slug, p_check_in: checkIn, p_check_out: checkOut, p_guests: v.guests, p_guest_name: v.name,
    p_email: v.email, p_phone: v.phone, p_arrival_time: v.arrival, p_note: v.note,
    p_estimated_total: estimatedTotal(stay, place.pricePerNight), p_ip_hash: attemptHash('request', ip), p_limit: REQUESTS_PER_HOUR,
  });
  if (error || !data) {
    if (error?.message.includes('id_gone')) return idGone;
    if (error?.message.includes('too_many')) {
      return fail('Your request is not sent: too many came from this connection. Please try again in an hour, or email us and we will help.');
    }
    if (error?.message.includes('nights_taken')) return fail(stayProblemText.taken, { dates: stayProblemText.taken });
    console.error('[request] insert failed', error?.message);
    return fail('We could not send your request. Please try again in a moment.');
  }

  const row = data as StayRow;
  const summary = summaryOf(row);
  await Promise.all([
    sendMail(row.email, requestReceived(summary)),
    staffEmails().then((to) => sendMail(to, staffNewRequest(summary, `${siteUrl()}/dashboard`), row.email)),
  ]);
  return { ok: true, ref: refOf(row.id), email: row.email };
}
