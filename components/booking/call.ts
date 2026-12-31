// Calls the server where the form needs what `fetch` does not tell: how far an upload is, and whether a request has left.

/** nothing moved for this long: the connection died without saying so. A slow upload that moves has no limit. */
const QUIET_MS = 75_000;
/** the browser counts a byte as sent when the device takes it over, and a device can take megabytes at once. At the end
 *  those still have to leave, unseen, so they get the time that takes at 0.2 Mbps on top of QUIET_MS. */
const UNSEEN_BYTES_PER_MS = 25;

/** the JSON of the answer; rejects with the JSON of a refusal, or with null when there was no answer or it was broken */
export const call = <T>(method: string, url: string, body: XMLHttpRequestBodyInit, { signal, headers = {}, onLeft }: {
  signal: AbortSignal; headers?: Record<string, string>;
  /** all of it has left the browser: from here on, stopping it no longer means that it does not arrive */
  onLeft?: () => void;
}) => new Promise<T>((resolve, reject) => {
  const xhr = new XMLHttpRequest();
  let quiet: ReturnType<typeof setTimeout>;
  const stopAfter = (ms: number) => { clearTimeout(quiet); quiet = setTimeout(() => xhr.abort(), ms); };
  xhr.upload.onprogress = () => stopAfter(QUIET_MS);
  xhr.upload.onload = (e) => { stopAfter(QUIET_MS + e.loaded / UNSEEN_BYTES_PER_MS); onLeft?.(); };
  xhr.onloadend = () => { clearTimeout(quiet); if (xhr.status === 200 && xhr.response) resolve(xhr.response); else reject(xhr.response); };
  signal.addEventListener('abort', () => xhr.abort());
  xhr.open(method, url);
  xhr.responseType = 'json';
  for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value);
  stopAfter(QUIET_MS);
  xhr.send(body);
});
