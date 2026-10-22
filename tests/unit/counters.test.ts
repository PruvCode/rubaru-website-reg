// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { fetchCounts } from '../../apps/web/src/lib/counters';

const healthy = () => ({
  ok: true,
  updatedAt: new Date().toISOString(),
  years: Object.fromEntries(
    ['first', 'second'].map((year) => [
      year,
      {
        label: year,
        early: { price: 489, capacity: 25, sold: 21, remaining: 4, salesOpen: false },
        regular: { price: 639, capacity: 75, sold: 1, remaining: 74, salesOpen: true },
        earlySoldOut: true,
        soldOut: false,
        open: true,
      },
    ]),
  ),
});
afterEach(() => vi.unstubAllGlobals());
it('keeps genuine numbers and sales policy separate', async () => {
  const data = healthy();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(data)),
  );
  expect(await fetchCounts('/api')).toEqual(data);
});
it('refuses malformed counts, wrong totals, non-boolean policy and invalid timestamps', async () => {
  for (const change of [
    (d: any) => (d.updatedAt = 'bad'),
    (d: any) => (d.years.first.early.sold = 26),
    (d: any) => (d.years.first.regular.remaining = 75),
    (d: any) => (d.years.first.early.salesOpen = 'false'),
    (d: any) => delete d.years.second,
    (d: any) => (d.years.first.early.price = -1),
  ]) {
    const d = healthy();
    change(d);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(d)),
    );
    expect(await fetchCounts('/api')).toBeNull();
  }
});
it('does not fabricate counts on a failed response or network failure', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('', { status: 503 })),
  );
  expect(await fetchCounts('/api')).toBeNull();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw Error('offline');
    }),
  );
  expect(await fetchCounts('/api')).toBeNull();
});
