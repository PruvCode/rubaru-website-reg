/* ── 01 core: palette fallbacks, SVG string helpers, icons ───────────────────────── */
export const HEX = {
  'forest-950': '#061d18', 'forest-900': '#082a22', 'forest-800': '#0b352b', 'forest-700': '#134236',
  'forest-600': '#2c6353', 'forest-400': '#6a9486', 'forest-200': '#b5cbc2', 'forest-100': '#dbe6df',
  'cream-50': '#fbf7ee', 'cream-100': '#f4e8cf', 'cream-200': '#eadab8', 'cream-300': '#d9c29b',
  'terracotta-700': '#8e3a26', 'terracotta-500': '#b84f37', 'terracotta-300': '#e2987f', 'terracotta-100': '#f4d0c0',
  'mustard-700': '#7f560a', 'mustard-500': '#d79a22', 'mustard-300': '#eec46e', 'mustard-100': '#f8e6b8',
  'skin-1': '#e5b690', 'skin-2': '#c98d63', 'skin-3': '#a2663f', 'skin-4': '#74462b', 'hair-ink': '#1e1612', 'hair-sheen': '#4a352b',
  'cloth-oat': '#e7cfa4', 'cloth-oat-shade': '#cdb083', 'cloth-charcoal': '#26302b', 'cloth-sage': '#7e9c88',
  'cloth-blush': '#e3a68a', 'shade': '#061d1829', 'stranger': '#cbcbb3', 'stranger-dark': '#245446'
};

export const CFG = { hex: false, mono: null, uid: 0 };

/* colour reference: a token name -> var(--name, #fallback); literal colours pass through */
export function col(n) {
  if (CFG.mono && n !== 'none') return CFG.mono;
  if (!n || n === 'none') return 'none';
  if (n.charAt(0) === '#' || n.indexOf('(') > -1) return n;
  if (CFG.hex) return HEX[n] || n;
  return 'var(--' + n + ',' + (HEX[n] || '#000') + ')';
}
