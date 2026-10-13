import { expect, test } from '@playwright/test';
import { assertStop, flick, open, state, swipe } from './helpers';

test('T1 one wheel gesture completes exactly one stop', async ({ page }) => {
  await open(page);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(150);
  expect((await state(page)).phase).toBe('TRANSITIONING');
  await assertStop(page, 1);
});
test('T2 input during transition is discarded without a queue', async ({ page }) => {
  await open(page, 1);
  await page.mouse.wheel(0, 100);
  await page.evaluate(async () => {
    const h = (document.getElementById('home') as any).__rubaru;
    for (let b = 0; b < 3; b++) {
      await new Promise((r) => setTimeout(r, 320));
      if (h.state() !== 'TRANSITIONING') break;
      document
        .querySelector('.rb-vp')!
        .dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }));
    }
  });
  await assertStop(page, 2);
  await page.waitForTimeout(1200);
  expect((await state(page)).index).toBe(2);
});
for (const [name, start, decay] of [
  ['T3 trackpad inertia', 2, 1700],
  ['T3c long inertia', 4, 3200],
] as const)
  test(name, async ({ page }) => {
    await open(page, start);
    await page.mouse.move(700, 450);
    await flick(page, 1, decay);
    await assertStop(page, start + 1);
  });
test('T3b a fresh flick after settling is accepted', async ({ page }) => {
  await open(page, 2);
  await flick(page, 1, 900);
  await assertStop(page, 3);
  await page.waitForTimeout(300);
  await flick(page, 1, 900);
  await assertStop(page, 4);
});
for (const mode of ['desktop', 'mobile'] as const) {
  test('T4 ' + mode + ' upward navigation reaches every previous stop', async ({ page }) => {
    if (mode === 'mobile') await page.setViewportSize({ width: 390, height: 844 });
    await open(page, 12);
    for (let i = 11; i >= 0; i--) {
      await page.mouse.move(mode === 'mobile' ? 195 : 700, 450);
      await page.mouse.wheel(0, -100);
      await assertStop(page, i);
      await page.waitForTimeout(260);
    }
  });
  test('T10 ' + mode + ' settled worlds have no overlapping visible layers', async ({ page }) => {
    if (mode === 'mobile') await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    for (let i = 1; i <= 12; i++) {
      await page.evaluate(() => (document.getElementById('home') as any).__rubaru.next());
      await assertStop(page, i);
      expect(await page.locator('.rb-world:not([hidden])').count()).toBe(1);
    }
  });
}
test('T5 reversal mid-transition completes the original move', async ({ page }) => {
  await open(page, 3);
  const phases = await page.evaluate(async () => {
    const vp = document.querySelector('.rb-vp')!;
    const h = (document.getElementById('home') as any).__rubaru;
    const wheel = (deltaY: number) =>
      vp.dispatchEvent(new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true }));
    wheel(100);
    await new Promise((resolve) => setTimeout(resolve, 350));
    const first = h.state();
    wheel(-100);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const second = h.state();
    wheel(-100);
    return [first, second];
  });
  expect(phases).toEqual(['TRANSITIONING', 'TRANSITIONING']);
  await assertStop(page, 4);
});
test('T5b keys never queue; a later key goes back', async ({ page }) => {
  await open(page, 4);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(200);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await assertStop(page, 5);
  await page.waitForTimeout(300);
  await page.keyboard.press('ArrowUp');
  await assertStop(page, 4);
});
test('T6 carousel drag and immediate wheel stay within Events', async ({ page }) => {
  await open(page, 7);
  const card = page.locator('.rb-world:not([hidden]) .rb-ecard').first(),
    r = (await card.boundingBox())!;
  const x = r.x + r.width / 2,
    y = r.y + r.height * 0.35;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let k = 1; k <= 12; k++) await page.mouse.move(x - 40 * k, y + 3 * k);
  await page.mouse.up();
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(500);
  expect((await state(page)).index).toBe(7);
  expect(
    await page
      .locator('.rb-world:not([hidden]) .rb-carousel-track')
      .evaluate((el) => el.scrollLeft),
  ).toBeGreaterThan(100);
});
test('T6b horizontal wheel moves cards only', async ({ page }) => {
  await open(page, 7);
  const r = (await page.locator('.rb-world:not([hidden]) .rb-ecard').first().boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height * 0.35);
  await page.mouse.wheel(720, 6);
  await page.waitForTimeout(450);
  expect((await state(page)).index).toBe(7);
  expect(
    await page
      .locator('.rb-world:not([hidden]) .rb-carousel-track')
      .evaluate((el) => el.scrollLeft),
  ).toBeGreaterThan(0);
});
test('T6c carousel arrows stay within Events', async ({ page }) => {
  await open(page, 7);
  await page.locator('.rb-world:not([hidden]) [data-rb-next]').click();
  await page.waitForTimeout(500);
  expect((await state(page)).index).toBe(7);
});
test('T6d deliberate vertical wheel leaves Events', async ({ page }) => {
  await open(page, 7);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 100);
  await assertStop(page, 8);
});
for (const [name, dur, steps] of [
  ['T7 swipe', 260, 14],
  ['T7b long swipe', 700, 30],
] as const)
  test(name, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await swipe(page, 200, 640, 300, dur, steps);
    await assertStop(page, 1);
  });
