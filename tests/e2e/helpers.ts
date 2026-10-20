import { expect, type Page } from '@playwright/test';
export const H = () => (document.getElementById('home') as any).__rubaru;
export async function idle(page: Page) {
  await page.waitForFunction(
    () => (document.getElementById('home') as any).__rubaru?.state() === 'IDLE',
  );
}
export async function open(page: Page, index = 0, ambient = false, url = '/') {
  await page.goto(url);
  await page.waitForFunction(() => !!(document.getElementById('home') as any).__rubaru);
  await page.evaluate(
    ({ index, ambient }) => {
      const h = (document.getElementById('home') as any).__rubaru;
      h.ambient(ambient);
      if (h.index() !== index) h.go(index, { cut: true });
    },
    { index, ambient },
  );
  await idle(page);
  await page.waitForTimeout(300);
}
export async function go(page: Page, index: number) {
  await page.evaluate(
    (i) => (document.getElementById('home') as any).__rubaru.go(i, { cut: true }),
    index,
  );
  await idle(page);
  await page.waitForTimeout(260);
}
export async function state(page: Page) {
  return page.evaluate(() => {
    const h = (document.getElementById('home') as any).__rubaru;
    return {
      index: h.index(),
      phase: h.state(),
      stop: h.stop(),
      owns: h.owns(),
      modal: h.modal(),
      mode: h.mode,
    };
  });
}
// Synthetic inertia callers install Playwright's clock before navigation so runner stalls cannot split a burst.
// Footer tests opt into native CDP scrolling; T1 and horizontal-wheel tests also use native input.
export async function flick(page: Page, sign = 1, decay = 1500, peak = 38, native = false) {
  if (!native) {
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await page.evaluate(
      ({ sign, decay, peak }) => {
        const vp = document.querySelector('.rb-vp')!;
        const samples: number[] = [];
        for (let k = 0; k < 10; k++) samples.push(2 + (peak * (k + 1)) / 10);
        for (let k = 0, n = decay / 16; k < n; k++) {
          const d = peak * Math.exp((-4.2 * k) / n);
          if (d < 0.6) break;
          samples.push(d);
        }
        samples.forEach((d, i) => {
          setTimeout(
            () =>
              vp.dispatchEvent(
                new WheelEvent('wheel', { deltaY: sign * d, bubbles: true, cancelable: true }),
              ),
            i * 16,
          );
        });
      },
      { sign, decay, peak },
    );
    await page.clock.runFor(decay + 176);
    await page.clock.resume();
    return;
  }
  const cdp = await page.context().newCDPSession(page);
  const size = page.viewportSize()!;
  // Send native events on the recorded cadence; do not await compositor acknowledgements
  // between samples, which stretch a 1.4-second gesture into separate gestures under load.
  const pending: Promise<unknown>[] = [];
  const send = async (d: number) => {
    pending.push(
      cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseWheel',
        x: size.width / 2,
        y: size.height / 2,
        deltaX: 0,
        deltaY: sign * d,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 16));
  };
  for (let k = 0; k < 10; k++) await send(2 + (peak * (k + 1)) / 10);
  for (let k = 0, n = decay / 16; k < n; k++) {
    const d = peak * Math.exp((-4.2 * k) / n);
    if (d < 0.6) break;
    await send(d);
  }
  await Promise.all(pending);
  await cdp.detach();
}
export async function swipe(
  page: Page,
  x: number,
  y0: number,
  y1: number,
  dur = 240,
  steps = 10,
  x1 = x,
) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
  for (let k = 1; k <= steps; k++) {
    await page.waitForTimeout(dur / steps);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + ((x1 - x) * k) / steps, y: y0 + ((y1 - y0) * k) / steps }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
export async function assertStop(page: Page, index: number) {
  await idle(page);
  expect((await state(page)).index).toBe(index);
}

/**
 * Stands in for the Worker's same-origin /api/config and /api/availability on the static test
 * servers. The real Worker and Script C are covered by tests/unit/native-registration.test.ts.
 */
export async function stubCounters(page: Page) {
  const tier = (price: number, capacity: number) => ({
    price,
    capacity,
    sold: 0,
    remaining: capacity,
  });
  const year = (label: string, e: number[], r: number[]) => ({
    label,
    early: tier(e[0], e[1]),
    regular: tier(r[0], r[1]),
    earlySoldOut: false,
    soldOut: false,
    open: true,
  });
  await page.route('**/api/config', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, mode: 'closed', googleClientId: null }),
    }),
  );
  await page.route('**/api/availability', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        ok: true,
        event: 'RUBARU: MAITRI',
        updatedAt: new Date().toISOString(),
        deadline: '2026-10-21T23:59:00+05:30',
        years: {
          first: year('First Year', [489, 25], [639, 75]),
          second: year('Second Year', [689, 10], [839, 65]),
        },
      }),
    }),
  );
}
