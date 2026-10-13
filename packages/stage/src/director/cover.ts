import { rng } from '@rubaru/art';

/* a cover used by cuts: a grid of squares (pixel language) or a plain fade when motion is reduced */
export function cutCover(w, h, m) {
  let cell = m ? 32 : 48, cols = Math.ceil(w / cell), rows = Math.ceil(h / cell), r = rng(7), out = '';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = (x / cols) * 0.35 + r() * 0.65;
    out += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + (cell + 0.5) + '" height="' + (cell + 0.5) + '" data-t="' + (Math.round(t * 1000) / 1000) + '" style="opacity:0"/>';
  }
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">' + out + '</svg>';
}
