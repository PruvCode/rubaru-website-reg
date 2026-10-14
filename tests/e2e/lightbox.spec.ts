import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { open, state } from './helpers';
import { PNG } from './pixels';

const viewports = [
  [1858, 993],
  [1440, 900],
  [1366, 768],
  [1280, 720],
  [390, 844],
  [844, 390],
] as const;
const FREEZE = '*,*::before,*::after{animation:none!important;transition:none!important}';
test.use({ bypassCSP: true });

async function frame(page: Page, dialog: Locator, name: string) {
  const viewport = page.viewportSize()!;
  const gutter = viewport.width < 640 || viewport.height <= 480 ? 16 : 24;
  const card = dialog.locator('.rb-lb-card');
  const media = card.locator('.rb-lb-img');
  const box = (await card.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(gutter - 0.02);
  expect(box.y).toBeGreaterThanOrEqual(gutter - 0.02);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width - gutter + 0.02);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height - gutter + 0.02);
  expect(await dialog.evaluate((e) => e.matches(':modal'))).toBe(true);
  expect(await media.evaluate((e) => getComputedStyle(e).overflow)).toBe('clip');
  const caption = (await card.locator('figcaption').boundingBox())!;
  expect(caption.y + caption.height).toBeLessThanOrEqual(viewport.height - gutter + 0.02);
  await expect(card.locator('figcaption')).toBeVisible();
  const art = (await media.boundingBox())!;
  for (const button of await card.locator('.rb-lb-controls button').all()) {
    const b = (await button.boundingBox())!;
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.y).toBeGreaterThanOrEqual(art.y + art.height);
    expect(b.x).toBeGreaterThanOrEqual(gutter - 0.02);
    expect(b.x + b.width).toBeLessThanOrEqual(viewport.width - gutter + 0.02);
    expect(b.y + b.height).toBeLessThanOrEqual(viewport.height - gutter + 0.02);
  }
  // Native modality must reject focus into the dimmed background, not only claim aria-modal.
  expect(
    await page.evaluate(() => {
      const before = document.activeElement;
      document.querySelector<HTMLElement>('.rb-nav-brand')?.focus();
      return document.activeElement === before;
    }),
  ).toBe(true);
  expect(
    await page.evaluate(() => document.elementFromPoint(80, 35)?.closest('dialog') !== null),
  ).toBe(true);
  const errors = (await new AxeBuilder({ page }).analyze()).violations.filter((v) =>
    ['serious', 'critical'].includes(v.impact || ''),
  );
  expect(errors).toEqual([]);
  const full = PNG.sync.read(await page.screenshot({ animations: 'disabled' }));
  await media.evaluate((e) => {
    (e as HTMLElement).style.visibility = 'hidden';
  });
  const hidden = PNG.sync.read(await page.screenshot({ animations: 'disabled' }));
  await media.evaluate((e) => {
    (e as HTMLElement).style.removeProperty('visibility');
  });
  // No art may paint beyond even the rounded corners of the card. A 1 px AA fringe is allowed.
  const radius = await card.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius));
  let escaped = 0;
  const outside = (x: number, y: number) => {
    const left = box.x,
      right = box.x + box.width,
      top = box.y,
      bottom = box.y + box.height;
    if (x < left - 1 || x > right + 1 || y < top - 1 || y > bottom + 1) return true;
    const cx = x < left + radius ? left + radius : x > right - radius ? right - radius : x;
    const cy = y < top + radius ? top + radius : y > bottom - radius ? bottom - radius : y;
    return Math.hypot(x - cx, y - cy) > radius + 1;
  };
  for (let y = 0; y < full.height; y++)
    for (let x = 0; x < full.width; x++) {
      if (!outside(x + 0.5, y + 0.5)) continue;
      const i = (y * full.width + x) * 4;
      if (
        Math.max(
          Math.abs(full.data[i] - hidden.data[i]),
          Math.abs(full.data[i + 1] - hidden.data[i + 1]),
          Math.abs(full.data[i + 2] - hidden.data[i + 2]),
        ) > 12
      )
        escaped++;
    }
  expect(escaped, 'art pixels outside rounded card frame').toBe(0);
  // Detect 1 px horizontal outliers in the exposed backdrop, at every row, not just crop edges.
  let hairlines = 0;
  for (let y = 2; y < full.height - 2; y++) {
    let samples = 0,
      outliers = 0;
    for (let x = 0; x < full.width; x += 2) {
      if (x > box.x - 48 && x < box.x + box.width + 48) continue;
      samples++;
      const i = (y * full.width + x) * 4;
      const above = i - full.width * 4,
        below = i + full.width * 4;
      const deviation = [0, 1, 2].map((k) =>
        Math.min(
          Math.abs(full.data[i + k] - full.data[above + k]),
          Math.abs(full.data[i + k] - full.data[below + k]),
        ),
      );
      if (Math.max(...deviation) > 2) outliers++;
    }
    if (samples && outliers / samples > 0.8) hairlines++;
  }
  expect(hairlines, 'full-width 1 px backdrop hairlines').toBe(0);
  await expect(card).toHaveScreenshot(name + '.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.003,
  });
}

