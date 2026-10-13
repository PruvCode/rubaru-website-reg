import { COLORS, type Theme } from './generated';

export * from './generated';

/**
 * Resolve a colour as the CSS cascade would for `theme`: `var(--name, fallback)` (any nesting), a token name,
 * or a literal colour. Used by canvas rendering, which cannot read CSS custom properties.
 */
export function resolveColor(css: string, theme: Theme): string {
  let v = css.trim();
  for (let guard = 0; guard < 6 && v.startsWith('var('); guard++) {
    const m = /^var\(\s*--([\w-]+)\s*(?:,\s*([\s\S]*))?\)$/.exec(v);
    if (!m) break;
    v = COLORS[theme][m[1]] ?? (m[2] ?? '').trim();
  }
  if (COLORS[theme][v]) return COLORS[theme][v];
  return v || '#000';
}
