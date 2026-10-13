/**
 * WorldScene: turns one world's DOM into a cheap-to-animate stack.
 *
 * The prototype animated by mutating SVG every frame, so the browser re-styled, re-painted and re-layerized
 * whole illustration layers each frame (measured: ~100 ms of main-thread work per frame at 4× CPU throttle,
 * <3 ms of it the actual animation math). The scene fixes that without changing a single animation rule:
 *
 *  1. Every SVG in the world is scanned for live elements: anything the world code addresses by a hook
 *     attribute (`data-pup`, `data-loop`, `data-bush`, `data-lx`, `data-ob`, `data-pc`, `data-l`) plus pixel
 *     dissolves (`rect[data-t]`).
 *  2. An SVG without live elements is left alone: the compositor rasterizes it once and the layer only ever
 *     moves by transform / opacity (no paint, no layerize).
 *  3. An SVG with live elements is split, in paint order, into static runs (cloned SVGs, still rendered by the
 *     browser at full fidelity) and live planes (one <canvas> per consecutive run of live elements).
 *     Characters become CanvasPuppets; other live groups are compiled draw trees.
 *  4. The original SVG stays as a detached model. The world code keeps reading and writing it exactly as
 *     before (through the scene-aware q / qa lookups); a MutationObserver mirrors those writes into the draw
 *     trees, and planes are redrawn only when something on them changed.
 */
import { type Mat, mat, mul, parseTransform } from './matrix';
import { CanvasPuppet } from './canvas-puppet';
import { ColorResolver, type DrawStats, drawNode, nodeBounds, resetTransformCache } from './draw';
import { type DrawNode, type GroupNode, type ShapeNode, compileElements, inheritedStyle, styleOf } from './node';

const LIVE_SEL = '[data-pup],[data-loop],[data-ring],[data-a],[data-bush],[data-lx],[data-ob],[data-pc],[data-l]';
const DEF_TAGS = new Set(['defs', 'clipPath', 'linearGradient', 'radialGradient', 'mask', 'pattern', 'filter', 'symbol', 'style']);
const GEOM_ATTRS = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'points', 'x1', 'y1', 'x2', 'y2']);

/** Every CanvasPuppet built for a puppet element, so code holding the element can find its live rig. */
const PUPPETS = new WeakMap<Element, CanvasPuppet>();
export function puppetFor(el: Element): CanvasPuppet | undefined {
  return PUPPETS.get(el);
}

interface PlaneItem {
  el: Element;
  node: DrawNode;
  /** Ancestor transform inside the SVG (user units). */
  M: Mat | null;
  alpha: number;
  hidden: boolean;
}

/**
 * A rigid live element (a prop, a bush, a lamp, a silhouette strip): its own small SVG, rendered by the browser,
 * moved and faded with CSS transform / opacity on the compositor. Changes inside it are copied to its clone.
 */
interface Rigid {
  /** The element in the detached model (what the world code writes to). */
  el: Element;
  /** Its visible clone. */
  clone: Element;
  /** The wrapping <svg> in the document. */
  wrap: SVGSVGElement;
  /** Model element → clone element, for mirroring inner changes. */
  map: Map<Element, Element>;
  /** User units → wrapper-local CSS px (ancestor transforms, viewBox, crop). */
  P: Mat;
  promoted: boolean;
  /** How the copy's ids were renamed. */
  idm: IdMap;
  /** Cropped world-layer wrapper (user units = layer px), as opposed to a full-box copy (cards). */
  world: boolean;
}

/** Clones must not answer the world's lookups (the model does): drop their data-* hooks. */
function stripHooks(root: Element): void {
  for (const e of [root, ...Array.from(root.querySelectorAll('*'))]) {
    for (const a of Array.from(e.attributes)) if (a.name.startsWith('data-')) e.removeAttribute(a.name);
  }
}

