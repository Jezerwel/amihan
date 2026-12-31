import 'server-only';
import { createHash } from 'node:crypto';
import { adminClient } from './supabase';

// A guest's ID between its upload and the request it belongs to (docs/adr/0004, table waiting_ids). The key is the
// secret of the form that uploaded it: without it nobody can store, delete or attach the file.

export const ID_BUCKET = 'proof-of-identity';
export const MAX_ID_BYTES = 4 * 1024 * 1024;
/** files one connection may upload in an hour: a guest may change the photo, untick and try again many times */
const UPLOADS_PER_HOUR = 20;

export const ipOf = (h: Headers) => (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';

/** what `request_attempts` counts by: uploads and requests from one connection have a limit each */
export const attemptHash = (what: 'request' | 'upload', ip: string) =>
  createHash('sha256').update(`${process.env.CRON_SECRET ?? ''}:${what}:${ip}`).digest('hex');

/** the file's real type from its first bytes, whatever its name says */
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return 'application/pdf';
  if (String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

/** the key for one file, or null when this connection has uploaded too many */
export async function startWaitingId(folder: string, ip: string): Promise<string | null> {
  const { data, error } = await adminClient().rpc('start_waiting_id', { p_folder: folder, p_ip_hash: attemptHash('upload', ip), p_limit: UPLOADS_PER_HOUR });
  if (error) throw new Error(error.message);
  return data as string | null;
}

/** stores the one file of a key; `gone` when the key was removed, attached or never given */
export async function storeWaitingId(key: string, bytes: Uint8Array): Promise<'stored' | 'gone' | 'wrong type'> {
  const type = sniff(bytes);
  if (!type) return 'wrong type';
  const db = adminClient();
  const row = await db.from('waiting_ids').select('id_path').eq('id', key).eq('ready', false).maybeSingle();
  if (row.error) throw new Error(row.error.message);
  if (!row.data) return 'gone';
  const upload = await db.storage.from(ID_BUCKET).upload(row.data.id_path, bytes, { contentType: type, upsert: false });
  if (upload.error) throw new Error(upload.error.message);
  // the guest may have removed it while it was being stored
  const kept = await db.from('waiting_ids').update({ ready: true }).eq('id', key).select('id');
  if (kept.data?.length) return 'stored';
  await db.storage.from(ID_BUCKET).remove([row.data.id_path]);
  if (kept.error) throw new Error(kept.error.message);
  return 'gone';
}

/** deletes the file of a key that has no request yet; an ID that belongs to a request has no key any more */
export async function removeWaitingId(key: string): Promise<void> {
  const db = adminClient();
  const row = await db.from('waiting_ids').delete().eq('id', key).select('id_path').maybeSingle();
  if (row.error) throw new Error(row.error.message);
  if (!row.data) return;
  const { error } = await db.storage.from(ID_BUCKET).remove([row.data.id_path]);
  if (error) throw new Error(error.message); // housekeeping deletes it
}
