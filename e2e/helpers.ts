import { expect, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { addDays, manilaToday } from '../lib/booking/dates';

export const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

const MAILPIT = 'http://127.0.0.1:54324/api/v1';

/** the newest email to an address whose subject contains `subject`, waiting up to 20 s */
export async function mailTo(to: string, subject: string): Promise<{ Subject: string; Text: string; HTML: string }> {
  for (let i = 0; i < 40; i++) {
    const res = await fetch(`${MAILPIT}/search?query=${encodeURIComponent(`to:"${to}" subject:"${subject}"`)}`);
    const list = (await res.json()) as { messages: { ID: string }[] };
    if (list.messages?.length) {
      const msg = await (await fetch(`${MAILPIT}/message/${list.messages[0].ID}`)).json();
      return msg;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`no email to ${to} about "${subject}"`);
}

export const clearMail = () => fetch(`${MAILPIT}/messages`, { method: 'DELETE' });

/** a date n days from today in Manila, as "YYYY-MM-DD" */
export const isoIn = (days: number) => addDays(manilaToday(new Date()), days);

/** the calendar's button for a date, paging forward until it shows */
export async function dayButton(page: Page, iso: string) {
  // a click before hydration lands on a calendar React has not wired yet: the calendar says when it is ready
  await expect(page.locator('[data-calendar-ready]').first()).toHaveAttribute('data-calendar-ready', 'true');
  return pageToDay(page, iso);
}

/** pages an open calendar forward to a date's button */
export async function pageToDay(page: Page, iso: string) {
  const button = page.locator(`.rdp-root [data-day="${iso}"] button`);
  for (let i = 0; i < 13 && !(await button.first().isVisible()); i++) {
    await page.getByRole('button', { name: /next month/i }).click();
  }
  await expect(button.first()).toBeVisible();
  return button.first();
}

/** a valid 1x1 PNG, the smallest "photo of an ID" the form accepts */
export const tinyPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

/** the sign-in link in a sign-in email */
export function signInLink(mail: { HTML: string }) {
  const href = /href="([^"]*\/auth\/confirm\?[^"]+)"/.exec(mail.HTML)?.[1];
  if (!href) throw new Error('no sign-in link in the email');
  return href.replaceAll('&amp;', '&');
}