/** The definitions (gradients, clip paths …) an element references, transitively. */
function usedDefs(el: Element, defs: Element[]): Element[] {
  const byId = new Map<string, Element>();
  for (const d of defs) { if (d.id) byId.set(d.id, d); d.querySelectorAll('[id]').forEach((x) => byId.set(x.id, x)); }
  const out = new Set<Element>();
  const scan = (root: Element) => {
    const all = [root, ...Array.from(root.querySelectorAll('*'))];
    for (const e of all) for (const a of Array.from(e.attributes)) {
      for (const m of a.value.matchAll(/url\(\s*['"]?#([^'")\s]+)/g)) {
        const d = byId.get(m[1]);
        if (d && !out.has(d)) { out.add(d); scan(d); }
      }
    }
  };
  scan(el);
  return [...out];
}

/** How the SVG's user units map onto its CSS box (viewBox + preserveAspectRatio). */
function viewMap(svg: Element, bw: number, bh: number): Mat {
  const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (vb.length !== 4 || !vb.every(Number.isFinite) || !vb[2] || !vb[3]) return [1, 0, 0, 1, 0, 0];
  const [vx, vy, vw, vh] = vb;
  const par = (svg.getAttribute('preserveAspectRatio') || 'xMidYMid meet').trim();
  const sx = bw / vw, sy = bh / vh;
  if (par.startsWith('none')) return [sx, 0, 0, sy, -vx * sx, -vy * sy];
  const s = par.includes('slice') ? Math.max(sx, sy) : Math.min(sx, sy);
  const ax = par.includes('xMin') ? 0 : par.includes('xMax') ? 1 : 0.5;
  const ay = par.includes('YMin') ? 0 : par.includes('YMax') ? 1 : 0.5;
  return [s, 0, 0, s, (bw - vw * s) * ax - vx * s, (bh - vh * s) * ay - vy * s];
}

/** Where a world-layer plane sits: the layer element it lives in, and the visible part of the world. */
export interface PlaneTrack {
  layer: HTMLElement;
  W: number;
  H: number;
  /** Visible world rect in design px [x, y, w, h]. */
  view: () => [number, number, number, number];
}

const ORIGIN_KW: Record<string, number> = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
function originOf(el: HTMLElement, W: number, H: number): [number, number] {
  const s = (el.style.transformOrigin || '').trim();
  if (!s) return [W / 2, H / 2];
  const p = s.split(/\s+/);
  const one = (v: string | undefined, size: number): number => {
    if (v == null) return size / 2;
    if (v in ORIGIN_KW) return ORIGIN_KW[v] * size;
    if (v.endsWith('%')) return (parseFloat(v) / 100) * size;
    return parseFloat(v) || 0;
  };
  return [one(p[0], W), one(p[1], H)];
}

/** The layer's CSS transform as a matrix from layer px to world px (transform-origin included). */
function layerMatrix(el: HTMLElement, W: number, H: number, out: Mat): Mat {
  out[0] = 1; out[1] = 0; out[2] = 0; out[3] = 1; out[4] = 0; out[5] = 0;
  const t = parseTransform(el.style.transform);
  if (!t) return out;
  const [ox, oy] = originOf(el, W, H);
  // translate(o) · T · translate(−o)
  out[0] = t[0]; out[1] = t[1]; out[2] = t[2]; out[3] = t[3];
  out[4] = t[4] + ox - (t[0] * ox + t[2] * oy);
  out[5] = t[5] + oy - (t[1] * ox + t[3] * oy);
  return out;
}

/** Most backing pixels a tracked plane may use, relative to the visible area at the plane resolution. */
const TRACK_BUDGET = 1.6;
/** How far beyond the visible area a tracked plane keeps content ready (fraction of the view). */
const TRACK_PAD = 0.06;
/** Grid the canvas region snaps to (layer px), so small moves do not reallocate. */
const SNAP = 64;

export class Plane {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null = null;
  readonly items: PlaneItem[] = [];
  readonly puppets: CanvasPuppet[] = [];
  dirty = true;
  /** Pixel dissolve: rects drawn as one batched path while their threshold is below `k`. */
  wash: { rects: Array<[number, number, number, number, number]>; color: string; k: number } | null = null;
  private w = 0;
  private h = 0;
  private res = 0;
  /** Box mode: the SVG's CSS box (measured when first shown). */
  private box: [number, number] | null = null;
  /** Track mode: the allocated region of the layer [x0, y0, x1, y1], and its backing pixels per layer px. */
  private region: [number, number, number, number] | null = null;
  private kpx = 1;
  private zoom = 1;
  private shown = true;
  /** Content bounds in layer px (null = recompute). */
  private content: number[] | null = null;
  private readonly lm: Mat = mat();

  constructor(
    readonly svg: Element,
    private readonly col: ColorResolver,
    private readonly track: PlaneTrack | null,
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'rb-plane';
    this.canvas.setAttribute('aria-hidden', 'true');
    const cls = svg.getAttribute('class');
    if (cls) this.canvas.className += ' ' + cls;
    const s = this.canvas.style;
    s.position = 'absolute';
    s.left = s.top = '0';
    s.pointerEvents = 'none';
    if (track) s.transformOrigin = '0 0';
    else { s.width = '100%'; s.height = '100%'; }
  }

  /** Device pixels per CSS px of the world. Takes effect on the next fit. */
  setResolution(res: number): void {
    if (res !== this.res) { this.res = res; this.w = 0; this.region = null; this.dirty = true; }
  }

  private show(on: boolean): void {
    if (on === this.shown) return;
    this.shown = on;
    this.canvas.style.display = on ? '' : 'none';
  }

  /** What this plane would paint, in layer px. */
  private bounds(): number[] | null {
    if (this.wash) {
      if (this.wash.k <= 0) return null;
      return [0, 0, this.track ? this.track.W : 0, this.track ? this.track.H : 0];
    }
    const out = [Infinity, Infinity, -Infinity, -Infinity];
    const vm = this.track ? viewMap(this.svg, this.track.W, this.track.H) : null;
    const M = mat();
    for (const it of this.items) {
      if (it.hidden || it.alpha <= 0.001) continue;
      const base = vm ? (it.M ? mul(M, vm, it.M) : vm) : (it.M || [1, 0, 0, 1, 0, 0] as Mat);
      nodeBounds(it.node, base, out);
    }
    return out[0] <= out[2] ? out : null;
  }

  /**
   * Make sure the canvas covers what is visible of its content. Box planes measure once. Tracked planes size
   * themselves to (content bounds ∩ visible part of the layer), following the layer's own transform; they keep
   * their allocation while it still fits, so a pan or a small move does not reallocate or redraw.
   */
  fit(): void {
    if (!this.res) return;
    if (!this.track) {
      if (!this.box) {
        const b = [this.canvas.clientWidth, this.canvas.clientHeight];
        if (!(b[0] > 0 && b[1] > 0)) return;
        this.box = [b[0], b[1]];
      }
      const w = Math.max(1, Math.round(this.box[0] * this.res)), h = Math.max(1, Math.round(this.box[1] * this.res));
      if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.canvas.width = w; this.canvas.height = h; this.ctx = null; this.dirty = true; }
      return;
    }
    const T = this.track, M = layerMatrix(T.layer, T.W, T.H, this.lm);
    const det = M[0] * M[3] - M[1] * M[2];
    if (!det) return;
    const [vx, vy, vw, vh] = T.view();
    // the visible world rect, in layer px (inverse of the layer transform), plus a small margin
    const ia = M[3] / det, ib = -M[1] / det, ic = -M[2] / det, id = M[0] / det;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 4; i++) {
      const px = i & 1 ? vx + vw : vx, py = i & 2 ? vy + vh : vy;
      const dx = px - M[4], dy = py - M[5], lx = ia * dx + ic * dy, ly = ib * dx + id * dy;
      if (lx < x0) x0 = lx; if (lx > x1) x1 = lx; if (ly < y0) y0 = ly; if (ly > y1) y1 = ly;
    }
    const pad = TRACK_PAD * Math.max(x1 - x0, y1 - y0);
    x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    if (this.needsDraw() || !this.content) this.content = this.bounds() || [0, 0, -1, -1];
    const C = this.content;
    const n0 = Math.max(x0, C[0]), n1 = Math.max(y0, C[1]), n2 = Math.min(x1, C[2]), n3 = Math.min(y1, C[3]);
    if (n0 >= n2 || n1 >= n3) { this.show(false); return; }
    this.show(true);
    const zoom = Math.min(2.5, Math.max(0.75, Math.sqrt(Math.abs(det))));
    const R = this.region;
    const fits = R && n0 >= R[0] && n1 >= R[1] && n2 <= R[2] && n3 <= R[3];
    const tight = R && (R[2] - R[0]) * (R[3] - R[1]) <= 2.5 * (n2 - n0 + SNAP) * (n3 - n1 + SNAP);
    if (fits && tight && this.w && Math.abs(zoom / this.zoom - 1) < 0.18) return;
    const reg: [number, number, number, number] = [
      Math.floor((n0 - SNAP / 2) / SNAP) * SNAP, Math.floor((n1 - SNAP / 2) / SNAP) * SNAP,
      Math.ceil((n2 + SNAP / 2) / SNAP) * SNAP, Math.ceil((n3 + SNAP / 2) / SNAP) * SNAP,
    ];
    let k = this.res * zoom;
    const budget = TRACK_BUDGET * vw * vh * this.res * this.res;
    const px = (reg[2] - reg[0]) * (reg[3] - reg[1]) * k * k;
    if (px > budget) k *= Math.sqrt(budget / px);
    const w = Math.max(1, Math.round((reg[2] - reg[0]) * k)), h = Math.max(1, Math.round((reg[3] - reg[1]) * k));
    const s = this.canvas.style;
    s.width = reg[2] - reg[0] + 'px';
    s.height = reg[3] - reg[1] + 'px';
    s.transform = 'translate(' + reg[0] + 'px,' + reg[1] + 'px)';
    if (w !== this.w || h !== this.h) { this.canvas.width = w; this.canvas.height = h; this.ctx = null; }
    this.w = w; this.h = h; this.region = reg; this.zoom = zoom; this.kpx = k;
    this.dirty = true;
  }

  get pixels(): number {
    return this.shown ? this.w * this.h : 0;
  }

  /** Free the backing store (the world is not on screen). */
  release(): void {
    this.canvas.width = this.canvas.height = 0;
    this.w = this.h = this.res = 0;
    this.region = null;
    this.content = null;
    this.ctx = null;
    this.dirty = true;
  }

  /** Box planes re-measure on the next fit (after a resize). */
  remeasure(): void {
    if (!this.track) { this.box = null; this.w = 0; }
    else this.region = null;
  }

  needsDraw(): boolean {
    if (this.dirty) return true;
    for (const p of this.puppets) if (p.dirty) return true;
    return false;
  }

  draw(stats?: DrawStats): void {
    if (!this.res || !this.w || !this.shown) return;
    const ctx = (this.ctx ||= this.canvas.getContext('2d'));
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.w, this.h);
    resetTransformCache();
    // base: device px ← CSS px of the canvas ← SVG user units
    let base: Mat;
    if (this.track && this.region) {
      const k = this.kpx, R = this.region;
      base = mul(mat(), [k, 0, 0, k, -R[0] * k, -R[1] * k], viewMap(this.svg, this.track.W, this.track.H));
    } else {
      const box = this.box as [number, number];
      base = mul(mat(), [this.res, 0, 0, this.res, 0, 0], viewMap(this.svg, box[0], box[1]));
    }
    if (this.wash) {
      const W = this.wash;
      if (W.k > 0) {
        ctx.setTransform(base[0], base[1], base[2], base[3], base[4], base[5]);
        resetTransformCache();
        const p = new Path2D();
        for (const r of W.rects) if (r[4] < W.k) p.rect(r[0], r[1], r[2], r[3]);
        ctx.fillStyle = this.col.get(W.color);
        ctx.fill(p);
      }
    }
    const M = mat();
    for (const it of this.items) {
      if (it.hidden) continue;
      drawNode(ctx, it.node, it.M ? mul(M, base, it.M) : base, it.alpha, this.col, stats);
    }
    this.dirty = false;
    for (const p of this.puppets) p.dirty = false;
  }
}

