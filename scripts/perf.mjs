import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';

let server;
try {
  await fetch('http://127.0.0.1:4321/');
} catch {
  server = spawn(process.execPath, ['scripts/serve.mjs'], { stdio: 'inherit' });
  for (let i = 0; i < 50; i++) {
    try {
      await fetch('http://127.0.0.1:4321/');
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
}
const browser = await chromium.launch();
const results = [];
const systemSession = await browser.newBrowserCDPSession();
const systemInfo = await systemSession.send('SystemInfo.getInfo');
const hardware = {
  browser: browser.version(),
  gpu: systemInfo.gpu.devices,
  renderer: systemInfo.gpu.auxAttributes?.glRenderer,
};
await systemSession.detach();
try {
  for (const reference of [true, false]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(
      'http://127.0.0.1:4321' +
        (reference ? '/_reference/preview/homepage-design-prototype.html' : '/'),
    );
    await page.waitForFunction(() => !!(window.H || document.getElementById('home')?.__rubaru));
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const h = window.H || document.getElementById('home').__rubaru;
      h.ambient(false);
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 3 });
    for (const from of [0, 3, 7, 11]) {
      await page.evaluate(
        (i) => (window.H || document.getElementById('home').__rubaru).go(i, { cut: true }),
        from,
      );
      await page.waitForFunction(
        () => (window.H || document.getElementById('home').__rubaru).state() === 'IDLE',
      );
      const intervals = await page.evaluate(
        () =>
          new Promise((resolve) => {
            const h = window.H || document.getElementById('home').__rubaru;
            const frames = [];
            let prev = performance.now(),
              started = false;
            function frame(t) {
              if (h.state() === 'TRANSITIONING') {
                frames.push(t - prev);
                started = true;
              }
              prev = t;
              if (started && h.state() === 'IDLE') {
                resolve(frames);
                return;
              }
              requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
            h.next();
          }),
      );
      const sorted = intervals.slice(2).sort((a, b) => a - b);
      const percentile = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
      results.push({
        engine: reference ? 'prototype' : 'production',
        transition: from + ' → ' + (from + 1),
        cpuThrottle: 3,
        frames: sorted.length,
        p50: percentile(0.5),
        p90: percentile(0.9),
        p99: percentile(0.99),
        over33: sorted.filter((n) => n > 33).length,
        userAgent: await page.evaluate(() => navigator.userAgent),
      });
      console.log(results.at(-1));
    }
    await page.close();
  }
} finally {
  await browser.close();
  server?.kill();
}
await fs.mkdir('perf-results', { recursive: true });
await fs.writeFile(
  'perf-results/latest.json',
  JSON.stringify(
    {
      measuredAt: new Date().toISOString(),
      hardware,
      viewport: '1440x900',
      method:
        'Chromium CDP 3x CPU throttle; rAF intervals while TRANSITIONING; first two samples excluded; no parallel browser tests',
      results,
    },
    null,
    2,
  ),
);
