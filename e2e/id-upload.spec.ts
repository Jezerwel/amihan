// The guest's ID uploads while they fill in the request form: when it may start, what Send waits for, and how it is deleted.
import { createHash, randomUUID } from 'node:crypto';
import { expect as playwrightExpect, test, type Page, type Request } from '@playwright/test';
import { formatDate } from '../lib/booking/dates';
import { dayButton, db, isoIn, tinyPng } from './helpers';

// the first upload waits for Cloudflare's script
const expect = playwrightExpect.configure({ timeout: 20_000 });
const PLACE = 'megaworld-davao';
const GUEST = 'id-upload@guest.test';
const photo = { name: 'id.png', mimeType: 'image/png', buffer: tinyPng };
const bucket = () => db().storage.from('proof-of-identity');

test.use({ viewport: { width: 390, height: 844 } });

/** the keys of every file these tests uploaded */
const allKeys: string[] = [];
/** deletes what these tests made, and nothing else */
const clear = async () => {
  const waiting = await db().from('waiting_ids').delete().in('id', allKeys).select('id_path');
  if (waiting.data?.length) await bucket().remove(waiting.data.map((w) => w.id_path));
  const { data } = await db().from('stays').delete().eq('email', GUEST).select('id_path');
  const paths = (data ?? []).flatMap((s) => s.id_path ?? []);
  if (paths.length) await bucket().remove(paths);
};
test.beforeAll(clear);
test.afterAll(clear);

/** a connection of its own for each test, so no test uses up another's limit */
const newIp = () => `203.0.113.7:${randomUUID()}`;

/** opens the form and keeps what it does with the ID: each upload's key, and every call in order */
async function openForm(page: Page, ip = newIp()) {
  const keys: string[] = [];
  const calls: string[] = [];
  /** set to hold or break an upload */
  const put: { then?: () => Promise<'send' | 'break'> } = {};
  await page.route('**/api/id', async (route) => {
    const r = route.request();
    calls.push(r.method());
    if (r.method() === 'PUT' && (await put.then?.()) === 'break') return route.abort('connectionreset');
    await route.continue({ headers: { ...r.headers(), 'x-forwarded-for': ip } }).catch(() => {}); // taken back meanwhile
  });
  await page.route('**/book/**', (route) => route.continue({ headers: { ...route.request().headers(), 'x-forwarded-for': ip } }));
  page.on('response', async (r) => {
    if (r.url().endsWith('/api/id') && r.request().method() === 'POST' && r.ok()) { const { key } = await r.json(); keys.push(key); allKeys.push(key); }
  });
  const sent: Request[] = [];
  page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/book/')) sent.push(r); });
  await page.goto(`/book/${PLACE}`);
  await dayButton(page, isoIn(2)); // the form runs
  return { keys, calls, put, sent };
}

async function fillRest(page: Page, night: number) {
  await (await dayButton(page, isoIn(night))).click();
  await (await dayButton(page, isoIn(night + 1))).click();
  await page.getByLabel('Full name, as on your ID').fill('Ida Upload');
  await page.getByLabel('Email').fill(GUEST);
  await page.getByLabel('Mobile number').fill('+63 917 555 0199');
}

const line = (page: Page) => page.locator('.book__id-line');
const agree = (page: Page) => page.getByRole('checkbox');
const choose = (page: Page, file: { name: string; mimeType: string; buffer: Buffer } = photo) => page.locator('#f-id').setInputFiles(file);
const send = (page: Page) => page.locator('.book__bar').getByRole('button', { name: 'Send request' });
const done = (page: Page) => expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();
const pathOf = async (key: string) => (await db().from('waiting_ids').select('id_path').eq('id', key).maybeSingle()).data?.id_path as string | undefined;
const stored = async (path: string) => !(await bucket().download(path)).error;
const requests = async () => (await db().from('stays').select('id_path').eq('email', GUEST).order('created_at', { ascending: false })).data!;

test('the ID uploads before Send is pressed, and Send only attaches it', async ({ page }) => {
  const form = await openForm(page);
  await agree(page).check();
  await choose(page);
  await expect(line(page)).toHaveText('Uploaded');
  const path = (await pathOf(form.keys[0]))!;
  expect(path).toMatch(new RegExp(`^${PLACE}/`));
  expect(path).not.toContain(form.keys[0]); // Staff's links show the path, never the key

  await fillRest(page, 300);
  await send(page).click();
  await done(page);
  expect(form.calls).toEqual(['POST', 'PUT']);
  expect(form.sent).toHaveLength(1);
  expect(form.sent[0].postData()).not.toContain('JFIF');
  expect((await requests())[0].id_path).toBe(path);
  const file = await bucket().download(path);
  expect(file.data!.type).toBe('image/jpeg');
});

