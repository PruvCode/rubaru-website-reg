import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { go, open } from './helpers';
import { diffRatio } from './pixels';

const FREEZE =
  '*,*::before,*::after{animation:none!important;transition:none!important}.rb-motion{display:none!important}';
test.use({ bypassCSP: true });
// These stops contain organizer-approved layout/content changes (13 Oct; stop 9 on 14 Oct: event
// galleries replace the illustrated memory cards).
const REFINED = [0, 5, 7, 9, 10, 12];
const ART_ONLY =
  '.rb-world .rb-memcard,.rb-world [data-l="ui"],.rb-world [data-l="ui"] *,.rb-world [data-l="conn"],.rb-world [data-l="out"],.rb-world [data-pc="3"],.rb-world[data-w="0"]>[data-l="type"],.rb-footer{visibility:hidden!important}';
for (const [mode, width, height] of [
  ['d', 1440, 900],
  ['m', 390, 844],
] as const)
  test('13 stop parity ' + mode, async ({ page, context }, info) => {
    test.setTimeout(360000); // 13 screenshots against the prototype; slow on shared CI runners.
    await page.setViewportSize({ width, height });
    const ref = await context.newPage();
    await ref.setViewportSize({ width, height });
    await ref.goto('/_reference/preview/homepage-design-prototype.html');
    await ref.evaluate(() => {
      (window as any).H.ambient(false);
      return document.fonts.ready;
    });
    await ref.addStyleTag({ content: FREEZE });
    await open(page, 0, false, '/?quality=high');
    await page.addStyleTag({ content: FREEZE });
    await page.evaluate(() => document.fonts.ready);
    await fs.mkdir('reference/screenshots', { recursive: true });
    const results = [];
    for (let i = 0; i < 13; i++) {
      await ref.evaluate((i) => (window as any).H.go(i, { cut: true }), i);
      await ref.waitForFunction(() => (window as any).H.state() === 'IDLE');
      await ref.waitForTimeout(250);
      const file = 'reference/screenshots/' + mode + '-' + i + '.png';
      let baseline: Buffer;
      try {
        baseline = await fs.readFile(file);
      } catch {
        baseline = await ref.screenshot();
        await fs.writeFile(file, baseline);
      }
      await go(page, i);
      const actual = await page.screenshot();
      if (REFINED.includes(i)) {
        await expect(page).toHaveScreenshot(`refined-${mode}-${i}.png`, {
          maxDiffPixelRatio: 0.003,
        });
        results.push({ stop: i, approvedRefinement: true });
        continue;
      }
      const ratio = diffRatio(baseline, actual);
      results.push({ stop: i, diffPercent: ratio * 100 });
      if (ratio > 0.013) {
        await info.attach('stop-' + i, { body: actual, contentType: 'image/png' });
      }
      expect.soft(ratio, 'stop ' + i).toBeLessThanOrEqual(0.013);
    }
    await info.attach('parity-' + mode, {
      body: JSON.stringify(results, null, 2),
      contentType: 'application/json',
    });
    await fs.writeFile('test-results/parity-' + mode + '.json', JSON.stringify(results, null, 2));
    await ref.close();
  });