for (const [width, height] of viewports) {
  test(
    'Moments stop shows honest gallery cards, never a photo lightbox ' + width + 'x' + height,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        // Chromium logs an aborted cross-document view transition as an error; it is not the page's.
        if (m.type() === 'error' && !m.text().startsWith('Transition was aborted'))
          errors.push(m.text());
      });
      await open(page, 9, false, '/?quality=high');
      await page.addStyleTag({ content: FREEZE });
      const cards = page.locator('.rb-world:not([hidden]) .rb-memcard--gallery');
      await expect(cards).toHaveCount(3);
      for (const [i, id, title, status] of [
        [0, 'maitri', 'MAITRI 2026', 'Photos coming soon'],
        // The test build carries two approved test images for Jamming Session: the card counts them.
        [1, 'jamming-session', 'Jamming Session', '2 photos'],
        [2, 'sports-event', 'Sports Event', 'Gallery coming soon'],
      ] as const) {
        await expect(cards.nth(i)).toHaveAttribute('href', '/media/#gallery-' + id);
        await expect(cards.nth(i).locator('.rb-gallery-title')).toHaveText(title);
        await expect(cards.nth(i).locator('.rb-gallery-status')).toHaveText(status);
      }
      await expect(page.locator('.rb-world:not([hidden]) .rb-memcard img')).toHaveCount(0);
      await cards.nth(1).focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/media\/#gallery-jamming-session$/);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      expect(errors).toEqual([]);
    },
  );
  test('Media gallery all items fit and clip ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.goto('/media/?event=jamming-session');
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: FREEZE });
    const opener = page.locator('[data-media-id="test-image-1"]');
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Media', exact: true });
    for (let index = 0; index < 2; index++) {
      await expect(dialog.locator('[data-count]')).toHaveText(index + 1 + ' / 2');
      await dialog.locator('.media-view img').evaluate((e) => (e as HTMLImageElement).decode());
      await frame(page, dialog, 'media-' + width + 'x' + height + '-' + index);
      await page.keyboard.press('ArrowRight');
    }
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    expect(errors).toEqual([]);
  });
}

// The homepage no longer has a photo lightbox (its memories stop links to the galleries).
for (const route of ['/media/?event=jamming-session'])
  test('lightbox swipe and focus containment ' + route, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    if (route === '/') await open(page, 9);
    else await page.goto(route);
    const opener = page.locator(
      route === '/' ? '.rb-world:not([hidden]) [data-mem="0"]' : '[data-media-id="test-image-1"]',
    );
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog[open]');
    await dialog.dispatchEvent('touchstart', {
      touches: [{ identifier: 1, clientX: 240, clientY: 180 }],
    });
    await dialog.dispatchEvent('touchend', {
      changedTouches: [{ identifier: 1, clientX: 100, clientY: 180 }],
    });
    await expect(dialog.locator(route === '/' ? 'figcaption' : '[data-count]')).toContainText(
      route === '/' ? '2 / 4' : '2 / 2',
    );
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('dialog[open]'))).toBe(
        true,
      );
    }
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  });

test('footer motion switches stage immediately and survives OS preference changes', async ({
  page,
}) => {
  await open(page, 3, true);
  await expect(page.locator('.rb-motion,[data-rb-motion],[data-site-motion]')).toHaveCount(0);
  const control = page.locator('.rb-footer [data-rb-motion-toggle]');
  expect(await control.evaluate((e) => getComputedStyle(e).position)).toBe('static');
  await control.click();
  await expect(control).toHaveText('Motion on');
  expect(
    await page.evaluate(() => ({
      reduced: (document.getElementById('home') as any).__rubaru.reduced(),
      ambient: (document.getElementById('home') as any).__rubaru.ambient(),
    })),
  ).toEqual({ reduced: true, ambient: false });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(
    await page.evaluate(() => (document.getElementById('home') as any).__rubaru.reduced()),
  ).toBe(true);
  await control.click();
  await expect(control).toHaveText('Reduce motion');
  expect(
    await page.evaluate(() => (document.getElementById('home') as any).__rubaru.reduced()),
  ).toBe(false);
});
