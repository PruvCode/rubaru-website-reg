import fs from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { observeCLS, readCLS } from './metrics';

for (const width of [1440, 390])
  for (const route of [
    '/events/archive/',
    '/events/jamming-session/',
    '/events/imperium/',
    '/media/',
    '/media/?event=jamming-session',
  ])
    test('archive/media ' + width + ' ' + route, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await observeCLS(page);
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('h1')).toBeVisible();
      expect(
        (await new AxeBuilder({ page }).analyze()).violations.filter((v) =>
          ['serious', 'critical'].includes(v.impact || ''),
        ),
      ).toEqual([]);
      await page.waitForTimeout(600);
      const cls = await readCLS(page);
      expect(cls.score, JSON.stringify(cls.shifts)).toBeLessThanOrEqual(0.02);
      await fs.mkdir('docs/verification/followup/cls', { recursive: true });
      await fs.writeFile(
        'docs/verification/followup/cls/media-' + width + '-' + encodeURIComponent(route) + '.json',
        JSON.stringify(cls, null, 2),
      );
      expect(errors).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(1);
    });
for (const width of [1440, 390])
  test('native media dialog keyboard deep links and restored focus ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/media/?event=jamming-session');
    await expect(page.locator('[data-filter="jamming-session"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    const first = page.locator('[data-media-id="test-image-1"]');
    await first.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Media', exact: true })).toBeVisible();
    await expect(page.locator('#site-menu')).not.toBeVisible();
    await expect(page).toHaveURL(/#m-test-image-1/);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-count]')).toHaveText('2 / 2');
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact || ''),
      ),
    ).toEqual([]);
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('.media-dialog'))).toBe(
        true,
      );
    }
    await page.keyboard.press('Escape');
    await expect(first).toBeFocused();
    await page.goto('/media/?event=jamming-session#m-test-image-2');
    await expect(page.getByRole('dialog', { name: 'Media', exact: true })).toBeVisible();
    await expect(page.locator('[data-count]')).toHaveText('2 / 2');
    await page.keyboard.press('Escape');
    await page.locator('[data-filter=""]').click();
    await expect(page).toHaveURL(/\/media\/$/);
  });

for (const width of [1440, 390])
  test('gallery tiles balance into separate columns ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/media/');
    const first = await page.locator('[data-media-id="test-image-1"]').boundingBox();
    const second = await page.locator('[data-media-id="test-image-2"]').boundingBox();
    expect(second!.x).toBeGreaterThan(first!.x + first!.width);
  });
