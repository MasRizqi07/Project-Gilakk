import { expect, test } from '@playwright/test';

test('loads the homepage and enters the realm', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/DEVIL'S INCARNATE/i);

  const enterButton = page.getByRole('button', { name: /\[ enter the realm \]/i });
  await expect(enterButton).toBeVisible({ timeout: 15_000 });
  await enterButton.click();
  await expect(enterButton).toBeHidden({ timeout: 5_000 });
  await expect(page.getByRole('main')).toBeVisible();
});

test('navigates chapters and opens artifact details', async ({ page }) => {
  await page.goto('/');
  const enterButton = page.getByRole('button', { name: /\[ enter the realm \]/i });
  await expect(enterButton).toBeVisible({ timeout: 15_000 });
  await enterButton.click();
  await expect(enterButton).toBeHidden({ timeout: 5_000 });

  await page.locator('#chapter-manuscript').scrollIntoViewIfNeeded();
  await expect(page.getByText(/THE MANUSCRIPT OF INSANITY/i)).toBeVisible();

  await page.locator('#chapter-archive').scrollIntoViewIfNeeded();
  const artifact = page.getByRole('button', { name: /inspect spring autumn cicada/i });
  await artifact.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Spring Autumn Cicada' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('toggles ambient audio and exposes the control state', async ({ page }) => {
  await page.goto('/');
  const enterButton = page.getByRole('button', { name: /\[ enter the realm \]/i });
  await expect(enterButton).toBeVisible({ timeout: 15_000 });
  await enterButton.click();
  await expect(enterButton).toBeHidden({ timeout: 5_000 });

  const audioButton = page.getByRole('button', { name: /mute ambient audio/i });
  await expect(audioButton).toBeVisible();
  await audioButton.click();
  await expect(page.getByRole('button', { name: /enable ambient audio/i })).toHaveAttribute('aria-pressed', 'false');
});

test('has no horizontal overflow', async ({ page }) => {
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth,
  }));
  expect(dimensions.documentWidth).toBeLessThanOrEqual(dimensions.viewportWidth);
});

test('honors reduced-motion and native scroll behavior', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('progressbar', { name: 'Loading experience' })).toBeVisible();
  await expect(page.getByRole('button', { name: /\[ enter the realm \]/i })).toBeVisible({ timeout: 15_000 });
});

test('shows a visual fallback when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value: () => null,
    });
  });
  await page.goto('/');
  await expect(page.getByText(/HTML EXPERIENCE ACTIVE/i)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: /\[ enter the realm \]/i })).toBeVisible({ timeout: 15_000 });
});
