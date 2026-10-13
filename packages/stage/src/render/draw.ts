/**
 * Replays draw nodes onto a Canvas 2D context. One setTransform per shape; no save/restore except for clips.
 */
import { type Theme, resolveColor } from '@rubaru/tokens';
import { type Mat, mat, mul } from './matrix';
import type { DrawNode, GradientDef, GroupNode, Paint, ShapeNode } from './node';

/**
 * Resolves `var(--token,#fallback)` colours for the theme a plane is in, from the generated token tables
 * (no getComputedStyle: reading custom properties would force a style recalc in the middle of a frame).
 */
export class ColorResolver {
  private cache = new Map<string, string>();
  private theme: Theme = 'light';

  setTheme(t: string | null | undefined): void {
    const th: Theme = t === 'dark' ? 'dark' : 'light';
    if (th !== this.theme) { this.theme = th; this.cache.clear(); }
  }

  get(css: string): string {
    let v = this.cache.get(css);
    if (v === undefined) { v = resolveColor(css, this.theme); this.cache.set(css, v); }
    return v;
  }
}

const tmp: Mat = mat();
const gradCache = new WeakMap<GradientDef, Map<string, CanvasGradient>>();

function gradientStyle(ctx: CanvasRenderingContext2D, g: GradientDef, s: ShapeNode, col: ColorResolver): CanvasGradient {
  // gradients are built in the shape's local space (the context already carries the shape's transform)
  const [bx, by, bw, bh] = s.box;
  const key = g.user ? 'u' : bx + ',' + by + ',' + bw + ',' + bh;
  let per = gradCache.get(g);
  if (!per) gradCache.set(g, (per = new Map()));
  let cg = per.get(key);
  if (cg) return cg;
  const X = (u: number) => (g.user ? u : bx + u * bw), Y = (v: number) => (g.user ? v : by + v * bh);
  if (g.kind === 'linear') cg = ctx.createLinearGradient(X(g.x1), Y(g.y1), X(g.x2), Y(g.y2));
  else {
    const r = g.user ? g.r : g.r * Math.max(bw, bh);
    cg = ctx.createRadialGradient(X(g.fx), Y(g.fy), 0, X(g.cx), Y(g.cy), r);
  }
  for (const st of g.stops) cg.addColorStop(st.offset, withAlpha(col.get(st.color), st.opacity));
  per.set(key, cg);
  return cg;
}

/** Applies an extra alpha to any CSS colour by letting the canvas parse it (cached). */
const alphaCache = new Map<string, string>();
let probe: CanvasRenderingContext2D | null = null;
export function withAlpha(color: string, a: number): string {
  if (a >= 1) return color;
  const k = color + '|' + a;
  let v = alphaCache.get(k);
  if (v) return v;
  probe ||= document.createElement('canvas').getContext('2d');
  if (!probe) return color;
  probe.fillStyle = '#000';
  probe.fillStyle = color;
  const norm = String(probe.fillStyle);
  let r = 0, g = 0, b = 0, a0 = 1;
  if (norm.startsWith('#')) { r = parseInt(norm.slice(1, 3), 16); g = parseInt(norm.slice(3, 5), 16); b = parseInt(norm.slice(5, 7), 16); }
  else { const m = norm.match(/[\d.]+/g) || []; r = +(m[0] ?? 0); g = +(m[1] ?? 0); b = +(m[2] ?? 0); if (m[3] != null) a0 = +m[3]; }
  v = `rgba(${r},${g},${b},${Math.round(a0 * a * 1000) / 1000})`;
  alphaCache.set(k, v);
  return v;
}

function style(ctx: CanvasRenderingContext2D, p: Paint, s: ShapeNode, col: ColorResolver): string | CanvasGradient {
  return p.grad ? gradientStyle(ctx, p.grad, s, col) : col.get(p.color as string);
}

export interface DrawStats {
  shapes: number;
}

const POOL: Mat[] = Array.from({ length: 48 }, () => mat());

/* The transform last set on the context: shapes in one group share it, so most setTransform calls are skipped. */
const CUR = [NaN, NaN, NaN, NaN, NaN, NaN];
function applyT(ctx: CanvasRenderingContext2D, m: Readonly<Mat>): void {
  if (m[0] !== CUR[0] || m[1] !== CUR[1] || m[2] !== CUR[2] || m[3] !== CUR[3] || m[4] !== CUR[4] || m[5] !== CUR[5]) {
    ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    CUR[0] = m[0]; CUR[1] = m[1]; CUR[2] = m[2]; CUR[3] = m[3]; CUR[4] = m[4]; CUR[5] = m[5];
  }
}

