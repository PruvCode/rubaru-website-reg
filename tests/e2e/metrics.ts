import type { Page } from '@playwright/test';
export async function observeCLS(page: Page) {
  await page.addInitScript(() => {
    (window as any).__shifts = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as any[]) {
        if (!e.hadRecentInput)
          (window as any).__shifts.push({
            value: e.value,
            time: e.startTime,
            sources: e.sources?.map((s: any) => s.node?.outerHTML?.slice(0, 160)),
          });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
}
export async function readCLS(page: Page) {
  return page.evaluate(() => {
    const shifts = (window as any).__shifts || [];
    let score = 0,
      session = 0,
      start = 0,
      previous = 0;
    for (const s of shifts) {
      if (s.time - previous > 1000 || s.time - start > 5000) {
        session = 0;
        start = s.time;
      }
      session += s.value;
      score = Math.max(score, session);
      previous = s.time;
    }
    return { score, shifts };
  });
}
