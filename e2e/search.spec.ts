// The home page's search: where, when and how many guests, and the way from a result to its request form.
import { expect, test, type Page } from '@playwright/test';
import { formatShort } from '../lib/booking/dates';
import { db, isoIn, pageToDay } from './helpers';

const TAKEN = 'coastal-coast';
const checkIn = isoIn(200);
const checkOut = isoIn(203);
const UID = 'e2e-search';
/** the same site built without Supabase (playwright.config.ts) */
const OFF = 'http://localhost:3101';

const clear = () => db().from('blocks').delete().eq('uid', UID);
const block = (destination: string, from: string, to: string) =>
  db().from('blocks').insert({ destination, source: 'staff', uid: UID, check_in: from, check_out: to, summary: 'e2e' });

test.beforeAll(async () => {
  await clear();
  expect((await block(TAKEN, isoIn(201), isoIn(202))).error).toBeNull();
});
test.afterAll(async () => { await clear(); });

const cards = (page: Page) => page.locator('.stays__grid > li');
const part = (page: Page, name: string) => page.getByRole('search').getByRole('button', { name: new RegExp(`^${name}`) });

/** opens a question of the bar; a click before the page runs does nothing, so try until it opens */
async function openPart(page: Page, name: string) {
  await expect(async () => {
    if (await part(page, name).getAttribute('aria-expanded') !== 'true') await part(page, name).click();
    await expect(part(page, name)).toHaveAttribute('aria-expanded', 'true', { timeout: 500 });
  }).toPass();
  // while the panel grows, Playwright scrolls the page to find a button that stands still, and a scroll closes the panel
  await page.locator('.bar__panel').evaluate((panel) => Promise.all(panel.getAnimations().map((a) => a.finished)));
}

test('a search by dates and guests shows the free places with their totals, and carries on to the request form', async ({ page }) => {
  await page.goto('/');
  await expect(cards(page)).toHaveCount(7);
  await openPart(page, 'When');
  await (await pageToDay(page, checkIn)).click();
  await expect(part(page, 'When')).toContainText('add check-out');
  await (await pageToDay(page, checkOut)).click();
  await openPart(page, 'Guests');
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'One guest more' }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  // three places take 3 guests besides the one with a taken night
  await expect(page.getByRole('status')).toHaveText(`3 places free: ${formatShort(checkIn)} to ${formatShort(checkOut)}, 3 guests`);
  await expect(cards(page)).toHaveCount(3);
  await expect(page.locator(`#${TAKEN}`)).toHaveCount(0);
  const antique = page.locator('#sol-del-mar');
  await expect(antique).toContainText('₱14,400 for 3 nights');

  const filled = async () => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Amihan Sol del Mar Resort, Antique');
    await expect(page.locator('.book__hint')).toContainText(`3 nights, ${formatShort(checkIn)} to ${formatShort(checkOut)}`);
    await expect(page.locator('#f-guests')).toContainText('3 guests');
  };
  await antique.getByRole('link', { name: /^Request to book/ }).click();
  await filled();

  // the search is still there on the way back, and goes through the place's own page too
  await page.goBack();
  await expect(cards(page)).toHaveCount(3);
  await antique.getByRole('link', { name: 'Resort in Antique' }).click();
  const request = page.locator('.panel').getByRole('link', { name: 'Request to book' });
  await expect(request).toHaveAttribute('href', `/book/sol-del-mar?in=${checkIn}&out=${checkOut}&guests=3`);
  await request.click();
  await filled();
  await page.getByRole('link', { name: 'Back to the place' }).click();
  await page.getByRole('link', { name: 'All places' }).click();
  await expect(cards(page)).toHaveCount(3);
  await page.getByRole('button', { name: 'Show all places' }).click();
  await expect(cards(page)).toHaveCount(7);
  await expect(page).toHaveURL('/');
});

test('the search works with the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await openPart(page, 'Where');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: /^Anywhere/ })).toBeFocused();
  // the arrows look through the places without leaving the list
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /^Boracay/ })).toBeChecked();
  await page.keyboard.press('Enter');
  await expect(part(page, 'When')).toBeFocused();
  await expect(part(page, 'When')).toHaveAttribute('aria-expanded', 'true');

  // a night this place does not have free says so, and cannot be chosen
  const night = await pageToDay(page, isoIn(201));
  await expect(night).toBeDisabled();
  await expect(night).toHaveAccessibleName(/, unavailable$/);
  await page.keyboard.press('Escape');
  await expect(part(page, 'When')).toBeFocused();
  await expect(page.locator('.bar__panel')).toHaveCount(0);

  await part(page, 'Guests').press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'One guest fewer' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'One guest more' })).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Search', exact: true }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Up to 4 guests in Boracay' })).toBeVisible();
  await page.getByRole('button', { name: 'Show all places' }).press('Enter');
  await expect(cards(page)).toHaveCount(7);
});

test('a check-in that the chosen place cannot have is dropped, so the calendar stays open to other dates', async ({ page }) => {
  await page.goto('/');
  await openPart(page, 'When');
  await (await pageToDay(page, isoIn(201))).click();
  await openPart(page, 'Where');
  await page.getByRole('radio', { name: /^Boracay/ }).click();
  await expect(part(page, 'When')).toContainText('Any dates');
  await (await pageToDay(page, isoIn(204))).click();
  await expect(await pageToDay(page, isoIn(206))).toBeEnabled();
});