test('nothing of the ID leaves the browser before the guest agrees', async ({ page }) => {
  const form = await openForm(page);
  await choose(page);
  await expect(line(page)).toHaveText('Not uploaded yet. Tick the box above to upload it.');
  await page.waitForTimeout(1000);
  expect(form.calls).toEqual([]);
  await agree(page).check();
  await expect(line(page)).toHaveText('Uploaded');
  expect(form.calls).toEqual(['POST', 'PUT']);
});

test('Send waits for the upload, then sends one request', async ({ page }) => {
  const form = await openForm(page);
  let go = () => {};
  form.put.then = () => new Promise((r) => { go = () => r('send'); });
  await agree(page).check();
  await choose(page);
  await expect(line(page)).toHaveText('Uploading…');
  await fillRest(page, 302);
  await send(page).click();
  await expect(page.locator('.book__bar')).toContainText('Sending…');
  await expect.poll(() => form.calls.at(-1)).toBe('PUT');
  await page.waitForTimeout(500);
  expect(form.sent).toHaveLength(0);
  go();
  await done(page);
  expect(form.calls).toEqual(['POST', 'PUT']);
  expect(form.sent).toHaveLength(1);
});

test('an upload that failed is tried again by Send, and says so when it fails again', async ({ page }) => {
  const form = await openForm(page);
  form.put.then = async () => 'break';
  await agree(page).check();
  await choose(page);
  await expect(line(page)).toHaveText('Not uploaded yet. It uploads when you press Send request.');
  await fillRest(page, 304);
  await send(page).click();
  await expect(page.locator('#e-id')).toHaveText('Your ID did not upload. Check your connection and press Send request again.');
  await expect(page.locator('#f-id')).toBeFocused();
  expect(form.sent).toHaveLength(0);
  form.put.then = undefined;
  await send(page).click();
  await done(page);
  expect(form.sent).toHaveLength(1);
});

test('housekeeping deletes an ID after an hour without a request, and Send uploads it again', async ({ page, request }) => {
  const form = await openForm(page);
  await agree(page).check();
  await choose(page);
  await expect(line(page)).toHaveText('Uploaded');
  const path = (await pathOf(form.keys[0]))!;
  const housekeeping = async () => {
    const run = await request.post('/api/jobs/housekeeping', { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
    expect((await run.json()).failed).toEqual([]);
  };
  await housekeeping();
  expect(await stored(path)).toBe(true);
  // an hour later the key goes first: from then on the file cannot be attached. (The file's own age cannot be set here.)
  await db().from('waiting_ids').update({ created_at: new Date(Date.now() - 61 * 60_000).toISOString() }).eq('id', form.keys[0]);
  await housekeeping();
  expect(await pathOf(form.keys[0])).toBeUndefined();

  await fillRest(page, 306);
  await send(page).click();
  await done(page);
  expect(form.calls.filter((c) => c !== 'DELETE')).toEqual(['POST', 'PUT', 'POST', 'PUT']);
  const [sent] = await requests();
  expect(sent.id_path).not.toBe(path);
  expect(await stored(sent.id_path!)).toBe(true);
  await bucket().remove([path]);
});

test('removing the photo, choosing another or unticking deletes the file', async ({ page }) => {
  const form = await openForm(page);
  const paths: string[] = [];
  const uploaded = async () => {
    await expect(line(page)).toHaveText('Uploaded');
    paths.push((await pathOf(form.keys.at(-1)!))!);
  };
  const gone = () => expect.poll(() => stored(paths.at(-1)!)).toBe(false);
  await agree(page).check();
  await choose(page);
  await uploaded();
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.locator('#f-id')).toBeFocused();
  await gone();
  await choose(page);
  await uploaded();
  await choose(page, { name: 'id.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 an ID') });
  await gone();
  await uploaded();
  await agree(page).uncheck();
  await gone();
  await expect(line(page)).toHaveText('Not uploaded yet. Tick the box above to upload it.');

  // taken back while it is on its way, with Send waiting: nothing is sent
  let go = () => {};
  form.put.then = () => new Promise((r) => { go = () => r('send'); });
  await fillRest(page, 308);
  await agree(page).check();
  await expect(line(page)).toHaveText('Uploading…');
  await expect.poll(() => form.calls.at(-1)).toBe('PUT');
  await send(page).click();
  await agree(page).uncheck();
  go();
  await expect(page.locator('.book__alert')).toContainText('Your request is not sent, because your ID or your agreement changed.');
  await expect.poll(() => pathOf(form.keys.at(-1)!)).toBeUndefined();
  expect(form.sent).toHaveLength(0);
  expect(new Set(form.keys).size).toBe(4);
});