/** Shallow clone of `el` (attributes only). */
function shallow(el: Element): Element {
  return el.cloneNode(false) as Element;
}

let cloneSeq = 0;
/** How the ids of one cloned copy were renamed (so later changes mirrored into it can be renamed the same way). */
interface IdMap {
  tag: string;
  ids: Map<string, string>;
}
const URL_REF = /url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g;
function fixValue(name: string, v: string, ids: Map<string, string>): string {
  if (v.includes('url(')) return v.replace(URL_REF, (m, _q, id) => (ids.has(id) ? 'url(#' + ids.get(id) + ')' : m));
  if ((name === 'href' || name === 'xlink:href') && v.startsWith('#') && ids.has(v.slice(1))) return '#' + ids.get(v.slice(1));
  return v;
}
/** Suffix every id under `root` with the copy's tag and rewrite the references to them. */
function retag(root: Element, idm: IdMap): void {
  const all = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const e of all) {
    if (!e.id) continue;
    // the same model id always maps to the same copy id (the replaced children are gone by then)
    const n = e.id + idm.tag;
    idm.ids.set(e.id, n);
    e.id = n;
  }
  if (!idm.ids.size) return;
  for (const e of all) for (const a of Array.from(e.attributes)) {
    if (a.name === 'id') continue;
    const v = fixValue(a.name, a.value, idm.ids);
    if (v !== a.value) e.setAttribute(a.name, v);
  }
}
/**
 * Give every id in a cloned copy a unique suffix and rewrite the references. Copies of one world SVG would
 * otherwise repeat its ids, and `url(#id)` resolves to the first match in the document, which may sit in a
 * hidden world (Firefox does not paint gradients or clip paths defined inside display:none).
 */
