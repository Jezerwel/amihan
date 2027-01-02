// What a guest's phone downloads before the first screen is there.
import { expect, test } from '@playwright/test';

/** the same site built without Supabase (playwright.config.ts) */
const OFF = 'http://localhost:3101';

// a place's page hides its photo grid on a phone and its strip on a wide screen; both used to be downloaded
for (const width of [390, 1440]) {
  test(`a place downloads its first photograph once at ${width} px`, async ({ page }) => {
    const files: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/photo-boracaybeach')) files.push(r.url()); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${OFF}/places/coastal-coast`, { waitUntil: 'networkidle' });
    expect(files).toHaveLength(1);
    const shown = page.locator(width < 744 ? '.gallery__slide img' : '.photos > .photo > img').first();
    await expect(shown).toHaveJSProperty('complete', true);
    expect(await shown.evaluate((el: HTMLImageElement) => el.currentSrc)).toBe(files[0]);
  });
}

test('the first photograph of a place is as tall as the grid, beside the four small ones', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${OFF}/places/coastal-coast`);
  const height = (selector: string) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().height);
  expect(await height('.photos > .photo > img')).toBeCloseTo(await height('.photos'), 0);
});

test('"Show all photos" shows each photograph whole', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/places/coastal-coast');
  const dialog = page.locator('.photos__dialog');
  await expect(async () => {
    if (!await dialog.isVisible()) await page.getByRole('button', { name: /^Show all/ }).click();
    await expect(dialog).toBeVisible({ timeout: 500 });
  }).toPass();
  // once cut to strips 63 px tall, because all of them were squeezed onto one screen
  const cut = await dialog.locator('.photo').evaluateAll((list) => list.map((e) => (e.firstElementChild as HTMLElement).offsetHeight - (e as HTMLElement).offsetHeight));
  expect(cut.length).toBeGreaterThan(5);
  for (const px of cut) expect(px).toBeLessThanOrEqual(1);
});
