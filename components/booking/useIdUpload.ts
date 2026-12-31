'use client';

// Uploads the guest's ID while they fill in the rest of the request form (app/api/id/route.ts, docs/adr/0004).
import { useRef, useState } from 'react';
import type { UploadProblem } from '@/app/api/id/route';
import { call } from '@/components/booking/call';

/** `idle`: nothing has left the browser, or what did was taken back. `checking`: the person check takes long */
export type UploadState = 'idle' | 'uploading' | 'checking' | 'done' | 'failed';
/** `changed`: the guest took the file or their agreement back while it was on its way */
type Outcome = { key: string } | { problem: UploadProblem } | 'changed';
type Upload = { file: File; stop: AbortController; checked?: true; key?: string; failed?: boolean; outcome: Promise<Outcome> };

/** the person check usually takes a second or two */
const CHECK_IS_SLOW_MS = 10_000;
/** how long Send waits for the person check. The upload goes on waiting, so pressing Send again can still work. */
const SEND_WAITS_FOR_CHECK_MS = 30_000;
const DELETE_AGAIN_MS = 5_000;

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** deletes what is stored under a key. Without a connection it tries again while the page is open; after that,
 *  housekeeping does it. */
const remove = async (key: string) => {
  while (!(await fetch('/api/id', { method: 'DELETE', headers: { 'x-id-key': key }, keepalive: true }).catch(() => null))?.ok) {
    await pause(DELETE_AGAIN_MS);
  }
};

/** `takeToken` waits for a person check that has not been used yet */
export function useIdUpload(slug: string, takeToken: (signal: AbortSignal) => Promise<string>) {
  const current = useRef<Upload | null>(null);
  const [state, setState] = useState<UploadState>('idle');
  /** what is wrong with the file or the connection, when trying again would not help by itself */
  const [problem, setProblem] = useState('');

  const upload = async (u: Upload): Promise<Outcome> => {
    const { signal } = u.stop;
    try {
      const slow = setTimeout(() => { if (current.current === u) setState('checking'); }, CHECK_IS_SLOW_MS);
      const token = await takeToken(signal);
      clearTimeout(slow);
      if (current.current !== u) return 'changed';
      u.checked = true;
      setState('uploading');
      u.key = (await call<{ key: string }>('POST', '/api/id', JSON.stringify({ slug, token }), { signal })).key;
      await call('PUT', '/api/id', u.file, { signal, headers: { 'x-id-key': u.key } });
      if (current.current !== u) return 'changed';
      setState('done');
      return { key: u.key };
    } catch (e) {
      if (current.current !== u) return 'changed';
      u.failed = true;
      setState('failed');
      const said = (e ?? {}) as Partial<UploadProblem>; // a server that broke says nothing, and that is a lost connection too
      if (said.field === 'id') setProblem(said.text!);
      return { problem: said.field ? (said as UploadProblem) : { field: 'id', text: 'Your ID did not upload. Check your connection and press Send request again.' } };
    }
  };

  /** stops the upload and deletes what is stored of it */
  const drop = () => {
    const u = current.current;
    current.current = null;
    setState('idle');
    setProblem('');
    if (!u) return;
    u.stop.abort();
    if (u.key) remove(u.key);
  };

  /** the upload of this file: the one that runs or has finished, or a new one if there is none or it failed */
  const begin = (file: File): Promise<Outcome> => {
    const now = current.current;
    if (now?.file === file && !now.failed) return now.outcome;
    drop();
    const u = { file, stop: new AbortController() } as Upload;
    current.current = u;
    setState('uploading');
    return (u.outcome = upload(u));
  };

  /** the guest still gives us this file */
  const holds = (file: File) => current.current?.file === file;

  /** `begin` for Send, which does not wait for ever for a person check that does not come */
  const ready = (file: File): Promise<Outcome> => {
    const outcome = begin(file);
    const u = current.current;
    return Promise.race([outcome, new Promise<Outcome>((resolve) => setTimeout(() => {
      if (current.current === u && !u?.checked) resolve({ problem: { field: 'check', text: 'The person check is not done yet. Try again.' } });
    }, SEND_WAITS_FOR_CHECK_MS))]);
  };

  /** the server says the file of this key is gone; false when the guest took it back themselves */
  const lost = (key: string) => {
    if (current.current?.key !== key) return false;
    current.current.failed = true;
    setState('failed');
    return true;
  };

  /** the file of this key belongs to a request now; one the guest chose after it does not, and is deleted */
  const attached = (key: string) => {
    if (current.current?.key === key) current.current = null; else drop();
  };

  return { state, problem, begin, drop, holds, ready, lost, attached };
}