function uniquifyIds(root: Element): IdMap {
  const idm: IdMap = { tag: '-r' + ++cloneSeq, ids: new Map() };
  const seen = new Set<string>();
  // pass 1: rename; a repeated id inside the copy is dropped (it is a duplicate of a hoisted def)
  for (const e of Array.from(root.querySelectorAll('[id]'))) {
    if (seen.has(e.id)) { e.removeAttribute('id'); continue; }
    seen.add(e.id);
    const n = e.id + idm.tag;
    idm.ids.set(e.id, n);
    e.id = n;
  }
  if (idm.ids.size) for (const e of Array.from(root.querySelectorAll('*'))) for (const a of Array.from(e.attributes)) {
    if (a.name === 'id') continue;
    const v = fixValue(a.name, a.value, idm.ids);
    if (v !== a.value) e.setAttribute(a.name, v);
  }
  return idm;
}

export interface SceneOptions {
  /** Design size of the world (CSS px before the cover-fit scale). */
  width: number;
  height: number;
  /** Selectors of hook elements that are NOT animated (kept static to save canvas work). */
  staticHooks?: string[];
  /** Overflow margin for world-layer planes, as a fraction of the world width. */
  margin?: number;
}

export class WorldScene {
  readonly planes: Plane[] = [];
  readonly models: Element[] = [];
  readonly pups: Record<string, CanvasPuppet> = {};
  private readonly modelRoots = new Set<Node>();
  private readonly nodeOf = new Map<Element, DrawNode>();
  private readonly planeOf = new WeakMap<Element, Plane>();
  private readonly itemOf = new Map<Element, PlaneItem>();
  private readonly washOf = new Map<Element, Plane>();
  private readonly rigidOf = new WeakMap<Element, Rigid>();
  readonly rigids: Rigid[] = [];
  private observer: MutationObserver;
  private domObserver: MutationObserver;
  private qCache = new Map<string, Element>();
  private qaCache = new Map<string, Element[]>();
  readonly col: ColorResolver;
  private res = 0;
  /** Static elements the world code mutated (a missing hook); reported once in development. */
  private strays = new Set<string>();
  stats: DrawStats = { shapes: 0 };

