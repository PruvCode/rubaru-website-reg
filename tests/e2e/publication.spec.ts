import fs from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { stubCounters } from './helpers';

const origin = 'http://127.0.0.1:4321';
const routes = [
  '/',
  '/about/',
  '/history/',
  '/team/',
  '/join/',
  '/events/',
  '/events/freshers-party/',
  '/events/freshers-party/register/',
  '/events/freshers-party/terms/',
  '/contact/',
  '/privacy-policy/',
  '/disclaimer/',
  '/events/archive/',
  '/media/',
  '/admin/',
  '/403/',
  '/404.html',
];
for (const width of [1440, 390])
  for (const route of routes)
    test('production publication ' + width + ' ' + route, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await stubCounters(page);
      expect((await page.goto(origin + route))?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      if (route === '/')
        await page.waitForFunction(() => !!(document.getElementById('home') as any)?.__rubaru);
      else await expect(page.locator('h1')).toBeVisible();
      const html = await page.content();
      expect(html).not.toMatch(
        /Garba Night|Esports Night|Main Auditorium|18 Oct|16 Oct|rubaru@iiitkalyani.ac.in/i,
      );
      expect(
        (await new AxeBuilder({ page }).analyze()).violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical',
        ),
      ).toEqual([]);
      expect(errors).toEqual([]);
      expect(
        await page
          .locator('[id]')
          .evaluateAll((nodes) => nodes.map((n) => n.id).filter((id, i, a) => a.indexOf(id) !== i)),
      ).toEqual([]);
      if (route !== '/')
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        ).toBeLessThanOrEqual(1);
      if (['/join/'].includes(route)) expect(await page.locator('form').count()).toBe(0);
      await fs.mkdir('docs/verification/registration-launch', { recursive: true });
      if (['/', '/about/', '/history/', '/join/', '/events/', '/media/'].includes(route))
        await page.screenshot({
          path:
            'docs/verification/registration-launch/' +
            (route === '/' ? 'home' : route.split('/')[1]) +
            '-' +
            width +
            '.png',
        });
    });
test('retired event pages and forms are absent from production', async ({ request }) => {
  for (const slug of ['coming-soon', 'garba-night', 'esports'])
    for (const suffix of ['', 'register/'])
      expect((await request.get(origin + '/events/' + slug + '/' + suffix)).status()).toBe(404);
});
test('home Join opens organizing-team recruitment and keeps story input discrete', async ({
  page,
}) => {
  await page.goto(origin + '/');
  await page.waitForFunction(() => !!(document.getElementById('home') as any)?.__rubaru);
  await page.locator('.rb-nav-end a').click();
  await expect(page).toHaveURL(origin + '/join/');
  await expect(page.getByRole('heading', { name: 'APPLICATIONS OPENING SOON.' })).toBeVisible();
});
test('production gallery consumes approved feed without unsafe caption HTML', async ({ page }) => {
  const id = 'med_' + 'a'.repeat(32);
  await page.route('**/api/media.json', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            id,
            event: 'community',
            eventTitle: 'Rubaru',
            kind: 'photo',
            src: '/api/media/' + id,
            ratio: '4/5',
            alt: 'Approved test illustration',
            caption: '<script>unsafe</script>',
            credit: 'Test fixture',
          },
        ],
      },
    }),
  );
  await page.route('**/api/media/' + id, (route) =>
    route.fulfill({
      path: 'tests/e2e/screenshots/lightbox.spec.ts/media-390x844-0.png',
      contentType: 'image/png',
    }),
  );
  await page.goto(origin + '/media/');
  const tile = page.locator('[data-media-id="' + id + '"]');
  await expect(tile).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'THE MEMORIES ARE YET TO BE CAPTURED.' }),
  ).toBeHidden();
  await tile.click();
  await expect(page.getByRole('dialog', { name: 'Media', exact: true })).toBeVisible();
  await expect(page.locator('[data-caption]')).toContainText('<script>unsafe</script>');
  await page.keyboard.press('Escape');
  await expect(tile).toBeFocused();
});