test('the server checks the file, the key and the connection itself', async ({ page, request }) => {
  const form = await openForm(page);
  const token = 'XXXX.DUMMY.TOKEN.XXXX'; // what Cloudflare's test key accepts
  const ip = newIp();
  const start = (body: object = { slug: PLACE, token }) => request.post('/api/id', { data: body, headers: { 'x-forwarded-for': ip } });
  const key = async () => { const { key: k } = await (await start()).json(); allKeys.push(k); return k as string; };
  const store = (k: string, data: Buffer) => request.put('/api/id', { data, headers: { 'x-id-key': k } });

  const a = await key();
  expect((await store(a, Buffer.from('<html>not an ID</html>'))).status()).toBe(415);
  expect((await store(a, Buffer.concat([tinyPng, Buffer.alloc(4 * 1024 * 1024)]))).status()).toBe(413);
  expect((await store(randomUUID(), tinyPng)).status()).toBe(410);
  expect((await store('', tinyPng)).status()).toBe(410);
  const path = (await pathOf(a))!;
  expect(await stored(path)).toBe(false);
  expect((await store(a, tinyPng)).status()).toBe(200);
  expect((await store(a, Buffer.from('%PDF-1.4 another file'))).status()).toBe(410); // one file for one key
  expect((await request.delete('/api/id', { headers: { 'x-id-key': a } })).status()).toBe(204);
  expect(await stored(path)).toBe(false);

  // once a request has the ID, its key does nothing
  await agree(page).check();
  await choose(page);
  await fillRest(page, 310);
  await send(page).click();
  await done(page);
  const [sent] = await requests();
  await request.delete('/api/id', { headers: { 'x-id-key': form.keys[0] } });
  expect((await store(form.keys[0], tinyPng)).status()).toBe(410);
  expect(await stored(sent.id_path!)).toBe(true);
  const { error } = await db().rpc('request_with_waiting_id', {
    p_waiting_id: form.keys[0], p_destination: PLACE, p_check_in: isoIn(312), p_check_out: isoIn(313), p_guests: 1, p_guest_name: 'Reuse',
    p_email: GUEST, p_phone: '+63 917 000 0000', p_arrival_time: '', p_note: '', p_estimated_total: 1,
    p_ip_hash: `e2e:${randomUUID()}`, p_limit: 1,
  });
  expect(error!.message).toBe('id_gone');

  // 20 files an hour, also when they are asked for at once; one was used above
  const many = await Promise.all(Array.from({ length: 25 }, () => start()));
  expect(many.filter((r) => r.ok())).toHaveLength(19);
  expect(many.find((r) => !r.ok())!.status()).toBe(429);
  for (const r of many.filter((m) => m.ok())) await request.delete('/api/id', { headers: { 'x-id-key': (await r.json()).key } });
});

test('nothing moves while the ID uploads, fails or is refused', async ({ page }) => {
  const form = await openForm(page);
  const seen = new Map<string, number>();
  const measure = async () => {
    const at = await page.locator('.book__section--last').evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
    seen.set((await line(page).innerText()).trim(), at);
  };
  await measure();
  await choose(page);
  await expect(line(page)).toContainText('Tick the box');
  await measure();
  let end: (how: 'send' | 'break') => void = () => {};
  form.put.then = () => new Promise((r) => { end = r; });
  await agree(page).check();
  await expect(line(page)).toHaveText('Uploading…');
  await measure();
  await expect.poll(() => form.calls.at(-1)).toBe('PUT');
  end('break');
  await expect(line(page)).toContainText('It uploads when you press Send request.');
  await measure();
  form.put.then = undefined;
  await choose(page, { name: 'id.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a PDF') });
  await expect(line(page)).toHaveText('Please send a JPG, PNG, WebP or PDF file.');
  await measure();
  await choose(page);
  await expect(line(page)).toHaveText('Uploaded');
  await measure();
  await page.route('**/api/id', (route) => route.fulfill({ status: 429, json: { field: 'id', text: 'Too many files came from this connection. Try again in an hour, or email us.' } }));
  await choose(page);
  await expect(line(page)).toContainText('Too many files');
  await measure();
  expect(seen.size).toBe(7);
  expect(new Set(seen.values()).size, JSON.stringify([...seen])).toBe(1);
});