  constructor(readonly root: HTMLElement, private readonly opts: SceneOptions) {
    this.view = [0, 0, opts.width, opts.height];
    this.col = new ColorResolver();
    this.col.setTheme(root.getAttribute('data-theme'));
    this.observer = new MutationObserver((recs) => this.apply(recs));
    this.domObserver = new MutationObserver(() => this.invalidate());
    const svgs = Array.from(root.querySelectorAll('svg')).filter((s) => !s.parentElement?.closest('svg'));
    for (const svg of svgs) this.prepare(svg);
    this.domObserver.observe(root, { childList: true, subtree: true });
    (root as unknown as { __scene: WorldScene }).__scene = this;
    (root as unknown as { __pups: Record<string, CanvasPuppet> }).__pups = this.pups;
  }

  /* ── lookups that see through the split ─────────────────────────────────────────────── */

  private live(el: Element | null | undefined): boolean {
    return !!el && (el.isConnected || this.modelRoots.has(el.getRootNode()));
  }

  /** querySelector over the world and its models, cached while the result stays attached. */
  q(sel: string): Element | null {
    const hit = this.qCache.get(sel);
    if (hit && this.live(hit)) return hit;
    let el: Element | null = this.root.querySelector(sel);
    if (!el) for (const m of this.models) { el = m.matches(sel) ? m : m.querySelector(sel); if (el) break; }
    if (el) this.qCache.set(sel, el);
    return el;
  }

  /** querySelectorAll over the world and its models (document order: DOM first, then models). */
  qa(sel: string): Element[] {
    const hit = this.qaCache.get(sel);
    if (hit) return hit;
    const out = Array.from(this.root.querySelectorAll(sel));
    for (const m of this.models) out.push(...Array.from(m.querySelectorAll(sel)));
    this.qaCache.set(sel, out);
    return out;
  }

  invalidate(): void {
    this.qCache.clear();
    this.qaCache.clear();
  }

  /* ── splitting ──────────────────────────────────────────────────────────────────────── */

  private prepare(svg: Element): void {
    const rects = svg.querySelectorAll(':scope > rect[data-t]');
    if (rects.length && rects.length === svg.children.length) { this.prepareWash(svg, Array.from(rects)); return; }
    const all = Array.from(svg.querySelectorAll(LIVE_SEL));
    const stat = this.opts.staticHooks?.length ? this.opts.staticHooks.join(',') : null;
    const liveSet = new Set<Element>();
    for (const e of all) {
      if (stat && e.matches(stat)) continue;
      let outer = true;
      for (let p = e.parentElement; p && p !== svg; p = p.parentElement) if (liveSet.has(p)) { outer = false; break; }
      if (outer) liveSet.add(e);
    }
    if (!liveSet.size) return;
    const hasLive = (e: Element): boolean => { for (const l of liveSet) if (e.contains(l)) return true; return false; };
    /* S: static run (stays browser-rendered) · P: contains a character (canvas plane) · R: rigid live element (own layer) */
    type Tok = { kind: 'S' | 'P' | 'R'; el: Element };
    const toks: Tok[] = [];
    const walk = (parent: Element) => {
      for (const c of Array.from(parent.children)) {
        if (DEF_TAGS.has(c.localName)) continue;
        if (liveSet.has(c)) toks.push({ kind: c.matches('[data-pup]') || c.querySelector('[data-pup]') ? 'P' : 'R', el: c });
        else if (c.children.length && hasLive(c)) walk(c);
        else toks.push({ kind: 'S', el: c });
      }
    };
    walk(svg);
    const defs = Array.from(svg.querySelectorAll(Array.from(DEF_TAGS).join(','))).filter((d) => !d.parentElement?.closest(Array.from(DEF_TAGS).join(',')));
    const parent = svg.parentNode as Element;
    const anchor = svg.nextSibling;
    const track = this.trackFor(svg);
    const out: Element[] = [];
    let i = 0;
    while (i < toks.length) {
      const kind = toks[i].kind;
      let j = i + 1;
      if (kind !== 'R') while (j < toks.length && toks[j].kind === kind) j++;
      const run = toks.slice(i, j).map((t) => t.el);
      out.push(kind === 'S' ? this.staticRun(svg, run, defs) : kind === 'P' ? this.livePlane(svg, run, track).canvas : this.rigid(svg, run[0], defs, track));
      i = j;
    }
    svg.remove();
    for (const e of out) parent.insertBefore(e, anchor);
    this.models.push(svg);
    this.modelRoots.add(svg);
    this.observer.observe(svg, { subtree: true, attributes: true, childList: true });
  }

