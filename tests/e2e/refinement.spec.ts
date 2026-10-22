import fs from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, test } from '@playwright/test';
import { go, open, state, swipe } from './helpers';

const publicOrigin = process.env.RESPONSIVE_ORIGIN || 'http://127.0.0.1:4321';
const sizes = [
  [320, 640],
  [360, 800],
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
] as const;
async function inside(locator: Locator, width: number, height: number) {
  await expect(locator).toBeVisible();
  const box = (await locator.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(-1);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
}
for (const [width, height] of sizes)
  test(`responsive content ${width}x${height}`, async ({ page, browserName }, info) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width, height });
    await fs.mkdir('test-results/refinement', { recursive: true });
    const capture = async (name: string, fullPage = false) => {
      const path = `test-results/refinement/${info.project.name || browserName}-${width}-${name}.png`;
      await page.screenshot({ path, fullPage, animations: 'disabled' });
      await info.attach(name, { path, contentType: 'image/png' });
    };
    await open(page, 5, false, publicOrigin + '/#connect');
    const nav = page.locator('.rb-vp .rb-nav');
    await inside(nav, width, height);
    for (const link of await nav.locator('a:visible,button:visible').all())
      await inside(link, width, height);
    const world = page.locator('.rb-world:not([hidden])');
    await inside(world.locator('.rb-connect-layout > .rb-gcard'), width, height);
    await inside(world.locator('.rb-connect-layout > [data-l="quote"]'), width, height);
    await inside(world.locator('.rb-connect-type [data-l="tw"]'), width, height);
    await expect(world.locator('.rb-gcard-title')).toContainText('Find your circle.');
    if ((await state(page)).mode === 'd') {
      const header = world.locator('[data-l="h5"]');
      await inside(header, width, height);
      expect((await header.boundingBox())!.y).toBeGreaterThan(
        (await nav.boundingBox())!.y + (await nav.boundingBox())!.height,
      );
    }
    await capture('connect');
    if (browserName === 'chromium' && (width === 390 || width === 1440))
      await expect(page).toHaveScreenshot(`refined-connect-${width}.png`, {
        animations: 'disabled',
        maxDiffPixelRatio: 0.003,
      });
    await go(page, 7);
    await inside(page.locator('.rb-world:not([hidden]) .rb-events-editorial'), width, height);
    await inside(page.locator('.rb-world:not([hidden]) .rb-ecard').first(), width, height);
    await capture('events');
    if (width === 768 || width === 1024) {
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page
        .locator('#site-menu')
        .getByRole('link', { name: /Events/i })
        .click();
      await expect.poll(async () => (await state(page)).index).toBe(7);
    }
    if (browserName === 'chromium' && (width === 390 || width === 1440))
      await expect(page).toHaveScreenshot(`refined-events-${width}.png`, {
        animations: 'disabled',
        maxDiffPixelRatio: 0.003,
      });
    // Touch input advances exactly one completed chapter, including on a narrow phone.
    if (width === 390 && browserName === 'chromium') {
      await go(page, 5);
      await swipe(page, 190, 470, 190);
      await expect.poll(async () => (await state(page)).index).toBe(6);
    }
    // The portrait tablet uses the existing phone composition rather than cropping the desktop.
    for (const [stop, selector] of [
      [0, '.rb-world:not([hidden]) [data-l="type"] h2'],
      [6, '.rb-world:not([hidden]) [data-l="tw"]'],
      [8, '.rb-world:not([hidden]) [data-l="tb"]'],
      [10, '.rb-world:not([hidden]) [data-l="tc"]'],
    ] as const) {
      await go(page, stop);
      {
        const heading = page.locator(selector);
        await inside(heading, width, height);
        expect((await heading.boundingBox())!.y).toBeGreaterThan(
          (await nav.boundingBox())!.y + (await nav.boundingBox())!.height,
        );
      }
      if (width === 320 || width === 768) await capture('chapter-' + stop);
    }
    for (const route of [
      '/events/freshers-party/',
      '/events/',
      '/about/',
      '/join/',
      '/contact/',
      '/privacy-policy/',
      '/disclaimer/',
      '/events/freshers-party/terms/',
      '/events/freshers-party/register/',
    ]) {
      await page.goto(publicOrigin + route);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        route + ' horizontal overflow',
      ).toBe(true);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('.rb-footer-brand')).toContainText(
        'Rubaru is an unofficial, student-led community of IIIT Kalyani',
      );
      await expect(page.locator('.rb-footer-credit a')).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/pruthvi-gowda2006/',
      );
      await expect(page.locator('.rb-footer-legal a[href="/privacy-policy/"]')).toBeVisible();
      expect(await page.locator('a[href*="whatsapp"],a[href*="wa.me"]').count()).toBe(0);
      if (route === '/events/freshers-party/') {
        for (const price of ['₹489', '₹639', '₹689', '₹839'])
          await expect(page.getByText(price, { exact: false }).first()).toBeVisible();
        const experiences = page.locator('.rb-evp-experiences li');
        await expect(experiences).toHaveCount(6);
        for (const name of [
          'Music',
          'Dance',
          'Games & Challenges',
          'Unlimited Buffet',
          'Welcome Mocktails',
          'DJ Showcase',
        ])
          await expect(experiences.getByRole('heading', { name, exact: true })).toBeVisible();
        for (const title of ['Your pass includes', 'Before you arrive']) {
          const section = page
            .locator('.rb-evp-sec')
            .filter({ has: page.getByRole('heading', { name: title, exact: true }) });
          const rows = await section.locator('.rb-sched li').all();
          expect(rows.length).toBeGreaterThan(0);
          for (const row of rows) {
            const body = row.locator('.body');
            await expect(body).toBeVisible();
            expect((await body.innerText()).trim().length).toBeGreaterThan(5);
            expect(await body.evaluate((e) => Number(getComputedStyle(e).opacity))).toBe(1);
          }
          if (width === 390 || width === 1440) {
            await section.scrollIntoViewIfNeeded();
            await capture(title.replaceAll(' ', '-'));
          }
        }
        if (width < 640)
          expect(
            await page.locator('.rb-evp-cta').evaluate((e) => getComputedStyle(e).position),
          ).toBe('static');
      }
      if (route === '/contact/') {
        await expect(
          page.getByRole('heading', { name: 'Having trouble with your payment?' }),
        ).toBeVisible();
        await expect(page.getByRole('link', { name: 'Call 6366456243' })).toHaveAttribute(
          'href',
          'tel:+916366456243',
        );
        await expect(
          page.locator('a[href="mailto:iiitkalyanifreshers@gmail.com"]').first(),
        ).toBeVisible();
      }
      if (width === 320 || width === 390 || width === 1440) {
        const violations = (await new AxeBuilder({ page }).analyze()).violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical',
        );
        expect(violations, route).toEqual([]);
      }
      if (
        (width === 390 || width === 1440) &&
        [
          '/contact/',
          '/privacy-policy/',
          '/disclaimer/',
          '/events/freshers-party/register/',
        ].includes(route)
      )
        await capture(route.split('/').filter(Boolean).join('-'), true);
    }
    await page.locator('.rb-footer').scrollIntoViewIfNeeded();
    await capture('footer');
  });

