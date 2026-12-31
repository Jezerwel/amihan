'use client';

// The Direct channel's request form (GLOSSARY: Booking request). The calendar only offers nights that are free; the
// server checks everything again (app/(site)/book/[slug]/send/route.ts).
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { IconFileText, IconMinus, IconPlus, IconUpload, IconX } from '@tabler/icons-react';
import { CalendarKey, StayCalendar } from '@/components/booking/StayCalendar';
import { formatDate, formatShort, type IsoDate } from '@/lib/booking/dates';
import { HOLD_HOURS, ID_KEEP_DAYS_AFTER_STAY, ID_KEEP_HOURS_UNSENT, bookingWindow, lastCheckOutAfter, nightsOf, type Stay } from '@/lib/booking/rules';
import { call } from '@/components/booking/call';
import { useIdUpload, type UploadState } from '@/components/booking/useIdUpload';
import { useMatch } from '@/lib/use-match';
import { peso, srcSet, type Property } from '@/lib/site';
import type { Field, RequestResult } from '@/app/(site)/book/[slug]/send/route';

/** `name` says where the place is too: two pairs of places share a name */
type PlaceForRequest = Pick<Property, 'slug' | 'name' | 'guests' | 'pricePerNight' | 'photo'>;

const ARRIVALS = ['14:00 to 16:00', '16:00 to 18:00', '18:00 to 20:00', '20:00 to 22:00', 'After 22:00', 'Not sure yet'];
const MAX_SIDE = 2000;
/** the phone number is the only field with a pattern */
const PHONE_HINT = 'Please enter a phone number, for example +63 917 123 4567.';
const UNREADABLE = 'We cannot read this photo. Please send a JPG, PNG or PDF.';

const uploadText: Record<UploadState, string> = {
  idle: 'Not uploaded yet. Tick the box above to upload it.',
  uploading: 'Uploading…',
  checking: 'Not uploaded yet. It waits for the check that you are a person.',
  done: 'Uploaded',
  failed: 'Not uploaded yet. It uploads when you press Send request.',
};

