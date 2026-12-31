// The Dashboard while the next screen is on its way.
import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { clearMail, mailTo, signInLink } from './helpers';

const STAFF = 'loading-bar@amihan.test';

test('the screen Staff are on stays up, with a bar after 300 ms, until the next is ready', async ({ page }) => {
  execFileSync('node', ['scripts/add-staff.mjs', STAFF]);
  await clearMail();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(STAFF);
  await page.getByRole('button', { name: 'Email me a sign-in link' }).click();
  await page.goto(signInLink(await mailTo(STAFF, 'Sign in')));
  const title = (name: string) => page.getByRole('heading', { level: 1, name });
  const tab = (name: string) => page.getByRole('navigation', { name: 'Dashboard' }).last().getByRole('link', { name });
  const bar = page.locator('.dash-loading');
  await expect(title('Requests')).toBeVisible();

  let slow = 2000;
  await page.route(/\/dashboard\/(calendar|settings)/, async (r) => { await new Promise((done) => setTimeout(done, slow)); await r.continue(); });
  await page.waitForLoadState('networkidle');
  await tab('Settings').click();
  await expect(bar).toBeAttached();
  await expect(bar).toHaveCSS('animation', /0\.3s.*dash-show/);
  await expect(bar).toBeVisible();
  await expect(title('Requests')).toBeVisible();
  await expect(title('Settings')).toBeVisible({ timeout: 15_000 });
  await expect(bar).toHaveCount(0);

  // the calendar's own choice of place shows it too
  slow = 0;
  await tab('Calendar').click();
  await expect(title('Calendar')).toBeVisible({ timeout: 15_000 });
  slow = 2000;
  await page.getByLabel('Place', { exact: true }).selectOption('megaworld-davao');
  await expect(bar).toBeVisible();
  await expect(page).toHaveURL(/place=megaworld-davao/, { timeout: 15_000 });
  await expect(bar).toHaveCount(0);

  // with no connection the screen stays, and says why the next one did not come
  await page.context().setOffline(true);
  await tab('Requests').click();
  await expect(page.getByText('You are offline')).toBeVisible();
  await expect(title('Calendar')).toBeVisible();
  await page.context().setOffline(false);
  await tab('Requests').click();
  await expect(title('Requests')).toBeVisible({ timeout: 15_000 });
});
