import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { go, open, stubCounters } from './helpers';

const routes = [
  '/',
  '/events/',
  '/events/freshers-party/',
  '/events/next/',
  '/events/jamming-session/',
  '/events/sports-event/',
  '/events/imperium/',
  '/events/archive/',
  '/media/',
  '/contact/',
  '/privacy-policy/',
  '/disclaimer/',
  '/events/freshers-party/register/',
  '/403/',
  '/404.html',
];
for (const width of [1440, 390])
  for (const route of routes)
    test('route ' + width + ' ' + route, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await stubCounters(page);
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      if (route === '/')
        await page.waitForFunction(() => !!(document.getElementById('home') as any).__rubaru);
      else await expect(page.locator('h1')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const results = await new AxeBuilder({ page }).analyze();
      expect(
        results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
      ).toEqual([]);
      expect(errors).toEqual([]);
      const duplicates = await page.locator('[id]').evaluateAll((elements) => {
        const ids = elements.map((e) => e.id);
        return ids.filter((id, i) => ids.indexOf(id) !== i);
      });
      expect(duplicates).toEqual([]);
      if (route !== '/')
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        ).toBeLessThanOrEqual(1);
    });
test('every homepage stop has zero duplicate IDs and console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await open(page);
  for (let i = 0; i < 13; i++) {
    await go(page, i);
    expect(
      await page.locator('[id]').evaluateAll((es) => {
        const ids = es.map((e) => e.id);
        return ids.filter((id, i) => ids.indexOf(id) !== i);
      }),
    ).toEqual([]);
  }
  expect(errors).toEqual([]);
});
test('SSR shells are adopted rather than replaced', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const node = document.querySelector('.rb-vp[data-mode="d"]');
      (window as any).__ssr = node;
    });
  });
  await open(page);
  expect(await page.locator('.rb-vp').count()).toBe(1);
  expect(await page.locator('[data-rb-ssr]').count()).toBe(0);
  expect(
    await page.evaluate(() => document.querySelector('.rb-vp') === (window as any).__ssr),
  ).toBe(true);
});
for (const width of [1440, 390])
  test('opening world renders without JS ' + width, async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height: width === 390 ? 844 : 900 },
    });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4322/');
    const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id));
    expect(new Set(ids).size).toBe(ids.length);
    await expect(
      page.locator('[data-rb-ssr="' + (width === 390 ? 'm' : 'd') + '"] .rb-world').first(),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Explore events', exact: true })).toBeVisible();
    await context.close();
  });
test('pause motion persists across reload', async ({ page }) => {
  await open(page, 3, true);
  await page.locator('[data-rb-motion-toggle]').click();
  await expect(page.locator('[data-rb-motion-toggle]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('rubaru:motion'))).toBe('off');
  await page.reload();
  await page.waitForFunction(() => !!(document.getElementById('home') as any).__rubaru);
  expect(
    await page.evaluate(() => (document.getElementById('home') as any).__rubaru.reduced()),
  ).toBe(true);
});
test('mobile menu supports keyboard and Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/events/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.locator('#site-menu')).toBeVisible();
  await expect(page.locator('#site-menu a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#site-menu')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
});
