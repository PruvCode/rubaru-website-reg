#!/usr/bin/env python3
"""Brand fonts → WOFF2 for the site, plus metric overrides for fallback faces (no layout shift when the font swaps in).

    python3 tools/fonts/build.py          (needs fonttools + brotli)

Inputs:  packages/tokens/fonts-src/*.ttf (SIL OFL, see the *-OFL.txt next to them)
Outputs: apps/web/public/fonts/*.woff2, packages/tokens/fonts-src/metrics.json (read by `pnpm tokens`)

The fallback maths follows the approach used by Next.js and fontaine: scale a local system font so that its
average character width matches the brand font (size-adjust), then set ascent/descent/line-gap so line boxes
are identical. Liberation Sans / Serif are metric-compatible with Arial / Times New Roman, which is what the
fallback faces name with local().
"""
import json, pathlib, sys
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'packages/tokens/fonts-src'
OUT = ROOT / 'apps/web/public/fonts'
FALLBACK = {
    'sans': ('Arial', ['/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf']),
    'serif': ('Times New Roman', ['/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf']),
}
# English letter frequencies (with space): the text the site actually sets
FREQ = {' ': 18.3, 'e': 10.2, 't': 7.5, 'a': 6.5, 'o': 6.2, 'n': 5.7, 'i': 5.7, 's': 5.3, 'r': 5.0, 'h': 4.9, 'l': 3.3, 'd': 3.3,
        'u': 2.3, 'c': 2.2, 'm': 2.0, 'f': 1.8, 'w': 1.7, 'g': 1.6, 'y': 1.6, 'p': 1.5, 'b': 1.3, 'v': 0.8, 'k': 0.6, 'x': 0.1, 'j': 0.1, 'q': 0.1, 'z': 0.1}


def avg_width(font: TTFont) -> float:
    cmap, hmtx, upm = font.getBestCmap(), font['hmtx'], font['head'].unitsPerEm
    tot = sum(FREQ.values())
    return sum(hmtx[cmap[ord(ch)]][0] / upm * w for ch, w in FREQ.items()) / tot


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    metrics = {}
    for ttf in sorted(SRC.glob('*.ttf')):
        f = TTFont(ttf)
        f.flavor = 'woff2'
        dst = OUT / (ttf.stem + '.woff2')
        f.save(dst)
        print(f'{ttf.name} {ttf.stat().st_size // 1024} KB → {dst.name} {dst.stat().st_size // 1024} KB')
    for kind, (local, paths) in FALLBACK.items():
        brand = TTFont(SRC / ('InstrumentSans-Regular.ttf' if kind == 'sans' else 'InstrumentSerif-Regular.ttf'))
        fb = TTFont(paths[0])
        size = avg_width(brand) / avg_width(fb)
        upm, hhea = brand['head'].unitsPerEm, brand['hhea']
        pct = lambda v: round(100 * v / (upm * size), 2)
        metrics[kind] = {'local': local, 'sizeAdjust': round(100 * size, 2), 'ascent': pct(hhea.ascent), 'descent': pct(abs(hhea.descent)), 'lineGap': pct(hhea.lineGap)}
    (SRC / 'metrics.json').write_text(json.dumps(metrics, indent=2) + '\n')
    print(json.dumps(metrics))


if __name__ == '__main__':
    sys.exit(main())