test('approved homepage photos preserve story history and survive a breakpoint rebuild', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const ids = ['1', '2', '3'].map((n) => 'med_' + n.repeat(32));
  await page.route('**/api/media.json', (route) =>
    route.fulfill({
      json: {
        items: ids.map((id, i) => ({
          id,
          event: 'community',
          eventTitle: 'Rubaru',
          featured: true,
          kind: 'photo',
          src: '/api/media/' + id,
          ratio: '4/5',
          alt: 'Approved fixture ' + i,
          caption: 'Fixture ' + i,
          credit: 'Test only',
        })),
      },
    }),
  );
  await page.route(/\/api\/media\/med_[a-f0-9]{32}$/, (route) =>
    route.fulfill({
      path: 'tests/e2e/screenshots/lightbox.spec.ts/media-390x844-0.png',
      contentType: 'image/png',
    }),
  );
  await page.goto(origin + '/');
  await expect(page.locator('.featured-media [data-media-id]')).toHaveCount(3);
  await page.evaluate(() => {
    const h = (document.getElementById('home') as any).__rubaru;
    h.ambient(false);
    h.go(12, { cut: true });
  });
  await page.waitForFunction(
    () => (document.getElementById('home') as any).__rubaru.state() === 'IDLE',
  );
  await page.evaluate(() => (document.getElementById('home') as any).__rubaru.next());
  await page.waitForFunction(() => !(document.getElementById('home') as any).__rubaru.owns());
  const before = page.url();
  const opener = page.locator('.featured-media [data-media-id]').first();
  await opener.click();
  await expect(page.getByRole('dialog', { name: 'Media', exact: true })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  expect(page.url()).toBe(before);
  expect(await page.evaluate(() => (document.getElementById('home') as any).__rubaru.index())).toBe(
    12,
  );
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => (document.getElementById('home') as any).__rubaru.mode === 'm');
  await expect(page.locator('.featured-media')).toHaveCount(1);
  await expect(page.locator('.featured-media [data-media-id]')).toHaveCount(3);
  expect(
    await page
      .locator('[id]')
      .evaluateAll((nodes) => nodes.map((n) => n.id).filter((id, i, a) => a.indexOf(id) !== i)),
  ).toEqual([]);
});

test('MAITRI facts and the events line-up match the approved 13 October correction', async ({
  page,
}) => {
  await page.goto(origin + '/events/freshers-party/');
  const hero = page.locator('.rb-evp-hero');
  await expect(hero.locator('h1')).toHaveText('RUBARU:MAITRI');
  await expect(hero).toContainText('Freshers’ Party');
  for (const fact of [
    'Sunday, 25 October 2026',
    '12:00 PM–8:00 PM IST',
    'UTSAV BANQUET HALL',
    'Wednesday, 21 October 2026 · 11:59 PM IST',
  ])
    await expect(hero).toContainText(fact);
  await expect(hero.getByRole('link', { name: 'Get directions ↗' })).toHaveAttribute(
    'href',
    'https://maps.app.goo.gl/3KdE3whiuAV9pJeb8?g_st=iw',
  );
  await page.goto(origin + '/events/freshers-party/register/');
  for (const price of ['₹489', '₹639', '₹689', '₹839'])
    await expect(page.locator('main')).toContainText(price);
  for (const cap of ['/ 25 SOLD', '/ 75 SOLD', '/ 10 SOLD', '/ 65 SOLD'])
    await expect(page.locator('main')).toContainText(cap);
  // Upcoming events are listed on /events/; past ones (IMPERIUM, Jamming Session) on the archive;
  // the homepage carousel carries all four.
  const upcoming = (await (await page.request.get(origin + '/events/')).text()).replace(
    /\s+/g,
    ' ',
  );
  const archive = (await (await page.request.get(origin + '/events/archive/')).text()).replace(
    /\s+/g,
    ' ',
  );
  const home = await (await page.request.get(origin + '/')).text();
  for (const name of ['MAITRI', 'Jamming', 'Sports', 'Next']) expect(upcoming).toContain(name);
  expect(archive).toContain('IMPERIUM');
  for (const name of ['Jamming', 'Sports']) expect(archive).not.toContain(name);
  for (const name of ['MAITRI', 'IMPERIUM', 'Jamming', 'Sports', 'Next'])
    expect(home).toContain(name);
  for (const slug of ['jamming-session', 'sports-event']) {
    const teaser = (
      await (await page.request.get(origin + '/events/' + slug + '/')).text()
    ).replace(/\s+/g, ' ');
    expect(teaser).toContain('To be announced');
    expect(teaser).not.toMatch(/Ended|1 October|Auditorium|Registrations? closed/i);
  }
  const media = await (await page.request.get(origin + '/media/')).text();
  expect(media).toContain('THE MEMORIES ARE YET TO BE CAPTURED.');
  expect(media).not.toMatch(/<img[^>]+(?:photo|media)/i);
  for (const html of [upcoming, archive, home]) expect(html).not.toMatch(/Garba|Esports Night/i);
  for (const slug of ['freshers-party', 'imperium', 'jamming-session', 'sports-event', 'next'])
    expect((await page.request.get(origin + '/events/' + slug + '/')).status()).toBe(200);
});