/** a person check that the test answers itself: at once, or when it calls `window.answerCheck` */
const ownCheck = (page: Page, atOnce: boolean) => page.route('**/challenges.cloudflare.com/**', (route) => route.fulfill({
  contentType: 'text/javascript',
  body: `window.turnstile = {
      render: (el, o) => { window.answerCheck = () => o.callback('token'); if (${atOnce}) window.answerCheck(); return 'check'; },
      reset: () => { if (${atOnce}) window.answerCheck(); }, remove: () => {},
    };
    window[new URL(document.currentScript.src).searchParams.get('onload')]?.();`,
}));

test('refused dates do not count towards the limit of requests, and requests that were sent do', async ({ page, browser }) => {
  const ip = newIp();
  const ipHash = createHash('sha256').update(`${process.env.CRON_SECRET}:request:${ip}`).digest('hex');
  const attempts = () => db().from('request_attempts');
  await attempts().insert(Array(4).fill({ ip_hash: ipHash })); // four requests sent before
  await openForm(page, ip);
  await agree(page).check();
  await choose(page);
  await fillRest(page, 316);
  const blocks: string[] = [];
  try {
    for (let night = 316; night < 328; night += 2) { // someone else takes the nights just before Send, six times
      const block = await db().from('blocks').insert({ destination: PLACE, source: 'staff', check_in: isoIn(night), check_out: isoIn(night + 1) }).select('id').single();
      blocks.push(block.data!.id);
      await send(page).click();
      await expect(page.locator('#e-dates')).toHaveText('Some of these nights are taken. Choose other dates.');
      await (await dayButton(page, isoIn(night + 2))).click();
      await (await dayButton(page, isoIn(night + 3))).click();
    }
    await send(page).click();
    await done(page);

    const another = await browser.newPage();
    await openForm(another, ip);
    await agree(another).check();
    await choose(another);
    await fillRest(another, 330);
    await send(another).click();
    await expect(another.locator('.book__alert')).toContainText('too many came from this connection');
    await another.close();
    expect((await attempts().select('*', { count: 'exact', head: true }).eq('ip_hash', ipHash)).count).toBe(5);
  } finally {
    await db().from('blocks').delete().in('id', blocks);
    await attempts().delete().eq('ip_hash', ipHash);
  }
});

test('a slow upload goes on for as long as it moves, and one that stands still ends with words', async ({ page }) => {
  await page.clock.install();
  await ownCheck(page, true);
  const form = await openForm(page);
  const cdp = await page.context().newCDPSession(page);
  const speed = (uploadThroughput: number) =>
    cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput });
  await speed(150_000);
  await agree(page).check();
  await choose(page, { name: 'id.pdf', mimeType: 'application/pdf', buffer: Buffer.concat([Buffer.from('%PDF-1.4 '), Buffer.alloc(1_200_000)]) });
  await expect.poll(() => form.calls.at(-1)).toBe('PUT');
  for (let i = 0; i < 6; i++) { // six of its seconds are six minutes for the page
    await page.waitForTimeout(1000);
    await expect(line(page)).toHaveText('Uploading…');
    await page.clock.fastForward(60_000);
  }
  await expect(line(page)).toHaveText('Uploaded');
  await speed(-1);

  form.put.then = () => new Promise(() => {});
  await choose(page);
  await fillRest(page, 332);
  await expect.poll(() => form.calls.at(-1)).toBe('PUT');
  await send(page).click();
  await page.clock.fastForward(76_000);
  await expect(page.locator('#e-id')).toHaveText('Your ID did not upload. Check your connection and press Send request again.');
  form.put.then = undefined;
  await send(page).click();
  await done(page);
});

test('the upload waits for a slow person check, and Send says so when it does not come', async ({ page }) => {
  await page.clock.install();
  await ownCheck(page, false);
  const form = await openForm(page);
  await agree(page).check();
  await choose(page);
  await page.clock.runFor(15_000);
  await expect(line(page)).toHaveText('Not uploaded yet. It waits for the check that you are a person.');
  await fillRest(page, 334);
  await send(page).click();
  await page.clock.runFor(31_000);
  await expect(page.locator('#e-check')).toHaveText('The person check is not done yet. Try again.');
  await expect(page.locator('#f-check')).toBeFocused();
  expect(form.calls).toEqual([]);
  await page.evaluate('answerCheck()');
  await expect(line(page)).toHaveText('Uploaded');
  await send(page).click();
  await done(page);
  expect(form.calls).toEqual(['POST', 'PUT']);
});

