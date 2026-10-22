interface Tier {
  price: number;
  capacity: number;
  sold: number;
  remaining: number;
  salesOpen?: boolean;
}
interface Year {
  label: string;
  early: Tier;
  regular: Tier;
  earlySoldOut: boolean;
  soldOut: boolean;
  open: boolean;
}
export interface Counts {
  ok: true;
  updatedAt: string;
  years: { first: Year; second: Year };
}
export type YearKey = keyof Counts['years'];

/** Same-origin signed-backend aggregates only; failures never become invented zeroes. */
export async function fetchCounts(url: string, timeoutMs = 30000): Promise<Counts | null> {
  try {
    const response = await fetch(url + '/availability', {
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (
      data?.ok !== true ||
      typeof data.updatedAt !== 'string' ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(data.updatedAt) ||
      !Number.isFinite(Date.parse(data.updatedAt))
    )
      return null;
    for (const year of ['first', 'second']) {
      const value = data.years?.[year];
      if (
        !value ||
        typeof value.label !== 'string' ||
        ['earlySoldOut', 'soldOut', 'open'].some((key) => typeof value[key] !== 'boolean')
      )
        return null;
      for (const tier of ['early', 'regular']) {
        const c = value[tier];
        if (
          !c ||
          ['price', 'capacity', 'sold', 'remaining'].some(
            (key) => !Number.isInteger(c[key]) || c[key] < 0,
          ) ||
          c.sold > c.capacity ||
          c.remaining !== c.capacity - c.sold ||
          (c.salesOpen !== undefined && typeof c.salesOpen !== 'boolean')
        )
          return null;
      }
    }
    return data;
  } catch {
    return null;
  }
}