/** Call whenever something else set the context transform (or a new context is used). */
export function resetTransformCache(): void {
  CUR[0] = NaN;
}

/**
 * Draw `node` with the parent transform `M` (device pixels) and alpha `A`.
 * Group matrices come from a per-depth pool, so a frame allocates nothing.
 * `stats` is optional bookkeeping for the performance overlay.
 */
export function drawNode(ctx: CanvasRenderingContext2D, node: DrawNode, M: Readonly<Mat>, A: number, col: ColorResolver, stats?: DrawStats, depth = 0): void {
  if (node.t === 0) {
    drawGroup(ctx, node, M, A, col, stats, depth);
    return;
  }
  if (node.hidden) return;
  const a = A * node.op;
  if (a <= 0.001) return;
  const m = node.m ? mul(tmp, M, node.m) : M;
  applyT(ctx, m);
  if (node.fill) {
    ctx.globalAlpha = a * node.fop;
    ctx.fillStyle = style(ctx, node.fill, node, col);
    ctx.fill(node.path);
  }
  if (node.stroke && node.sw > 0) {
    ctx.globalAlpha = a * node.sop;
    ctx.strokeStyle = style(ctx, node.stroke, node, col);
    ctx.lineWidth = node.sw;
    ctx.lineCap = node.cap;
    ctx.lineJoin = node.join;
    if (node.dash) ctx.setLineDash(node.dash);
    ctx.stroke(node.path);
    if (node.dash) ctx.setLineDash([]);
  }
  if (stats) stats.shapes++;
}

function drawGroup(ctx: CanvasRenderingContext2D, g: GroupNode, M: Readonly<Mat>, A: number, col: ColorResolver, stats: DrawStats | undefined, depth: number): void {
  const L = g.live;
  if (L ? L.hidden : g.hidden) return;
  const a = A * (L ? L.op * g.op : g.op);
  if (a <= 0.001) return;
  const own = L && L.m ? L.m : g.m;
  let m: Readonly<Mat> = M;
  const slot = POOL[depth] || (POOL[depth] = mat());
  if (own) m = mul(slot, M, own);
  if (L && L.post) m = mul(slot, m, L.post);
  const kids = L && L.kids ? L.kids : g.kids;
  if (g.clip) {
    ctx.save();
    ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    ctx.clip(g.clip);
    resetTransformCache();
    for (let i = 0; i < kids.length; i++) drawNode(ctx, kids[i], m, a, col, stats, depth + 1);
    ctx.restore();
    resetTransformCache();
    return;
  }
  for (let i = 0; i < kids.length; i++) drawNode(ctx, kids[i], m, a, col, stats, depth + 1);
}

/* ── bounds: the same traversal as drawing, collecting device-space extents instead of painting ── */

const BPOOL: Mat[] = Array.from({ length: 48 }, () => mat());
const btmp: Mat = mat();

function addBox(out: number[], m: Readonly<Mat>, x: number, y: number, w: number, h: number, pad: number): void {
  const x0 = x - pad, y0 = y - pad, x1 = x + w + pad, y1 = y + h + pad;
  for (let i = 0; i < 4; i++) {
    const px = i & 1 ? x1 : x0, py = i & 2 ? y1 : y0;
    const X = m[0] * px + m[2] * py + m[4], Y = m[1] * px + m[3] * py + m[5];
    if (X < out[0]) out[0] = X;
    if (Y < out[1]) out[1] = Y;
    if (X > out[2]) out[2] = X;
    if (Y > out[3]) out[3] = Y;
  }
}

/**
 * Grow `out` ([x0, y0, x1, y1]) by what `node` would paint under `M`. A superset: path boxes come from
 * their coordinates (control points included) and strokes add half their width.
 */
export function nodeBounds(node: DrawNode, M: Readonly<Mat>, out: number[], depth = 0): void {
  if (node.t === 1) {
    if (node.hidden || node.op <= 0.001) return;
    const m = node.m ? mul(btmp, M, node.m) : M;
    addBox(out, m, node.box[0], node.box[1], node.box[2], node.box[3], node.stroke ? node.sw / 2 + 1 : 1);
    return;
  }
  const L = node.live;
  if (L ? L.hidden : node.hidden) return;
  if ((L ? L.op * node.op : node.op) <= 0.001) return;
  const own = L && L.m ? L.m : node.m;
  let m: Readonly<Mat> = M;
  const slot = BPOOL[depth] || (BPOOL[depth] = mat());
  if (own) m = mul(slot, M, own);
  if (L && L.post) m = mul(slot, m, L.post);
  const kids = L && L.kids ? L.kids : node.kids;
  for (let i = 0; i < kids.length; i++) nodeBounds(kids[i], m, out, depth + 1);
}
