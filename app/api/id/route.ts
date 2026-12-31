import { z } from 'zod';
import { destinationBySlug, directChannelOn } from '@/lib/site';
import { MAX_ID_BYTES, ipOf, removeWaitingId, startWaitingId, storeWaitingId } from '@/lib/server/waitingIds';

// The request form uploads a guest's ID here while they fill in the rest (components/booking/useIdUpload.ts). POST
// checks the person and the connection and gives a key, PUT stores the file under that key, DELETE deletes it.

/** why there is no file, for the guest: beside the ID or beside the person check */
export type UploadProblem = { field: 'id' | 'check'; text: string };

const no = (status: number, text: string, field: UploadProblem['field'] = 'id') =>
  Response.json({ field, text } satisfies UploadProblem, { status });
const keyOf = (request: Request) => z.uuid().safeParse(request.headers.get('x-id-key')).data;
const gone = () => no(410, 'We no longer have this file. Press Send request to upload it again.');

async function turnstileOk(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV !== 'production';
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  }).catch(() => null);
  const json = res ? ((await res.json().catch(() => null)) as { success?: boolean } | null) : null;
  return json?.success === true;
}

export async function POST(request: Request) {
  const asked = z.object({ slug: z.string(), token: z.string() }).safeParse(await request.json().catch(() => null)).data;
  const place = asked && destinationBySlug(asked.slug);
  if (!directChannelOn || !place) return new Response('Not found', { status: 404 });
  const ip = ipOf(request.headers);
  if (!(await turnstileOk(asked.token, ip))) return no(403, 'Please try the check again.', 'check');
  const key = await startWaitingId(place.slug, ip);
  return key ? Response.json({ key }) : no(429, 'Too many files came from this connection. Try again in an hour, or email us.');
}

export async function PUT(request: Request) {
  const key = keyOf(request);
  if (!directChannelOn || !key) return gone();
  const tooLarge = () => no(413, 'Please use a file of up to 4 MB.');
  // refused by its stated size first, so a huge body is never read
  if (Number(request.headers.get('content-length')) > MAX_ID_BYTES) return tooLarge();
  const bytes = await request.arrayBuffer().then((b) => new Uint8Array(b), () => null);
  if (!bytes) return new Response(null, { status: 400 }); // the guest stopped it halfway
  if (bytes.length > MAX_ID_BYTES) return tooLarge();
  const result = await storeWaitingId(key, bytes);
  if (result === 'gone') return gone();
  return result === 'stored' ? Response.json({ key }) : no(415, 'Please send a JPG, PNG, WebP or PDF file.');
}

export async function DELETE(request: Request) {
  const key = keyOf(request);
  if (directChannelOn && key) await removeWaitingId(key);
  return new Response(null, { status: 204 });
}
