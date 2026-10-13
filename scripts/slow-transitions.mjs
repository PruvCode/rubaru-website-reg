import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';

const out = 'docs/verification/followup';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch();
const report = [];
for (const rate of [1, 4]) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: 'perf-results/timing-videos', size: { width: 1440, height: 900 } },
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.goto('http://127.0.0.1:4322/?quality=high');
  await page.waitForFunction(() => document.getElementById('home').__rubaru);
  await page.evaluate(() => {
    document.getElementById('home').__rubaru.ambient(false);
    return document.fonts.ready;
  });
  for (const from of [5, 6]) {
    await page.evaluate((i) => document.getElementById('home').__rubaru.go(i, { cut: true }), from);
    await page.waitForFunction(() => document.getElementById('home').__rubaru.state() === 'IDLE');
    const result = await page.evaluate(async (from) => {
      const h = document.getElementById('home').__rubaru;
      const start = performance.now();
      const times = [];
      let previous = start;
      h.go(from + 1);
      return await new Promise((resolve) => {
        function frame(now) {
          times.push(now - previous);
          previous = now;
          if (h.state() === 'IDLE') {
            const values = times.slice(2).sort((a, b) => a - b);
            resolve({
              from,
              to: from + 1,
              elapsedMs: performance.now() - start,
              p50: values[Math.floor(values.length * 0.5)],
              p90: values[Math.floor(values.length * 0.9)],
              frames: values.length,
              target: h.index(),
            });
          } else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
    }, from);
    report.push({ cpu: rate, ...result });
    console.log(JSON.stringify(report.at(-1)));
  }
  await context.close();
}
await browser.close();
await fs.writeFile(out + '/timings.json', JSON.stringify(report, null, 2));
