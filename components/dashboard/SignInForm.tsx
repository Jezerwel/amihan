'use client';

import { useState } from 'react';
import { sendSignInLink } from '@/app/(site)/sign-in/actions';

export function SignInForm() {
  const [state, setState] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  return (
    <form
      className="signin__form book"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setState(await sendSignInLink(String(new FormData(e.currentTarget).get('email') ?? ''))
          .catch(() => ({ ok: false, message: 'We could not reach our server. Check your connection and try again.' })));
        setPending(false);
      }}
    >
      <div className="book__field">
        <label htmlFor="s-email">Email</label>
        <input id="s-email" name="email" type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false}
          enterKeyHint="send" aria-describedby={state ? 's-msg' : undefined} />
      </div>
      {/* both labels in one cell, so the button keeps its width; the message line is reserved, so nothing moves */}
      <button type="submit" className="btn" disabled={pending}>
        <span className="btn__labels"><span hidden={pending}>Email me a sign-in link</span><span hidden={!pending}>Sending…</span></span>
      </button>
      <p id="s-msg" role={state && !state.ok ? 'alert' : 'status'} className={state && !state.ok ? 'book__error' : 'signin__ok'}>{state?.message}</p>
    </form>
  );
}