  private staticRun(svg: Element, run: Element[], defs: Element[]): Element {
    const copy = shallow(svg);
    // definitions used by the run, hoisted (the ones inside the run come along with it)
    const hoist = defs.filter((d) => !run.some((e) => e === d || e.contains(d)));
    if (hoist.length) {
      const d = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      for (const x of hoist) d.appendChild(x.cloneNode(true));
      copy.appendChild(d);
    }
    const made = new Map<Element, Element>([[svg, copy]]);
    const ensure = (e: Element): Element => {
      let c = made.get(e);
      if (c) return c;
      c = shallow(e);
      ensure(e.parentElement as Element).appendChild(c);
      made.set(e, c);
      return c;
    };
    for (const e of run) ensure(e.parentElement as Element).appendChild(e.cloneNode(true));
    uniquifyIds(copy);
    return copy;
  }

  /** A rigid live element in its own SVG: ancestors cloned shallowly (their transforms and styles still apply). */
  private rigid(svg: Element, el: Element, defs: Element[], track: PlaneTrack | null): Element {
    const wrap = shallow(svg) as SVGSVGElement;
    wrap.setAttribute('data-rigid', el.getAttribute('data-l') || el.getAttribute('data-ob') || el.getAttribute('data-bush') || el.getAttribute('data-lx') || '1');
    const used = usedDefs(el, defs).filter((d) => !el.contains(d));
    if (used.length) {
      const d = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      for (const x of used) d.appendChild(x.cloneNode(true));
      wrap.appendChild(d);
    }
    let parent: Element = wrap;
    const chain: Element[] = [];
    for (let p = el.parentElement; p && p !== svg; p = p.parentElement) chain.unshift(p);
    for (const a of chain) { const c = shallow(a); parent.appendChild(c); parent = c; }
    const clone = el.cloneNode(true) as Element;
    parent.appendChild(clone);
    const map = new Map<Element, Element>();
    const pair = (m: Element, c: Element) => { map.set(m, c); for (let i = 0; i < m.children.length; i++) pair(m.children[i], c.children[i]); };
    pair(el, clone);
    stripHooks(clone);
    const idm = uniquifyIds(wrap);
    const M = this.ancestorMatrix(el, svg) || mat();
    let P: Mat;
    if (track) {
      // crop the wrapper to the content (world layers are mostly empty space around a prop)
      const content = compileElements([clone], svg, undefined, inheritedStyle(el, svg)).kids[0];
      const b = [Infinity, Infinity, -Infinity, -Infinity];
      if (content) { const n = { ...content, m: null }; nodeBounds(n as DrawNode, M, b); }
      if (!(b[0] <= b[2])) { b[0] = 0; b[1] = 0; b[2] = track.W; b[3] = track.H; }
      const pad = 24, x = Math.floor(b[0] - pad), y = Math.floor(b[1] - pad), w = Math.ceil(b[2] - b[0] + 2 * pad), h = Math.ceil(b[3] - b[1] + 2 * pad);
      wrap.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
      wrap.setAttribute('width', String(w));
      wrap.setAttribute('height', String(h));
      const st = wrap.style;
      st.left = x + 'px'; st.top = y + 'px'; st.width = w + 'px'; st.height = h + 'px';
      P = mul(mat(), [1, 0, 0, 1, -x, -y], M);
    } else {
      P = M; // composed with the viewBox map when first transformed (the box is measured then)
    }
    wrap.style.transformOrigin = '0 0';
    const rig: Rigid = { el, clone, wrap, map, P, promoted: false, world: !!track, idm };
    // the root's own transform / opacity / display live on the wrapper (compositor properties)
    clone.removeAttribute('transform');
    this.syncRootStyle(rig);
    this.applyOwn(rig, !!track);
    for (const m of map.keys()) this.rigidOf.set(m, rig);
    this.rigids.push(rig);
    return wrap;
  }

  /** Copy the root's style to the clone, minus what the wrapper carries. */
  private syncRootStyle(rig: Rigid): void {
    const st = rig.el.getAttribute('style');
    const kept = (st || '').split(';').filter((d) => d.trim() && !/^\s*(transform|opacity|display)\s*:/i.test(d)).join(';');
    if (kept) rig.clone.setAttribute('style', kept); else rig.clone.removeAttribute('style');
    rig.clone.removeAttribute('opacity');
  }

  /** The root's own transform, opacity and display → the wrapper's CSS. */
  private applyOwn(rig: Rigid, world: boolean): void {
    const el = rig.el as SVGElement, st = styleOf(el);
    const css = el.style?.transform;
    const m = css && css !== 'none' ? parseTransform(css) : parseTransform(el.getAttribute('transform'));
    const ws = rig.wrap.style;
    if (m) {
      let P = rig.P;
      if (!world) {
        const bw = rig.wrap.clientWidth, bh = rig.wrap.clientHeight;
        if (bw && bh) P = mul(mat(), viewMap(rig.wrap, bw, bh), P);
      }
      // X = P · m · P⁻¹ (the element's transform, expressed on the wrapper box)
      const det = P[0] * P[3] - P[1] * P[2] || 1;
      const inv: Mat = [P[3] / det, -P[1] / det, -P[2] / det, P[0] / det, (P[2] * P[5] - P[3] * P[4]) / det, (P[1] * P[4] - P[0] * P[5]) / det];
      const X = mul(mat(), mul(mat(), P, m), inv);
      ws.transform = 'matrix(' + X.map((v) => Math.round(v * 10000) / 10000).join(',') + ')';
    } else if (ws.transform) ws.transform = '';
    const op = st.opacity != null ? parseFloat(st.opacity) : 1;
    ws.opacity = Number.isFinite(op) && op < 1 ? String(op) : '';
    ws.display = st.display === 'none' ? 'none' : '';
  }