for (const [mode, width, height] of [
  ['d', 1440, 900],
  ['m', 390, 844],
] as const)
  test('60 transition frame parity ' + mode, async ({ page, context }, info) => {
    test.setTimeout(600000);
    await page.setViewportSize({ width, height });
    const ref = await context.newPage();
    await ref.setViewportSize({ width, height });
    await ref.goto('/_reference/preview/homepage-design-prototype.html');
    await ref.evaluate(() => {
      const R = (window as any).Rubaru;
      R.TRANSITIONS[5].seg[0][3] = 1100;
      R.TRANSITIONS[5].seg[1][3] = 1800;
      R.TRANSITIONS[6].seg[0][3] = 2900;
      (window as any).H.ambient(false);
    });
    await ref.addStyleTag({ content: FREEZE });
    await open(page, 0, false, '/?quality=high');
    await page.addStyleTag({ content: FREEZE });
    const results = [];
    for (let from = 0; from < 12; from++) {
      await go(page, from);
      await ref.evaluate((i) => (window as any).H.go(i, { cut: true }), from);
      await ref.waitForFunction(() => (window as any).H.state() === 'IDLE');
      const total = await page.evaluate(
        (i) => (document.getElementById('home') as any).__rubaru.frameAt(i, i + 1, 0),
        from,
      );
      for (let k = 1; k <= 5; k++) {
        const ms = (total * (2 * k - 1)) / 10;
        await page.evaluate(
          ({ from, ms }) =>
            (document.getElementById('home') as any).__rubaru.frameAt(from, from + 1, ms),
          { from, ms },
        );
        await ref.evaluate(({ from, ms }) => (window as any).H.frameAt(from, from + 1, ms), {
          from,
          ms,
        });
        await page.waitForTimeout(40);
        await ref.waitForTimeout(40);
        // Keep the original character/camera parity check; revised UI and the card exit
        // depend on the new card geometry and have their own reviewed visual baselines.
        const revised = [0, 4, 5, 6, 7, 8, 9, 10, 11].includes(from);
        const actualStyle = revised ? await page.addStyleTag({ content: ART_ONLY }) : null;
        const referenceStyle = revised ? await ref.addStyleTag({ content: ART_ONLY }) : null;
        const baseline = await ref.screenshot();
        const ratio = diffRatio(baseline, await page.screenshot());
        await actualStyle?.evaluate((e) => e.remove());
        await referenceStyle?.evaluate((e) => e.remove());
        results.push({ from, ms, diffPercent: ratio * 100 });
        expect.soft(ratio, 'frame ' + from + ' ' + k).toBeLessThanOrEqual(0.013);
      }
    }
    await info.attach('frames-' + mode, {
      body: JSON.stringify(results, null, 2),
      contentType: 'application/json',
    });
    await fs.writeFile('test-results/frames-' + mode + '.json', JSON.stringify(results, null, 2));
    await ref.close();
  });
for (const width of [1440, 390])
  test('event illustration parity ' + width, async ({ page, context }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/events/freshers-party/');
    await page.addStyleTag({ content: FREEZE });
    await page.evaluate(() => document.fonts.ready);
    const ref = await context.newPage();
    await ref.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await ref.goto('/_reference/preview/event-page-design-prototype.html');
    await ref.addStyleTag({ content: FREEZE });
    if (width === 390)
      await ref.evaluate(() => {
        document.getElementById('home')!.innerHTML = (window as any).Rubaru.html.EventPage({
          slug: 'freshers-party',
          mode: 'm',
        });
      });
    await ref.evaluate(() => document.fonts.ready);
    // Match the original artboard height to compare the preserved illustration,
    // independently of its new responsive container height.
    await page.addStyleTag({ content: '.rb-evp-cta{visibility:hidden!important}' });
    await page.locator('.rb-evp-art').evaluate((e) => ((e as HTMLElement).style.height = '380px'));
    await ref.locator('.rb-evp-art').evaluate((e) => ((e as HTMLElement).style.height = '380px'));
    expect(
      diffRatio(
        await ref.locator('.rb-evp-art').screenshot(),
        await page.locator('.rb-evp-art').screenshot(),
      ),
    ).toBeLessThanOrEqual(0.003);
    const title = (await page.locator('.rb-evp-title').boundingBox())!;
    expect(title.x).toBeGreaterThanOrEqual(0);
    expect(title.x + title.width).toBeLessThanOrEqual(width);
    await ref.close();
  });

for (const [mode, width, height] of [
  ['d', 1440, 900],
  ['m', 390, 844],
] as const)
  test('approved homepage unchanged ' + mode, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, 0, false, '/?quality=high');
    await page.addStyleTag({ content: FREEZE });
    await page.evaluate(() => document.fonts.ready);
    const report = [];
    for (let i = 0; i < 13; i++) {
      await go(page, i);
      if (REFINED.includes(i)) {
        await expect(page).toHaveScreenshot(`refined-${mode}-${i}.png`, {
          maxDiffPixelRatio: 0.003,
        });
        report.push({ stop: i, approvedRefinement: true });
        continue;
      }
      const ratio = diffRatio(
        await fs.readFile('reference/approved-2026-10-10/' + mode + '-' + i + '.png'),
        await page.screenshot(),
      );
      report.push({ stop: i, diffPercent: ratio * 100 });
      expect.soft(ratio, 'approved stop ' + i).toBeLessThanOrEqual(0.003);
    }
    await fs.mkdir('docs/verification/followup', { recursive: true });
    await fs.writeFile(
      'docs/verification/followup/approved-' + mode + '.json',
      JSON.stringify(report, null, 2),
    );
  });