test('essential content works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(publicOrigin + '/');
  await expect(page.locator('[data-story-fallback]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'CONNECT.', exact: true })).toBeVisible();
  await page.goto(publicOrigin + '/events/freshers-party/');
  for (const row of await page.locator('.rb-sched li .body').all()) await expect(row).toBeVisible();
  await context.close();
});

test('essential story content survives a failed script download', async ({ page }) => {
  await page.route('**/*.js', (route) => route.abort());
  await page.goto(publicOrigin + '/');
  await expect(page.locator('[data-story-fallback]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'CONNECT.', exact: true })).toBeVisible();
});

test('an animation callback failure restores the readable story outline', async ({ page }) => {
  await open(page, 5, false, publicOrigin + '/#connect');
  await page.evaluate(() =>
    requestAnimationFrame(() => {
      throw new Error('Test: renderer unavailable');
    }),
  );
  await expect(page.locator('html')).toHaveAttribute('data-story-failed', '');
  await expect(page.locator('[data-story-fallback]')).toBeVisible();
  await expect(page.locator('#home')).toBeHidden();
});

test('reduced motion retains chapter navigation and event access', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 5, false, publicOrigin + '/#connect');
  await expect(page.locator('.rb-world:not([hidden]) .rb-gcard-title')).toContainText(
    'Find your circle.',
  );
  await go(page, 7);
  await page
    .locator('.rb-world:not([hidden])')
    .getByRole('link', { name: 'View details', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'RUBARU: MAITRI', exact: true })).toBeVisible();
});