  private mirrorRigid(rig: Rigid, el: Element, r: MutationRecord): void {
    if (!rig.promoted) { rig.promoted = true; rig.wrap.style.willChange = 'transform, opacity'; }
    const world = rig.world;
    if (el === rig.el && r.type === 'attributes') {
      if (r.attributeName === 'transform' || r.attributeName === 'style' || r.attributeName === 'opacity' || r.attributeName === 'display') {
        if (r.attributeName === 'style') this.syncRootStyle(rig);
        this.applyOwn(rig, world);
        return;
      }
    }
    const c = rig.map.get(el);
    if (!c) return;
    if (r.type === 'attributes' && r.attributeName) {
      if (r.attributeName.startsWith('data-')) return;
      const n = r.attributeName, v = el.getAttribute(n);
      if (v == null) c.removeAttribute(n);
      else c.setAttribute(n, n === 'id' ? v + rig.idm.tag : fixValue(n, v, rig.idm.ids));
      return;
    }
    if (r.type === 'childList') {
      for (const k of Array.from(c.children)) rig.map.forEach((cv, mk) => { if (cv === k || k.contains(cv)) rig.map.delete(mk); });
      c.replaceChildren(...Array.from(el.children).map((k) => { const n = k.cloneNode(true) as Element; stripHooks(n); retag(n, rig.idm); return n; }));
      const pair = (m: Element, cc: Element) => { rig.map.set(m, cc); this.rigidOf.set(m, rig); for (let i = 0; i < m.children.length; i++) pair(m.children[i], cc.children[i]); };
      for (let i = 0; i < el.children.length; i++) pair(el.children[i], c.children[i]);
      this.invalidate();
    }
  }

  /** World layers (a full-size SVG directly in a .rb-layer) get tracked planes; anything else covers its own box. */
  private trackFor(svg: Element): PlaneTrack | null {
    const parent = svg.parentElement;
    if (!parent || !parent.classList.contains('rb-layer') || svg.getAttribute('width') !== String(this.opts.width)) return null;
    return { layer: parent, W: this.opts.width, H: this.opts.height, view: () => this.view };
  }

  private livePlane(svg: Element, run: Element[], track: PlaneTrack | null): Plane {
    const plane = new Plane(svg, this.col, track);
    for (const el of run) {
      const M = this.ancestorMatrix(el, svg);
      let alpha = 1, hidden = false;
      for (let p = el.parentElement; p && p !== svg; p = p.parentElement) {
        const st = styleOf(p);
        if (st.opacity != null) alpha *= parseFloat(st.opacity);
        if (st.display === 'none') hidden = true;
      }
      const node = compileElements([el], svg, {
        map: this.nodeOf,
        replace: (e) => {
          if (e.hasAttribute('data-pup')) {
            const pup = new CanvasPuppet(e);
            PUPPETS.set(e, pup);
            plane.puppets.push(pup);
            if (!e.parentElement?.closest('[data-loop]') && pup.id) this.pups[pup.id] = pup;
            return pup.root;
          }
          return undefined;
        },
      }, inheritedStyle(el, svg)).kids[0];
      if (!node) continue;
      const item: PlaneItem = { el, node, M, alpha, hidden };
      plane.items.push(item);
      this.itemOf.set(el, item);
      el.querySelectorAll('*').forEach((d) => this.planeOf.set(d, plane));
      this.planeOf.set(el, plane);
    }
    this.planes.push(plane);
    return plane;
  }

  private prepareWash(svg: Element, rects: Element[]): void {
    const plane = new Plane(svg, this.col, this.trackFor(svg));
    plane.wash = {
      rects: rects.map((r) => [+(r.getAttribute('x') || 0), +(r.getAttribute('y') || 0), +(r.getAttribute('width') || 0), +(r.getAttribute('height') || 0), +(r.getAttribute('data-t') || 0)]),
      color: styleOf(rects[0]).fill || '#000',
      k: 0,
    };
    const host = svg.parentNode as Element;
    host.replaceChild(plane.canvas, svg);
    this.washOf.set(host, plane);
    this.models.push(svg);
    this.modelRoots.add(svg);
    this.planes.push(plane);
  }

  /** Fast path for pixel dissolves: returns false when `host` is not a wash this scene owns. */
  dissolve(host: Element, k: number): boolean {
    const p = this.washOf.get(host);
    if (!p || !p.wash) return false;
    const kk = Math.max(0, k);
    if (p.wash.k !== kk) { p.wash.k = kk; p.dirty = true; }
    return true;
  }