/** a phone photo can be 5 to 12 MB; a 2000-pixel JPEG of an ID is still sharp and stays far under the 4 MB limit */
async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
  if (!blob) throw new Error('encode');
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export function RequestForm({ place, taken, today, turnstileSiteKey, asked, askedGuests }: {
  place: PlaceForRequest; taken: Stay[]; today: IsoDate; turnstileSiteKey: string;
  /** the nights and guests of a search on the home page, already checked */
  asked?: Stay; askedGuests?: number;
}) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState<IsoDate | undefined>(asked?.checkIn);
  const [checkOut, setCheckOut] = useState<IsoDate | undefined>(asked?.checkOut);
  const [guests, setGuests] = useState(askedGuests ?? Math.min(2, place.guests));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const consent = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const tokenRef = useRef('');
  const keepToken = (t: string) => { tokenRef.current = t; };
  const turnstile = useRef<TurnstileInstance>(null);
  const tokenUsed = useRef(false);
  /** Cloudflare accepts a token once, so each one is handed out once. The check usually finishes while the guest types;
   *  if not, wait for it, however long a guest needs who is asked to do something. */
  const takeToken = async (signal: AbortSignal) => {
    if (tokenUsed.current) { tokenUsed.current = false; turnstile.current?.reset(); }
    for (let i = 1; turnstileSiteKey && !tokenRef.current && !signal.aborted; i++) {
      await new Promise((r) => setTimeout(r, 200));
      // offline, the check's own script fails and is never asked for again: every 10 seconds, ask again
      const script = i % 50 === 0 && !window.turnstile && document.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com/turnstile"]');
      if (script) script.replaceWith(Object.assign(document.createElement('script'), { id: script.id, src: script.src, async: true }));
    }
    if (signal.aborted) return '';
    tokenUsed.current = true;
    const token = tokenRef.current;
    tokenRef.current = '';
    return token;
  };
  const idUpload = useIdUpload(place.slug, takeToken);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState('');
  const alert = useRef<HTMLParagraphElement>(null);
  // the message is at the top of a long form: a guest who pressed the button at its end is taken to it, unless a field needs them
  useEffect(() => { if (message && !Object.values(errors).some(Boolean)) alert.current?.focus(); }, [message]);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState<(Extract<RequestResult, { ok: true }> & { stay: Stay; guests: number }) | null>(null);
  // the server draws two months and a phone hides the second with CSS, so switching to one month here moves nothing
  const oneMonth = useMatch('(max-width: 759px)');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const choosingOut = !!checkIn && !checkOut;
  const stay = checkIn && checkOut ? { checkIn, checkOut } : null;
  const nights = stay ? nightsOf(stay) : 0;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  /** stops the request that Send started, until it has left the browser */
  const leaving = useRef<AbortController | null>(null);
  /** nothing of the ID leaves the browser before the guest agrees, and it is taken back when they no longer do */
  const uploadIfAgreed = (f: File | null) => {
    leaving.current?.abort();
    if (f && consent.current?.checked) idUpload.begin(f); else idUpload.drop();
  };

  const takeFile = (f: File | null) => {
    setFile(f);
    setPreview(f && f.type !== 'application/pdf' ? URL.createObjectURL(f) : null);
    uploadIfAgreed(f);
  };

  /** the file the guest chose last: a large photo that is still being read must not replace it */
  const chosen = useRef<File | undefined>(undefined);
  const beingRead = useRef<Promise<File | null>>(Promise.resolve(null));
  const chooseFile = async (f: File | undefined) => {
    if (!f) return;
    chosen.current = f;
    setErrors((e) => ({ ...e, id: undefined }));
    takeFile(null); // the file before this one is gone, also when this one cannot be used
    setReading(false);
    if (f.type === 'application/pdf') {
      if (f.size > 4 * 1024 * 1024) setErrors((e) => ({ ...e, id: 'Please use a PDF of up to 4 MB, or a photo.' }));
      else takeFile(f);
      return;
    }
    setReading(true);
    beingRead.current = shrinkPhoto(f).catch(() => null);
    const small = await beingRead.current;
    if (chosen.current !== f) return;
    setReading(false);
    setErrors((e) => ({ ...e, id: small ? undefined : UNREADABLE }));
    if (small) takeFile(small);
  };

  const focusFirstError = (fields: Partial<Record<Field, string>>) => {
    const first = (['dates', 'guests', 'name', 'email', 'phone', 'consent', 'id', 'check'] as Field[]).find((k) => fields[k]);
    if (first) document.getElementById(`f-${first}`)?.focus({ preventScroll: false });
  };

  /** waits for the ID to be read and uploaded, then sends the request with it; null when the guest took the ID back meanwhile */
  const send = async (data: FormData): Promise<RequestResult | null> => {
    const refused = (field: Field, text: string): RequestResult =>
      ({ ok: false, message: 'Your request is not sent yet. Please check the details marked below.', fields: { [field]: text } });
    const picked = chosen.current;
    const id = file ?? await beingRead.current;
    if (!id && chosen.current === picked) return refused('id', UNREADABLE);
    for (let again = true; ; again = false) {
      if (!id || !idUpload.holds(id)) return null;
      const up = await idUpload.ready(id);
      if (up === 'changed') return null;
      if ('problem' in up) return refused(up.problem.field, up.problem.text);
      data.set('id', up.key);
      const stop = leaving.current = new AbortController();
      const onLeft = () => { leaving.current = null; };
      const res = await call<RequestResult>('POST', `/book/${place.slug}/send`, data, { signal: stop.signal, onLeft }).finally(onLeft)
        .catch((e) => { if (stop.signal.aborted) return null; throw e; });
      if (!res) return null;
      if (res.ok) { idUpload.attached(up.key); return res; }
      if (!res.idGone) return res;
      // an hour has passed and the ID was deleted: the file is still here, so upload it once more
      if (!idUpload.lost(up.key)) return null;
      if (!again) return res;
    }
  };

  /** `pending`, but true at once: two presses in one moment must not send two requests */
  const sending = useRef(false);
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    const local: Partial<Record<Field, string>> = {};
    if (!stay) local.dates = 'Please choose a check-in and a check-out date.';
    if (!file && !reading) local.id = 'Please add a photo or PDF of a government ID.';
    if (!form.checkValidity()) {
      for (const el of Array.from(form.elements) as HTMLInputElement[]) {
        if (el.name && !el.validity.valid) local[el.name as Field] ??= el.validity.patternMismatch ? PHONE_HINT : el.validationMessage;
      }
    }
    if (Object.keys(local).length) {
      setErrors(local); setMessage('Your request is not sent yet. Please check the details marked below.'); focusFirstError(local); return;
    }
    const data = new FormData(form);
    data.set('checkIn', stay!.checkIn);
    data.set('checkOut', stay!.checkOut);
    data.set('guests', String(guests));
    sending.current = true;
    setPending(true); setMessage(''); setErrors({});
    try {
      const res = await send(data);
      if (!res) { setMessage('Your request is not sent, because your ID or your agreement changed. Please check both and send it again.'); return; }
      if (res.ok) { setSent({ ...res, stay: stay!, guests }); window.scrollTo({ top: 0 }); return; }
      setErrors(res.fields); setMessage(res.message); focusFirstError(res.fields);
      // the calendar was out of date: drop the refused dates and read the free nights again
      if (res.fields.dates) { setCheckIn(undefined); setCheckOut(undefined); router.refresh(); }
    } catch {
      setMessage('We could not confirm your request. Check your email for a message from us, and try again if there is none.');
    } finally {
      sending.current = false;
      setPending(false);
    }
  };

  if (sent) {
    return (
      <div className="wrap book book--sent">
        <div className="book__sent" role="status">
          <h1>We have your request</h1>
          <p>
            We are holding {formatDate(sent.stay.checkIn)} to {formatDate(sent.stay.checkOut)} at {place.name} for{' '}
            {sent.guests} {sent.guests === 1 ? 'guest' : 'guests'}. The hold lasts {HOLD_HOURS} hours, and we will reply to{' '}
            <strong>{sent.email}</strong> before it ends. Your reference is <strong>{sent.ref}</strong>.
          </p>
          <ol className="book__next">
            <li>We check your request and your ID.</li>
            <li>If we accept, we email you the payment details. You pay nothing before that.</li>
            <li>Once your payment arrives, we send the check-in details.</li>
          </ol>
          <a className="btn" href="/#places">See all places</a>
        </div>
      </div>
    );
  }

  const err = (k: Field) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `e-${k}` } : {});
  // every error has its line reserved, so a message never pushes the form down
  const errorText = (k: Field) => <p className="book__error" id={`e-${k}`}>{errors[k]}</p>;
  const idError = errors.id || idUpload.problem;
  const total = stay ? peso(nights * place.pricePerNight) : null;
  // both labels sit in one grid cell, so the button keeps its width when the words change
  const submitLabel = <span className="btn__labels"><span hidden={pending}>Send request</span><span hidden={!pending}>Sending…</span></span>;

  return (
    <div className="wrap book">
      <h1>Request to book <span className="book__name">{place.name}</span></h1>

      <div className="book__grid">
        <form id="request-form" className="book__form" onSubmit={onSubmit} noValidate aria-busy={pending}>
          <p className="book__alert" role="alert" ref={alert} tabIndex={-1}>{message}</p>

          <section className="book__section" aria-labelledby="h-dates">
            <h2 id="h-dates">Dates</h2>
            <div className="book__hint" aria-live="polite">
              {!checkIn && <p>Choose your check-in date.</p>}
              {choosingOut && <p>Now choose your check-out date, up to {formatShort(lastCheckOutAfter(checkIn, taken, bookingWindow(today).lastCheckOut))}.</p>}
              {stay && (
                <p>
                  <strong>{nights} {nights === 1 ? 'night' : 'nights'}</strong>, {formatShort(stay.checkIn)} to {formatShort(stay.checkOut)}
                </p>
              )}
              {checkIn && (
                <button type="button" className="book__text-button" onClick={() => { setCheckIn(undefined); setCheckOut(undefined); }}>
                  Clear dates
                </button>
              )}
            </div>
            <div id="f-dates" tabIndex={-1} className="book__calendar cal" data-calendar-ready={ready} {...(errors.dates ? { 'aria-describedby': 'e-dates' } : {})}>
              <CalendarKey />
              <StayCalendar today={today} taken={taken} checkIn={checkIn} checkOut={checkOut} months={oneMonth ? 1 : 2}
                onChange={(from, to) => { setCheckIn(from); setCheckOut(to); setErrors((e) => ({ ...e, dates: undefined })); }} />
            </div>
            {errorText('dates')}
          </section>

          <section className="book__section" aria-labelledby="h-guests">
            <h2 id="h-guests">Guests</h2>
            <div className="book__stepper" id="f-guests" tabIndex={-1}>
              <button type="button" aria-label="One guest fewer" aria-disabled={guests <= 1} onClick={() => setGuests((g) => Math.max(1, g - 1))}>
                <IconMinus size={20} stroke={1.75} aria-hidden />
              </button>
              <output aria-live="polite">{guests} {guests === 1 ? 'guest' : 'guests'}</output>
              <button type="button" aria-label="One guest more" aria-disabled={guests >= place.guests} onClick={() => setGuests((g) => Math.min(place.guests, g + 1))}>
                <IconPlus size={20} stroke={1.75} aria-hidden />
              </button>
            </div>
            {errorText('guests')}
          </section>

          <section className="book__section" aria-labelledby="h-you">
            <h2 id="h-you">Your details</h2>
            <div className="book__fields">
              <div className="book__field book__field--wide">
                <label htmlFor="f-name">Full name, as on your ID</label>
                <input id="f-name" name="name" required minLength={2} maxLength={120} autoComplete="name" {...err('name')} />
                {errorText('name')}
              </div>
              <div className="book__field">
                <label htmlFor="f-email">Email</label>
                <input id="f-email" name="email" type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false} {...err('email')} />
                {errorText('email')}
              </div>
              <div className="book__field">
                <label htmlFor="f-phone">Mobile number</label>
                <input id="f-phone" name="phone" type="tel" required inputMode="tel" autoComplete="tel" placeholder="+63 917 123 4567"
                  pattern="\+?[0-9 \(\)\-]{7,20}" {...err('phone')} />
                {errorText('phone')}
              </div>
              <div className="book__field">
                <label htmlFor="f-arrival">Arrival time <span>(optional)</span></label>
                <select id="f-arrival" name="arrival" defaultValue="">
                  <option value="">Choose a time</option>
                  {ARRIVALS.map((a) => <option key={a}>{a}</option>)}
                </select>
                <p className="book__error" aria-hidden="true" />
              </div>
              <div className="book__field book__field--wide">
                <label htmlFor="f-note">Note <span>(optional)</span></label>
                <textarea id="f-note" name="note" rows={3} maxLength={1000} enterKeyHint="done" {...err('note')} />
                {errorText('note')}
              </div>
            </div>
          </section>

          <section className="book__section" aria-labelledby="h-id">
            <h2 id="h-id">Your ID</h2>
            <p className="book__help">Passport, driver&rsquo;s licence, UMID or national ID of the person booking.</p>
            <label className="book__check">
              <input id="f-consent" type="checkbox" name="consent" required ref={consent} {...err('consent')}
                onChange={() => { setErrors((e) => ({ ...e, consent: undefined, id: file ? undefined : e.id })); uploadIfAgreed(file); }} />
              <span>
                I agree that Amihan stores my ID as soon as I add it, to decide on this request and to check me in. Amihan
                deletes it {ID_KEEP_DAYS_AFTER_STAY} days after my stay, within a day if the request does not go ahead, or
                within {ID_KEEP_HOURS_UNSENT} hours if I do not send the request.{' '}
                <a href="/privacy" target="_blank">Privacy notice</a>
              </span>
            </label>
            {errorText('consent')}
            {file ? (
              <div className="book__file">
                {preview ? <img src={preview} alt="Your ID, as you chose it" /> : <IconFileText size={32} stroke={1.5} aria-hidden />}
                <span className="book__file-name">{file.name}</span>
                <button type="button" className="book__text-button" onClick={() => {
                  takeFile(null); setErrors((e) => ({ ...e, id: undefined }));
                  fileInput.current?.focus({ preventScroll: true }); // the button goes away: the keyboard stays at the ID
                }}>
                  <IconX size={16} stroke={2} aria-hidden /> Remove
                </button>
              </div>
            ) : (
              <label className="book__drop" htmlFor="f-id" data-reading={reading ? '' : undefined}>
                <IconUpload size={24} stroke={1.5} aria-hidden />
                <span>{reading ? 'Reading the photo…' : 'Take a photo or choose a file'}</span>
              </label>
            )}
            <input id="f-id" ref={fileInput} aria-label={file ? 'Choose another photo or file' : undefined} className="book__file-input" type="file" accept="image/*,application/pdf"
              onChange={(e) => { chooseFile(e.target.files?.[0]); e.target.value = ''; }} {...(idError ? { 'aria-invalid': true, 'aria-describedby': 'e-id' } : {})} />
            {/* two lines are reserved, and only one of the two texts is there at a time */}
            <div className="book__id-line" role="status">
              <p>{file && !idError && uploadText[idUpload.state]}</p>
              <p className="book__error" id="e-id">{idError}</p>
            </div>
          </section>

          <section className="book__section book__section--last" aria-label="Terms">
            <p className="book__help">
              Please also read our <a href="/cancellation" target="_blank">cancellation terms</a> and{' '}
              <a href="/house-rules" target="_blank">house rules</a>. Both are still drafts.
            </p>
            {turnstileSiteKey && (
              <div id="f-check" tabIndex={-1}>
                <Turnstile ref={turnstile} siteKey={turnstileSiteKey} onSuccess={keepToken} onExpire={() => keepToken('')}
                  options={{ size: 'flexible', appearance: 'interaction-only', theme: 'light' }} />
              </div>
            )}
            {errorText('check')}
          </section>
        </form>

        <aside className="book__aside" aria-label="Your stay">
          <div className="book__card">
            <img className="book__photo" src={`/assets/img/photo-${place.photo.id}-500.webp`} srcSet={srcSet(place.photo)}
              sizes="360px" width={place.photo.width} height={place.photo.height} alt="" />
            <p className="book__place">{place.name}</p>
            <dl className="book__sum">
              <div><dt>Check-in</dt><dd>{checkIn ? formatDate(checkIn) : 'Choose a date'}</dd></div>
              <div><dt>Check-out</dt><dd>{checkOut ? formatDate(checkOut) : '–'}</dd></div>
              <div><dt>Guests</dt><dd>{guests}</dd></div>
              <div><dt>{stay ? `${peso(place.pricePerNight)} × ${nights} ${nights === 1 ? 'night' : 'nights'}` : 'A night'}</dt>
                <dd>{stay ? total : peso(place.pricePerNight)}</dd></div>
            </dl>
            <p className="book__total"><span>Estimated total</span><span>{total ?? '–'}</span></p>
            <button type="submit" form="request-form" className="btn book__submit" disabled={pending} aria-busy={pending}>{submitLabel}</button>
            <p className="book__fine">You pay nothing now. We reply within {HOLD_HOURS} hours.</p>
          </div>
        </aside>
      </div>

      <div className="book__bar" aria-hidden={false}>
        <div className="book__bar-text">
          {stay ? (
            <><strong>{total}</strong><span>{nights} {nights === 1 ? 'night' : 'nights'}, {formatShort(stay.checkIn)} to {formatShort(stay.checkOut)}</span></>
          ) : (
            <><strong>{peso(place.pricePerNight)}</strong><span>a night</span></>
          )}
        </div>
        <button type="submit" form="request-form" className="btn book__submit" disabled={pending} aria-busy={pending}>{submitLabel}</button>
      </div>
    </div>
  );
}