test('T7c second swipe during a transition is ignored', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 2);
  // Keep both touch gestures on the recorded browser cadence, without protocol round trips.
  const phases = await page.evaluate(async () => {
    const vp = document.querySelector('.rb-vp')!;
    const h = (document.getElementById('home') as any).__rubaru;
    const dispatch = (type: string, y: number, ended = false) => {
      const touch = new Touch({ identifier: 1, target: vp, clientX: 200, clientY: y });
      vp.dispatchEvent(
        new TouchEvent(type, {
          bubbles: true,
          cancelable: true,
          touches: ended ? [] : [touch],
          targetTouches: ended ? [] : [touch],
          changedTouches: [touch],
        }),
      );
    };
    const gesture = async () => {
      dispatch('touchstart', 640);
      for (let i = 1; i <= 6; i++) {
        await new Promise((resolve) => setTimeout(resolve, 20));
        dispatch('touchmove', 640 - (340 * i) / 6);
      }
      dispatch('touchend', 300, true);
    };
    await gesture();
    const first = h.state();
    await gesture();
    return [first, h.state()];
  });
  expect(phases).toEqual(['TRANSITIONING', 'TRANSITIONING']);
  await assertStop(page, 3);
});
test('T7e swipe down goes back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 3);
  await swipe(page, 200, 300, 640);
  await assertStop(page, 2);
});
test('T7d sideways carousel swipe leaves the story held', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 7);
  const r = (await page.locator('.rb-world:not([hidden]) .rb-ecard').first().boundingBox())!;
  await swipe(
    page,
    r.x + r.width * 0.7,
    r.y + r.height * 0.4,
    r.y + r.height * 0.42,
    220,
    12,
    r.x + 10,
  );
  await page.waitForTimeout(700);
  expect((await state(page)).index).toBe(7);
  expect(
    await page
      .locator('.rb-world:not([hidden]) .rb-carousel-track')
      .evaluate((el) => el.scrollLeft),
  ).toBeGreaterThan(0);
});
test('T8 resizing a transition commits its target', async ({ page }) => {
  await open(page, 2);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(600);
  await page.setViewportSize({ width: 1200, height: 760 });
  await assertStop(page, 3);
});
test('T8b crossing the mobile breakpoint preserves the stop', async ({ page }) => {
  await open(page, 3);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await assertStop(page, 3);
  expect((await state(page)).mode).toBe('m');
  expect(await page.locator('.rb-world:not([hidden])').count()).toBe(1);
});
test('T9 reduced motion reaches every stop through short fades', async ({ page }) => {
  // Verify fade duration with a controlled clock; host CPU/GPU timing is measured by pnpm perf.
  await page.clock.install({ time: new Date('2026-10-09T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-10-09T00:01:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  for (let i = 1; i <= 12; i++) {
    // Time the actual key event through browser IDLE, excluding protocol/assertion latency.
    await page.evaluate(() => {
      (window as any).__rbReducedTiming = new Promise<number>((resolve) => {
        document.addEventListener(
          'keydown',
          () => {
            const start = performance.now();
            const h = (document.getElementById('home') as any).__rubaru;
            const sample = () => {
              if (h.state() === 'IDLE') resolve(performance.now() - start);
              else requestAnimationFrame(sample);
            };
            requestAnimationFrame(sample);
          },
          { once: true, capture: true },
        );
      });
    });
    await page.keyboard.press('ArrowDown');
    await page.clock.runFor(1100);
    const duration = await page.evaluate(() => (window as any).__rbReducedTiming);
    await assertStop(page, i);
    expect(duration).toBeLessThan(1100);
    await page.clock.runFor(60);
  }
});
test('KEYS PageDown Space repeat suppression Home and End', async ({ page }) => {
  await open(page);
  await page.keyboard.press('PageDown');
  await assertStop(page, 1);
  await page.keyboard.press('Space');
  await assertStop(page, 2);
  await page.keyboard.down('ArrowDown');
  for (let k = 0; k < 8; k++)
    await page.evaluate(() =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', repeat: true, bubbles: true }),
      ),
    );
  await page.keyboard.up('ArrowDown');
  await assertStop(page, 3);
  await page.keyboard.press('End');
  await assertStop(page, 12);
  await page.keyboard.press('Home');
  await assertStop(page, 0);
});
test('NAV Events cuts directly to the carousel', async ({ page }) => {
  await open(page);
  await page.locator('.rb-nav a[href="#events"]').click();
  await assertStop(page, 7);
});
test('NAV Community goes to the community stop', async ({ page }) => {
  await open(page);
  await page.locator('.rb-nav a[href="#community"]').click();
  await assertStop(page, 10);
});
test('NAV chapter rail selects the senior', async ({ page }) => {
  await open(page);
  await page.locator('[data-rb-ch="2"]').click();
  await assertStop(page, 3);
});
test('FOOTER scrolling beyond the last stop hands off', async ({ page }) => {
  await open(page, 12);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1200);
  expect((await state(page)).owns).toBe(false);
  expect(await page.locator('.rb-vp').evaluate((e) => e.scrollTop)).toBeGreaterThan(300);
});
test('FOOTER return to the stage preserves the final stop', async ({ page }) => {
  await open(page, 12);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1200);
  await flick(page, -1, 1400, 60, true);
  await page.waitForTimeout(900);
  expect((await state(page)).owns).toBe(true);
  expect((await state(page)).index).toBe(12);
});
test('FOOTER next deliberate upward gesture returns a stop', async ({ page }) => {
  await open(page, 12);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 100);
  await page.waitForFunction(() => !(document.getElementById('home') as any).__rubaru.owns());
  await page.waitForFunction(() => {
    const viewport = document.querySelector('.rb-vp') as HTMLElement;
    const target = Math.min(
      document.getElementById('home')!.offsetHeight,
      viewport.scrollHeight - viewport.clientHeight,
    );
    return viewport.scrollTop > 300 && Math.abs(viewport.scrollTop - target) < 1;
  });
  // This case checks the next gesture after native scrolling. Inertia is covered by the preceding case.
  await page.mouse.wheel(0, -2000);
  await page.waitForFunction(() => (document.getElementById('home') as any).__rubaru.owns());
  expect((await state(page)).index).toBe(12);
  await page.waitForTimeout(1300);
  await page.mouse.wheel(0, -100);
  await assertStop(page, 11);
});
test('LIGHTBOX browse locks story and Escape restores focus', async ({ page }) => {
  await open(page, 9);
  await page.locator('.rb-world:not([hidden]) [data-mem="1"]').click();
  expect((await state(page)).modal).toBe(true);
  await page.mouse.wheel(0, 120);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.rb-lightbox figcaption')).toContainText('3 / 4');
  expect((await state(page)).index).toBe(9);
  await page.keyboard.press('Escape');
  expect((await state(page)).modal).toBe(false);
  await expect(page.locator('.rb-world:not([hidden]) [data-mem="1"]')).toBeFocused();
});
test('HISTORY each stop supports back and forward', async ({ page }) => {
  await open(page);
  await page.keyboard.press('ArrowDown');
  await assertStop(page, 1);
  await page.keyboard.press('ArrowDown');
  await assertStop(page, 2);
  await page.goBack();
  await assertStop(page, 1);
  await page.goForward();
  await assertStop(page, 2);
});
test('LIFE ambient motion holds the same stop', async ({ page }) => {
  await open(page, 3, true);
  const first = await page.screenshot();
  await page.waitForTimeout(1700);
  expect(await page.screenshot()).not.toEqual(first);
  expect((await state(page)).index).toBe(3);
  expect((await state(page)).phase).toBe('IDLE');
});
test('LIFE reduced motion disables ambient life', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 3, true);
  expect(
    await page.evaluate(() => (document.getElementById('home') as any).__rubaru.ambient()),
  ).toBe(false);
});