test('the arrow keys can pass over a place that does not have the check-in', async ({ page }) => {
  await page.goto('/');
  await openPart(page, 'When');
  await (await pageToDay(page, isoIn(201))).click();
  await openPart(page, 'Where');
  await page.getByRole('radio', { name: /^Visayas/ }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(part(page, 'Where')).toContainText('Iloilo City');
  await expect(part(page, 'When')).toContainText('add check-out');
});

test('a link on a place carries the search before the page has run', async ({ browser }) => {
  const page = await browser.newPage();
  await page.route('**/_next/static/**/*.js*', (r) => r.abort());
  await page.goto(`/places/sol-del-mar?in=${checkIn}&out=${checkOut}&guests=3&other=1`);
  await expect(page.locator('.panel').getByRole('link', { name: 'Request to book' })).toHaveAttribute('href', `/book/sol-del-mar?in=${checkIn}&out=${checkOut}&guests=3`);
  await page.close();
});

test('a search in the address opens on its own results, on the live setup too', async ({ request }) => {
  for (const site of ['', OFF]) {
    const html = await (await request.get(`${site}/?guests=4`)).text();
    expect(html.match(/<li class="stay"/g), site).toHaveLength(2);
  }
});

test('a phone asks the same questions in a sheet', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto('/');
  const sheet = page.getByRole('dialog', { name: 'Find a place' });
  await expect(async () => {
    if (!await sheet.isVisible()) await page.getByRole('button', { name: /^Find a place/ }).tap();
    await expect(sheet).toBeVisible({ timeout: 500 });
  }).toPass();
  // closed and opened again at once: the late `close` event must not empty the new sheet
  await page.evaluate(() => {
    document.querySelector<HTMLDialogElement>('.sheet')!.close();
    document.querySelector<HTMLButtonElement>('.pill')!.click();
  });
  await page.waitForTimeout(200);
  await expect(sheet.getByRole('radio', { name: /^Visayas/ })).toBeVisible();
  await sheet.getByRole('radio', { name: /^Visayas/ }).tap();
  await (await pageToDay(page, checkIn)).tap();
  // a check-in alone is not a search yet
  await sheet.getByRole('button', { name: 'Search' }).tap();
  await expect(sheet).toBeVisible();
  await (await pageToDay(page, checkOut)).tap();
  await sheet.getByRole('button', { name: 'Search' }).tap();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('status')).toContainText('2 places free: Visayas');
  await expect(cards(page)).toHaveCount(2);
  await ctx.close();
});

test('the request page ignores a search it cannot use', async ({ page }) => {
  for (const query of [
    `in=${isoIn(200)}&out=${isoIn(203)}&guests=2`, // a taken night
    `in=${isoIn(-5)}&out=${isoIn(-2)}&guests=2`, `in=${checkOut}&out=${checkIn}&guests=2`, 'in=2026-02-30&out=x&guests=2',
    `in=${isoIn(200)}&in=${isoIn(205)}&out=${isoIn(207)}&guests=99`, 'in=&out=&guests=',
  ]) {
    expect((await page.goto(`/book/${TAKEN}?${query}`))!.status(), query).toBe(200);
    await expect(page.locator('.book__hint'), query).toHaveText('Choose your check-in date.');
    await expect(page.locator('#f-guests'), query).toContainText('2 guests');
  }
});

test('every card is one size, and no page scrolls sideways', async ({ page }) => {
  for (const width of [320, 390, 768, 960, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', `/places/${TAKEN}`, `/book/${TAKEN}`]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} at ${width}`).toBeLessThanOrEqual(width);
      const sizes = await cards(page).evaluateAll((list) => list.map((li) => {
        const [card, button] = [li, li.querySelector('.stay__book')!].map((e) => e.getBoundingClientRect());
        return [card.width, card.height, card.width - button.width].map(Math.round).join();
      }));
      expect(new Set(sizes).size, `${path} at ${width}: ${sizes}`).toBeLessThanOrEqual(1);
      for (const s of sizes) expect(s).toMatch(/,0$/);
    }
  }
});

test('without the Direct channel the search asks for no dates and every booking link goes to Airbnb', async ({ page }) => {
  await page.goto(OFF);
  await expect(part(page, 'When')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/date|request/i);
  await openPart(page, 'Where');
  await page.getByRole('radio', { name: /^Luzon/ }).click();
  await expect(part(page, 'Guests')).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'One guest more' }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('3 places: Luzon, 2 guests');
  for (const link of await page.locator('.stay__book').all()) {
    await expect(link).toHaveText('Book on Airbnb');
    await expect(link).toHaveAttribute('href', /^https:\/\/www\.airbnb\.com\//);
  }
  await page.locator('#smdc-pampanga').getByRole('link', { name: 'Condo in Pampanga' }).click();
  await page.getByRole('link', { name: 'All places' }).click();
  await expect(cards(page)).toHaveCount(3);
  expect((await page.goto(`${OFF}/book/${TAKEN}`))!.status()).toBe(404);
});
