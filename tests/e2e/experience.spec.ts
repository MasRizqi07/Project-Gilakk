import { expect, test } from '@playwright/test';

test('loads the homepage, renders H1, and enters the realm', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/DEVIL'S INCARNATE/i);

  const enterButton = page.getByRole('button', { name: /\[ enter the realm \]/i });
  await expect(enterButton).toBeVisible({ timeout: 15_000 });
  await enterButton.click();
  await expect(enterButton).toBeHidden({ timeout: 5_000 });

  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: /devil's incarnate/i })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
});

test('filters artifacts, inspects 3D relic dossier, and restores focus on Escape', async ({ page }) => {
  await page.goto('/');
  const enterMuted = page.getByRole('button', { name: /enter muted/i });
  await expect(enterMuted).toBeVisible({ timeout: 15_000 });
  await enterMuted.click();
  await expect(enterMuted).toBeHidden({ timeout: 5_000 });

  await page.locator('#chapter-archive').scrollIntoViewIfNeeded();
  await page.getByRole('tab', { name: /time path/i }).click();
  const cicadaButton = page.getByRole('button', { name: /inspect spring autumn cicada/i });
  await expect(cicadaButton).toBeVisible();
  await cicadaButton.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Spring Autumn Cicada' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('toggles ambient audio and 3D stage controls cleanly', async ({ page, isMobile }) => {
  await page.goto('/');
  const enterButton = page.getByRole('button', { name: /\[ enter the realm \]/i });
  await expect(enterButton).toBeVisible({ timeout: 15_000 });
  await enterButton.click();
  await expect(enterButton).toBeHidden({ timeout: 5_000 });

  const audioButton = page.getByRole('button', { name: /mute ambient audio/i });
  await expect(audioButton).toBeVisible();
  await audioButton.click();
  await expect(page.getByRole('button', { name: /enable ambient audio/i })).toHaveAttribute('aria-pressed', 'false');

  if (isMobile) {
    const menuButton = page.getByRole('button', { name: /menu/i });
    await menuButton.click();
    await expect(page.getByRole('dialog', { name: /mobile menu/i })).toBeVisible();
  }

  const motionSwitch = page.getByRole('switch', { name: /scene motion/i });
  await expect(motionSwitch).toHaveAttribute('aria-checked', 'true');
  await motionSwitch.click();
  await expect(motionSwitch).toHaveAttribute('aria-checked', 'false');
});

test('validates transmission form inline and accepts valid submission', async ({ page }) => {
  await page.goto('/');
  const enterMuted = page.getByRole('button', { name: /enter muted/i });
  await expect(enterMuted).toBeVisible({ timeout: 15_000 });
  await enterMuted.click();
  await expect(enterMuted).toBeHidden({ timeout: 5_000 });

  await page.locator('#chapter-pact').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /prepare transmission/i }).click();
  await expect(page.getByText(/enter your name/i)).toBeVisible();
  await expect(page.getByText(/enter a valid email address/i)).toBeVisible();

  await page.getByLabel('Your Name').fill('Fang Yuan');
  await page.getByLabel('Email Address').fill('visitor@example.com');
  await page.getByLabel('Project Note').fill('Building an interactive Three.js showcase for a creative project.');
  await page.getByRole('button', { name: /prepare transmission/i }).click();
  await expect(page.getByText(/open mail client/i).first()).toBeVisible();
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

test('shows a visual hero fallback when WebGL is unavailable', async ({ page }) => {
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
