import * as v from 'valibot';

const count = v.pipe(v.number(), v.integer(), v.minValue(0));
const Tier = v.object({ price: count, capacity: count, sold: count, remaining: count });
const Year = v.object({
  label: v.string(),
  early: Tier,
  regular: Tier,
  earlySoldOut: v.boolean(),
  soldOut: v.boolean(),
  open: v.boolean(),
});
/** Public inventory from the Apps Script web app (integrations/google-apps-script, doGet). */
export const Counts = v.object({
  ok: v.literal(true),
  updatedAt: v.pipe(v.string(), v.isoTimestamp()),
  years: v.object({ first: Year, second: Year }),
});
export type Counts = v.InferOutput<typeof Counts>;
export type YearKey = keyof Counts['years'];

/**
 * A simple GET: no custom headers and no cookies, so the browser sends no preflight. Apps Script
 * answers /exec with a redirect to script.googleusercontent.com that allows any origin. Returns
 * null when the counters are unreachable or malformed; the Forms still enforce availability.
 */
export async function fetchCounts(url: string, timeoutMs = 10000): Promise<Counts | null> {
  try {
    const response = await fetch(url + '/availability', {
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const parsed = v.safeParse(Counts, await response.json());
    return parsed.success ? parsed.output : null;
  } catch {
    return null;
  }
}