test('an ID removed without a connection is deleted when the connection is back', async ({ page, context }) => {
  const form = await openForm(page);
  await agree(page).check();
  await choose(page);
  await expect(line(page)).toHaveText('Uploaded');
  const path = (await pathOf(form.keys[0]))!;
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Remove' }).click();
  await page.waitForTimeout(1000);
  expect(await stored(path)).toBe(true);
  await context.setOffline(false);
  await expect.poll(() => stored(path)).toBe(false);
});

test('Send waits for a photo that is still being read', async ({ page }) => {
  await page.addInitScript(() => {
    const read = window.createImageBitmap;
    const slow = async (file: File) => { await new Promise((r) => { (window as { goOn?: unknown }).goOn = r; }); return read(file); };
    window.createImageBitmap = slow as typeof read;
  });
  const form = await openForm(page);
  await fillRest(page, 336);
  await agree(page).check();
  await choose(page, { name: 'broken.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not a photo') });
  await expect(page.locator('.book__drop')).toHaveText('Reading the photo…');
  await send(page).click();
  await expect(page.locator('.book__bar')).toContainText('Sending…');
  await page.evaluate('goOn()');
  await expect(page.locator('#e-id')).toHaveText('We cannot read this photo. Please send a JPG, PNG or PDF.');
  await expect(page.locator('#f-id')).toBeFocused();

  // agreement taken back while it is read
  await choose(page);
  await send(page).click();
  await agree(page).uncheck();
  await page.evaluate('goOn()');
  await expect(page.locator('.book__alert')).toContainText('Your request is not sent, because your ID or your agreement changed.');
  expect(form.calls).toEqual([]);

  await agree(page).check();
  await choose(page);
  await send(page).click();
  await page.evaluate('goOn()');
  await done(page);
  expect(form.sent).toHaveLength(1);
});

test('an ID or agreement taken back before the request has left does not go with it', async ({ page }) => {
  const form = await openForm(page);
  await page.route('**/api/id', (route) => (route.request().method() === 'DELETE' ? route.abort() : route.fallback())); // every DELETE is lost
  let leave = () => {};
  await page.route('**/book/**', async (route) => {
    if (route.request().method() === 'POST') await new Promise<void>((r) => { leave = r; });
    await route.fallback();
  });
  await fillRest(page, 338);
  const takenBack = [
    () => agree(page).uncheck(),
    () => page.getByRole('button', { name: 'Remove' }).click(),
    () => choose(page, { name: 'id.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 another ID') }),
  ];
  for (const [i, takeBack] of takenBack.entries()) {
    await agree(page).check();
    await choose(page);
    await expect(line(page)).toHaveText('Uploaded');
    await send(page).click();
    await expect.poll(() => form.sent.length).toBe(i + 1);
    await takeBack();
    leave();
    await expect(page.locator('.book__alert')).toContainText('Your request is not sent, because your ID or your agreement changed.');
  }
  await page.waitForTimeout(1000);
  const saved = async () => (await db().from('stays').select('id').eq('email', GUEST).eq('check_in', isoIn(338))).data;
  expect(await saved()).toEqual([]);

  // the other file goes when Send is pressed again
  await expect(line(page)).toHaveText('Uploaded');
  await send(page).click();
  await expect.poll(() => form.sent.length).toBe(4);
  leave();
  await done(page);
  expect(await saved()).toHaveLength(1);
});

test('the confirmation shows the stay that was sent, whatever the guest changes meanwhile', async ({ page }) => {
  const form = await openForm(page);
  for (const [night, change] of [[342, true], [344, false]] as const) {
    await page.goto(`/book/${PLACE}`);
    let go = () => {};
    form.put.then = () => new Promise((r) => { go = () => r('send'); });
    await agree(page).check();
    await choose(page);
    await fillRest(page, night);
    await expect.poll(() => form.calls.at(-1)).toBe('PUT');
    await send(page).click();
    await expect(page.locator('.book__bar')).toContainText('Sending…');
    await page.getByRole('button', { name: 'Clear dates' }).click();
    await page.getByRole('button', { name: 'One guest fewer' }).click();
    if (change) await fillRest(page, night + 8);
    go();
    await done(page);
    const { data } = await db().from('stays').select('check_in, check_out, guests').eq('email', GUEST).order('created_at', { ascending: false }).limit(1).single();
    expect(data).toEqual({ check_in: isoIn(night), check_out: isoIn(night + 1), guests: 2 });
    await expect(page.locator('.book__sent')).toContainText(`${formatDate(isoIn(night))} to ${formatDate(isoIn(night + 1))}`);
    await expect(page.locator('.book__sent')).toContainText('for 2 guests');
  }
});