  private ancestorMatrix(el: Element, svg: Element): Mat | null {
    let M: Mat | null = null;
    const chain: Element[] = [];
    for (let p = el.parentElement; p && p !== svg; p = p.parentElement) chain.unshift(p);
    for (const p of chain) {
      const m = parseTransform(p.getAttribute('transform'));
      if (m) M = M ? mul(M, M, m) : m;
    }
    return M;
  }

  /* ── mirroring the model into the draw trees ─────────────────────────────────────────── */

  private apply(recs: MutationRecord[]): void {
    for (const r of recs) {
      const el = r.target as Element;
      const rig = this.rigidOf.get(el);
      if (rig) { this.mirrorRigid(rig, el, r); continue; }
      const plane = this.planeOf.get(el);
      if (!plane) {
        if ((globalThis as { __RUBARU_DEV__?: boolean }).__RUBARU_DEV__) {
          const k = el.localName + (el.getAttribute('data-l') ? '[data-l=' + el.getAttribute('data-l') + ']' : '') + ' ' + r.type + ':' + (r.attributeName || '');
          if (!this.strays.has(k)) { this.strays.add(k); console.warn('[stage] a static element was animated (add a hook attribute):', k, el); }
        }
        continue;
      }
      plane.dirty = true;
      if (r.type === 'childList') { this.reconcile(el, plane); continue; }
      const node = this.nodeOf.get(el);
      if (!node) continue;
      this.refresh(el, node, r.attributeName);
    }
  }

  private refresh(el: Element, node: DrawNode, attr: string | null): void {
    if (attr === 'transform' || attr === 'style') {
      const css = (el as SVGElement).style?.transform;
      node.m = css && css !== 'none' ? parseTransform(css) : parseTransform(el.getAttribute('transform'));
    }
    if (attr === 'style' || attr === 'opacity' || attr === 'display' || attr === 'fill' || attr === 'stroke') {
      const st = styleOf(el);
      const op = st.opacity != null ? parseFloat(st.opacity) : 1;
      node.op = Number.isFinite(op) ? op : 1;
      node.hidden = st.display === 'none';
      if (node.t === 1) {
        const s = node as ShapeNode;
        if (st.fill != null) s.fill = st.fill === 'none' ? null : { color: st.fill };
        if (st.stroke != null) s.stroke = st.stroke === 'none' ? null : { color: st.stroke };
      }
    }
    if (attr && GEOM_ATTRS.has(attr) && node.t === 1) {
      const fresh = compileElements([el]).kids[0];
      if (fresh && fresh.t === 1) { (node as ShapeNode).path = fresh.path; (node as ShapeNode).box = fresh.box; }
    }
  }

  /** Children changed (innerHTML, appendChild re-ordering): reuse compiled nodes, compile only new elements. */
  private reconcile(el: Element, plane: Plane): void {
    const g = this.nodeOf.get(el);
    if (!g || g.t !== 0) return;
    const kids: DrawNode[] = [];
    for (const c of Array.from(el.children)) {
      let n = this.nodeOf.get(c);
      if (!n) {
        n = compileElements([c], this.models.find((m) => m.contains(el)) || null, { map: this.nodeOf }, inheritedStyle(c, null)).kids[0];
        c.querySelectorAll('*').forEach((d) => this.planeOf.set(d, plane));
        this.planeOf.set(c, plane);
      }
      if (n) kids.push(n);
    }
    (g as GroupNode).kids = kids;
    this.invalidate();
  }

  /* ── drawing ───────────────────────────────────────────────────────────────────────── */

  setResolution(res: number): void {
    this.res = res;
    for (const p of this.planes) p.setResolution(res);
  }

  /** The visible part of the world in design px (cover-fit crops it). */
  private view: [number, number, number, number] = [0, 0, 0, 0];
  setView(x: number, y: number, w: number, h: number): void {
    this.view = [x, y, w, h];
    for (const p of this.planes) p.remeasure();
  }

  release(): void {
    this.res = 0;
    for (const p of this.planes) p.release();
  }

  remeasure(): void {
    for (const p of this.planes) p.remeasure();
  }

  /** Mirror pending writes and redraw the planes that changed. Returns the number of planes drawn. */
  flush(): number {
    this.apply(this.observer.takeRecords());
    if (!this.res) return 0;
    let n = 0;
    for (const p of this.planes) {
      p.fit();
      if (!p.needsDraw()) continue;
      p.draw(this.stats);
      n++;
    }
    return n;
  }

  /** Theme changed on the world root (dusk): semantic colours resolve differently. */
  themeChanged(): void {
    this.col.setTheme(this.root.getAttribute('data-theme'));
    for (const p of this.planes) p.dirty = true;
  }

  get pixels(): number {
    return this.planes.reduce((a, p) => a + p.pixels, 0);
  }

  destroy(): void {
    this.observer.disconnect();
    this.domObserver.disconnect();
  }
}

export function sceneOf(root: Element | null | undefined): WorldScene | undefined {
  return (root as unknown as { __scene?: WorldScene } | null)?.__scene;
}
