import 'server-only';
import { requestExpired, staffExpiringSoon } from '@/lib/booking/messages';
import { ID_KEEP_HOURS_UNSENT, idDeleteAfter, needsExpiryWarning } from '@/lib/booking/rules';
import { sendMail, siteUrl } from './mail';
import { staffEmails } from './staff';
import { summaryOf, type StayRow } from './stays';
import { adminClient } from './supabase';
import { ID_BUCKET } from './waitingIds';

export type HousekeepingResult = { expired: number; warned: number; idsDeleted: number; failed: string[] };

/** a file this old without a request was left behind. An hour less than what guests are promised, because this runs
 *  every 15 minutes and a run can fail. */
const LEFT_BEHIND_MS = (ID_KEEP_HOURS_UNSENT - 1) * 3_600_000;

/** a query's rows; a query that failed throws, so it is never taken for "nothing to do" */
async function rows(query: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<StayRow[]> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as StayRow[];
}

/** the timed work of the Direct channel: record expired requests and tell their guests, warn Staff about requests
 *  close to expiring, and delete Proof of identity that is due (docs/adr/0004). Each part runs whatever happens to the
 *  others, and `failed` names the ones that did not finish. IDs go before emails: a slow mail server must not hold up
 *  their deletion. */
export async function housekeeping(now = new Date()): Promise<HousekeepingResult> {
  const db = adminClient();
  const failed: string[] = [];
  const part = async (name: string, work: () => Promise<number>) => {
    try { return await work(); } catch (e) {
      console.error('[housekeeping]', name, e instanceof Error ? e.message : e);
      failed.push(name);
      return 0;
    }
  };

  await part('expire requests', async () => (await rows(db.rpc('expire_requests'))).length);

  const due = await part('delete IDs that are due', async () => {
    let deleted = 0, kept = 0;
    for (const row of await rows(db.from('stays').select('*').not('id_path', 'is', null))) {
      const after = idDeleteAfter({
        status: row.status, checkOut: row.check_out, holdUntil: new Date(row.hold_until),
        closedAt: row.closed_at ? new Date(row.closed_at) : null,
      });
      if (!after || after > now) continue;
      if (await deleteProofOfIdentity(row, now)) deleted++; else kept++;
    }
    if (kept) throw new Error(`${kept} could not be deleted`);
    return deleted;
  });
  const leftBehind = await part('delete IDs without a request', () => deleteLeftBehindIds(now));

  // guests whose request expired and who have not been told
  const expired = await part('tell guests', async () => {
    const untold = await rows(db.from('stays').select('*').eq('status', 'expired').is('guest_told_expired_at', null));
    for (const row of untold) {
      if (await sendMail(row.email, requestExpired(summaryOf(row)))) {
        await rows(db.from('stays').update({ guest_told_expired_at: now.toISOString() }).eq('id', row.id));
      }
    }
    return untold.length;
  });

  // Staff: requests that expire within 4 hours; a warning that did not go out is tried again at the next run
  const warned = await part('warn Staff', async () => {
    const waiting = await rows(db.from('stays').select('*').eq('status', 'requested').is('expiry_warned_at', null));
    const soon = waiting.filter((r) => needsExpiryWarning(new Date(r.created_at), now));
    const to = soon.length ? await staffEmails() : [];
    let sent = 0;
    for (const row of soon) {
      if (!(await sendMail(to, staffExpiringSoon(summaryOf(row), `${siteUrl()}/dashboard`), row.email))) continue;
      await rows(db.from('stays').update({ expiry_warned_at: now.toISOString() }).eq('id', row.id));
      sent++;
    }
    return sent;
  });

  return { expired, warned, idsDeleted: due + leftBehind, failed };
}

/** deletes ID files that no stay points to: the guest left the form, or removing the file failed */
async function deleteLeftBehindIds(now: Date): Promise<number> {
  const db = adminClient();
  // first their keys, so that no request can attach a file from here on; a file is always younger than its key
  await rows(db.from('waiting_ids').delete().lt('created_at', new Date(now.getTime() - LEFT_BEHIND_MS).toISOString()).select('id'));
  const bucket = db.storage.from(ID_BUCKET);
  const list = async (folder: string, offset: number) => {
    const { data, error } = await bucket.list(folder, { limit: 100, offset });
    if (error) throw error;
    return data;
  };
  const leftBehind: string[] = [];
  for (const folder of await list('', 0)) { // one folder per place
    for (let offset = 0, page; (page = await list(folder.name, offset)).length; offset += page.length) {
      const old = page.filter((f) => f.created_at && now.getTime() - new Date(f.created_at).getTime() > LEFT_BEHIND_MS)
        .map((f) => `${folder.name}/${f.name}`);
      if (!old.length) continue;
      const known = new Set((await rows(db.from('stays').select('id_path').in('id_path', old))).map((r) => r.id_path));
      leftBehind.push(...old.filter((path) => !known.has(path)));
    }
  }
  if (!leftBehind.length) return 0;
  const { error } = await bucket.remove(leftBehind);
  if (error) throw error;
  return leftBehind.length;
}

/** deletes a stay's Proof of identity file and records when; false (and the file stays) if storage refused,
 *  in which case the next housekeeping run tries again */
export async function deleteProofOfIdentity(row: Pick<StayRow, 'id' | 'id_path'>, now = new Date()): Promise<boolean> {
  if (!row.id_path) return true;
  const db = adminClient();
  const { error } = await db.storage.from(ID_BUCKET).remove([row.id_path]);
  if (error) { console.error('[id] could not delete an ID', row.id, error.message); return false; }
  const saved = await db.from('stays').update({ id_path: null, id_deleted_at: now.toISOString() }).eq('id', row.id);
  if (saved.error) console.error('[id] deleted an ID but could not record it', row.id, saved.error.message);
  return !saved.error;
}
