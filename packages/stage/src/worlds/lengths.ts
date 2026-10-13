
/* ── 06 the four worlds ──────────────────────────────────────────────────────────────
   World A · THE GATE (morning, parchment)        beats 01 NEW HERE? · 02 Enter campus
   World B · THE QUAD (day → dusk)                 beats 03 New everything · 04 The senior · 05 Connect
   World C · THE FEST GROUND (night, forest)       beats 06 Explore · 07–08 Events (the live carousel: Freshers Party, Garba Night, next)
   World D · THE STEPS (golden hour, parchment)    beats 09 Belong · 10 Memories · 11 Community · 12 Strangers · 13 Stories (the saved seat)
   Hand-offs: A→B parchment pixel wash · B→C forest + the path line + the two walkers · C→D cream pixel wash + the fresher walking out of the Garba card.
   Only Cast v2 is used. */

export const WORLD_LEN = { gate: 2.4, quad: 4.2, fest: 5.8, steps: 6.6 };

/** Each world's opening theme (the quad turns to dusk on its own; that is set by its update()). */
export const WORLD_THEME: Record<string, 'light' | 'dark'> = { gate: 'light', quad: 'light', fest: 'dark', steps: 'light' };
