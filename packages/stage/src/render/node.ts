/**
 * Draw nodes: the SVG subset the character and world art is written in, compiled once into a tree that
 * Canvas 2D can replay every frame without touching the DOM.
 *
 * Supported: <g> (transform, opacity, display, clip-path), <path>, <circle>, <ellipse>, <rect rx>, <polyline>,
 * <line>, <polygon>; fill / stroke / stroke-width / linecap / linejoin / dasharray / opacity / fill-opacity /
 * stroke-opacity from the `style` attribute or presentation attributes; url(#id) fills to linear and radial
 * gradients; clip-path to <clipPath> shapes. Unknown elements are skipped (and reported once in dev).
 */
import { type Mat, mat, mul, parseTransform } from './matrix';

export interface Paint {
  /** A CSS colour string, possibly `var(--token,#fallback)` (resolved at draw time for the active theme). */
  color?: string;
  /** A gradient defined in the same markup. */
  grad?: GradientDef;
}

export interface GradientDef {
  kind: 'linear' | 'radial';
  /** Gradient units are userSpaceOnUse when true, else objectBoundingBox. */
  user: boolean;
  x1: number; y1: number; x2: number; y2: number;
  cx: number; cy: number; r: number; fx: number; fy: number;
  stops: Array<{ offset: number; color: string; opacity: number }>;
  m: Mat | null;
}

export interface ShapeNode {
  t: 1;
  path: Path2D;
  /** Bounding box in local units, for objectBoundingBox gradients. */
  box: [number, number, number, number];
  fill: Paint | null;
  stroke: Paint | null;
  sw: number;
  cap: CanvasLineCap;
  join: CanvasLineJoin;
  dash: number[] | null;
  op: number;
  fop: number;
  sop: number;
  m: Mat | null;
  hidden: boolean;
  data: Record<string, string> | null;
}

export interface GroupNode {
  t: 0;
  kids: DrawNode[];
  m: Mat | null;
  op: number;
  hidden: boolean;
  clip: Path2D | null;
  clipM: Mat | null;
  data: Record<string, string> | null;
  /** Live state written by the runtime (puppet joints, animated groups). Takes precedence over `m` / `op` / `hidden`. */
  live: LiveState | null;
}

export interface LiveState {
  m: Mat | null;
  op: number;
  hidden: boolean;
  /** Replaces the children (faces, held props). */
  kids: DrawNode[] | null;
  /** Extra transform after the node's own (used for blinks and head flips). */
  post: Mat | null;
}

export type DrawNode = ShapeNode | GroupNode;

export function live(): LiveState {
  return { m: null, op: 1, hidden: false, kids: null, post: null };
}

interface Ctx {
  defs: Map<string, Element>;
  grads: Map<string, GradientDef | null>;
  clips: Map<string, Path2D | null>;
  warn: Set<string>;
  hooks: CompileHooks | null;
}

export interface CompileHooks {
  /** Record which node each element became (for live mirroring). */
  map?: Map<Element, DrawNode>;
  /** Substitute a node for an element (e.g. a live puppet); return undefined to compile normally. */
  replace?: (el: Element) => DrawNode | null | undefined;
}

const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
const nums = (s: string | null): number[] => (s ? (s.match(NUM) || []).map(Number) : []);
const num = (e: Element, a: string, d = 0): number => {
  const v = e.getAttribute(a);
  if (v == null || v === '') return d;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : d;
};

/** Inline style plus presentation attributes, inline style winning. */
export function styleOf(e: Element): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'clip-path', 'visibility']) {
    const v = e.getAttribute(a);
    if (v != null) out[a] = v.trim();
  }
  const st = e.getAttribute('style');
  if (st) {
    for (const decl of st.split(';')) {
      const i = decl.indexOf(':');
      if (i > 0) out[decl.slice(0, i).trim().toLowerCase()] = decl.slice(i + 1).trim();
    }
  }
  return out;
}

function dataOf(e: Element): Record<string, string> | null {
  let d: Record<string, string> | null = null;
  for (const a of Array.from(e.attributes)) if (a.name.startsWith('data-')) (d ||= {})[a.name.slice(5)] = a.value;
  return d;
}

function shapePath(e: Element): { p: Path2D; box: [number, number, number, number] } | null {
  const p = new Path2D();
  switch (e.localName) {
    case 'path': {
      const d = e.getAttribute('d');
      if (!d) return null;
      const q = new Path2D(d);
      const ns = nums(d);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i + 1 < ns.length; i += 2) { x0 = Math.min(x0, ns[i]); x1 = Math.max(x1, ns[i]); y0 = Math.min(y0, ns[i + 1]); y1 = Math.max(y1, ns[i + 1]); }
      return { p: q, box: [x0, y0, x1 - x0 || 1, y1 - y0 || 1] };
    }
    case 'circle': {
      const cx = num(e, 'cx'), cy = num(e, 'cy'), r = num(e, 'r');
      if (r <= 0) return null;
      p.arc(cx, cy, r, 0, Math.PI * 2);
      return { p, box: [cx - r, cy - r, 2 * r, 2 * r] };
    }
    case 'ellipse': {
      const cx = num(e, 'cx'), cy = num(e, 'cy'), rx = num(e, 'rx'), ry = num(e, 'ry');
      if (rx <= 0 || ry <= 0) return null;
      p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      return { p, box: [cx - rx, cy - ry, 2 * rx, 2 * ry] };
    }
    case 'rect': {
      const x = num(e, 'x'), y = num(e, 'y'), w = num(e, 'width'), h = num(e, 'height');
      if (w <= 0 || h <= 0) return null;
      let rx = e.hasAttribute('rx') ? num(e, 'rx') : num(e, 'ry'), ry = e.hasAttribute('ry') ? num(e, 'ry') : rx;
      rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
      if (rx > 0 || ry > 0) {
        p.moveTo(x + rx, y);
        p.lineTo(x + w - rx, y); p.ellipse(x + w - rx, y + ry, rx, ry, 0, -Math.PI / 2, 0);
        p.lineTo(x + w, y + h - ry); p.ellipse(x + w - rx, y + h - ry, rx, ry, 0, 0, Math.PI / 2);
        p.lineTo(x + rx, y + h); p.ellipse(x + rx, y + h - ry, rx, ry, 0, Math.PI / 2, Math.PI);
        p.lineTo(x, y + ry); p.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, Math.PI * 1.5);
        p.closePath();
      } else p.rect(x, y, w, h);
      return { p, box: [x, y, w, h] };
    }
    case 'line': {
      const x1 = num(e, 'x1'), y1 = num(e, 'y1'), x2 = num(e, 'x2'), y2 = num(e, 'y2');
      p.moveTo(x1, y1); p.lineTo(x2, y2);
      return { p, box: [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) || 1, Math.abs(y2 - y1) || 1] };
    }
    case 'polyline':
    case 'polygon': {
      const v = nums(e.getAttribute('points'));
      if (v.length < 4) return null;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i + 1 < v.length; i += 2) {
        if (i) p.lineTo(v[i], v[i + 1]); else p.moveTo(v[i], v[i + 1]);
        x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1]);
      }
      if (e.localName === 'polygon') p.closePath();
      return { p, box: [x0, y0, x1 - x0 || 1, y1 - y0 || 1] };
    }
  }
  return null;
}

function refId(v: string | undefined): string | null {
  if (!v) return null;
  const m = /url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/.exec(v);
  return m ? m[1] : null;
}

function gradient(id: string, c: Ctx): GradientDef | null {
  if (c.grads.has(id)) return c.grads.get(id) ?? null;
  const e = c.defs.get(id);
  let g: GradientDef | null = null;
  if (e && (e.localName === 'linearGradient' || e.localName === 'radialGradient')) {
    const pct = (a: string, d: number): number => {
      const v = e.getAttribute(a);
      if (v == null) return d;
      return v.trim().endsWith('%') ? parseFloat(v) / 100 : parseFloat(v);
    };
    const radial = e.localName === 'radialGradient';
    const cx = pct('cx', 0.5), cy = pct('cy', 0.5);
    g = {
      kind: radial ? 'radial' : 'linear', user: e.getAttribute('gradientUnits') === 'userSpaceOnUse',
      x1: pct('x1', 0), y1: pct('y1', 0), x2: pct('x2', 1), y2: pct('y2', 0),
      cx, cy, r: pct('r', 0.5), fx: pct('fx', cx), fy: pct('fy', cy),
      stops: Array.from(e.querySelectorAll('stop')).map((s) => {
        const st = styleOf(s);
        const off = s.getAttribute('offset') || '0';
        return {
          offset: Math.min(1, Math.max(0, off.endsWith('%') ? parseFloat(off) / 100 : parseFloat(off))),
          color: st['stop-color'] || s.getAttribute('stop-color') || '#000',
          opacity: parseFloat(st['stop-opacity'] ?? s.getAttribute('stop-opacity') ?? '1'),
        };
      }),
      m: parseTransform(e.getAttribute('gradientTransform')),
    };
  }
  c.grads.set(id, g);
  return g;
}

function clipPath(id: string, c: Ctx): Path2D | null {
  if (c.clips.has(id)) return c.clips.get(id) ?? null;
  const e = c.defs.get(id);
  let out: Path2D | null = null;
  if (e && e.localName === 'clipPath') {
    out = new Path2D();
    const add = (el: Element, m: Mat | null) => {
      for (const k of Array.from(el.children)) {
        const km = parseTransform(k.getAttribute('transform'));
        const mm = m && km ? mul(mat(), m, km) : (km || m);
        if (k.localName === 'g') { add(k, mm); continue; }
        const sp = shapePath(k);
        if (sp) out!.addPath(sp.p, mm ? new DOMMatrix(mm) : undefined);
      }
    };
    add(e, null);
  }
  c.clips.set(id, out);
  return out;
}

function paint(v: string | undefined, c: Ctx, dflt: Paint | null): Paint | null {
  if (v == null) return dflt;
  if (v === 'none' || v === 'transparent') return null;
  const id = refId(v);
  if (id) {
    const g = gradient(id, c);
    return g ? { grad: g } : null;
  }
  return { color: v };
}

function compileEl(e: Element, c: Ctx, inherited: Record<string, string>): DrawNode | null {
  const name = e.localName;
  if (c.hooks?.replace) {
    const r = c.hooks.replace(e);
    if (r !== undefined) {
      if (r && c.hooks.map) c.hooks.map.set(e, r);
      return r;
    }
  }
  const n = compileEl0(e, c, inherited);
  if (n && c.hooks?.map) c.hooks.map.set(e, n);
  return n;
}

/** The inherited style an element sees from its ancestors (for recompiling a subtree in place). */
export function inheritedStyle(e: Element, stop: Element | null): Record<string, string> {
  const chain: Element[] = [];
  for (let p = e.parentElement; p && p !== stop; p = p.parentElement) chain.unshift(p);
  const st: Record<string, string> = {};
  for (const a of chain) {
    const own = styleOf(a);
    for (const k of INHERIT) if (own[k] != null) st[k] = own[k];
  }
  return st;
}

const INHERIT = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'fill-opacity', 'stroke-opacity', 'visibility'];

function compileEl0(e: Element, c: Ctx, inherited: Record<string, string>): DrawNode | null {
  const name = e.localName;
  if (name === 'defs' || name === 'clipPath' || name === 'linearGradient' || name === 'radialGradient' || name === 'title' || name === 'desc' || name === 'style') return null;
  const own = styleOf(e);
  const st: Record<string, string> = { ...inherited };
  // inheritable properties flow down; opacity / display / clip-path do not
  for (const k of INHERIT) if (own[k] != null) st[k] = own[k];
  const hidden = own.display === 'none' || st.visibility === 'hidden';
  const op = own.opacity != null ? parseFloat(own.opacity) : 1;
  const m = parseTransform(e.getAttribute('transform'));
  const data = dataOf(e);
  if (name === 'g' || name === 'svg' || name === 'a') {
    const kids: DrawNode[] = [];
    for (const k of Array.from(e.children)) {
      const n = compileEl(k, c, st);
      if (n) kids.push(n);
    }
    const cid = refId(own['clip-path']);
    return { t: 0, kids, m, op: Number.isFinite(op) ? op : 1, hidden, clip: cid ? clipPath(cid, c) : null, clipM: null, data, live: null };
  }
  const sp = shapePath(e);
  if (!sp) {
    if (!['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon'].includes(name) && !c.warn.has(name)) c.warn.add(name);
    return null;
  }
  const dash = st['stroke-dasharray'] && st['stroke-dasharray'] !== 'none' ? nums(st['stroke-dasharray']) : null;
  return {
    t: 1, path: sp.p, box: sp.box,
    fill: paint(st.fill, c, { color: '#000' }),
    stroke: paint(st.stroke, c, null),
    sw: st['stroke-width'] != null ? parseFloat(st['stroke-width']) : 1,
    cap: (st['stroke-linecap'] as CanvasLineCap) || 'butt',
    join: (st['stroke-linejoin'] as CanvasLineJoin) || 'miter',
    dash: dash && dash.length ? dash : null,
    op: Number.isFinite(op) ? op : 1,
    fop: st['fill-opacity'] != null ? parseFloat(st['fill-opacity']) : 1,
    sop: st['stroke-opacity'] != null ? parseFloat(st['stroke-opacity']) : 1,
    m, hidden, data,
  };
}

/** Compile already-parsed SVG elements (from the live DOM or a template) into one group node. */
export function compileElements(els: Element[], defsRoot?: Element | null, hooks?: CompileHooks, inherited: Record<string, string> = {}): GroupNode {
  const defs = new Map<string, Element>();
  const scan = (root: Element) => root.querySelectorAll('[id]').forEach((d) => { defs.set(d.id, d); });
  els.forEach(scan);
  if (defsRoot) scan(defsRoot);
  const c: Ctx = { defs, grads: new Map(), clips: new Map(), warn: new Set(), hooks: hooks || null };
  const kids: DrawNode[] = [];
  for (const e of els) {
    const n = compileEl(e, c, inherited);
    if (n) kids.push(n);
  }
  if (c.warn.size && (globalThis as { __RUBARU_DEV__?: boolean }).__RUBARU_DEV__) console.warn('[stage] unsupported SVG elements skipped:', [...c.warn].join(', '));
  return { t: 0, kids, m: null, op: 1, hidden: false, clip: null, clipM: null, data: null, live: null };
}

/* ── a fast path for the art's own markup ──────────────────────────────────────────────────
   Faces, held props and shadows are compiled while characters move. Going through the HTML parser for each
   (template.innerHTML + DOM walk) costs ~10× more than reading the builders' simple, regular output directly.
   Anything unusual (defs, gradients, clip paths, entities, comments) still takes the DOM route. */

interface LiteEl {
  localName: string;
  attributes: Array<{ name: string; value: string }>;
  children: LiteEl[];
  parentElement: LiteEl | null;
  getAttribute(n: string): string | null;
  hasAttribute(n: string): boolean;
  querySelectorAll(sel: string): LiteEl[];
}

function liteEl(name: string, attrs: Array<{ name: string; value: string }>, parent: LiteEl | null): LiteEl {
  const e: LiteEl = {
    localName: name, attributes: attrs, children: [], parentElement: parent,
    getAttribute(n) { for (const a of attrs) if (a.name === n) return a.value; return null; },
    hasAttribute(n) { return attrs.some((a) => a.name === n); },
    querySelectorAll() { return []; },
  };
  return e;
}

const TAG = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+\s*=\s*"[^"]*")*)\s*(\/?)>/g;
const ATTR = /([\w:-]+)\s*=\s*"([^"]*)"/g;

function liteParse(markup: string): LiteEl[] | null {
  if (/<(?:defs|clipPath|linearGradient|radialGradient|mask|pattern|use|text|!--)|url\(|&/.test(markup)) return null;
  const root = liteEl('svg', [], null);
  let cur = root, last = 0;
  TAG.lastIndex = 0;
  for (let m = TAG.exec(markup); m; m = TAG.exec(markup)) {
    if (markup.slice(last, m.index).trim()) return null; // text content: not ours
    last = TAG.lastIndex;
    if (m[1]) { if (cur.localName !== m[2] || !cur.parentElement) return null; cur = cur.parentElement; continue; }
    const attrs: Array<{ name: string; value: string }> = [];
    ATTR.lastIndex = 0;
    for (let a = ATTR.exec(m[3]); a; a = ATTR.exec(m[3])) attrs.push({ name: a[1], value: a[2] });
    const el = liteEl(m[2], attrs, cur);
    cur.children.push(el);
    if (!m[4]) cur = el;
  }
  if (cur !== root || markup.slice(last).trim()) return null;
  return root.children;
}

let tpl: HTMLTemplateElement | null = null;
const LRU_MAX = 600;
const lru = new Map<string, GroupNode>();

/** Compile an SVG markup fragment (as produced by the art builders). Results are cached by string (LRU). */
export function compileMarkup(markup: string, fresh = false): GroupNode {
  const hit = fresh ? undefined : lru.get(markup);
  if (hit) {
    lru.delete(markup); lru.set(markup, hit);
    return hit;
  }
  let node: GroupNode;
  const lite = liteParse(markup);
  if (lite) node = compileElements(lite as unknown as Element[]);
  else {
    tpl ||= document.createElement('template');
    tpl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg">' + markup + '</svg>';
    const svg = tpl.content.firstElementChild as Element;
    node = compileElements(Array.from(svg.children), svg);
    tpl.innerHTML = '';
  }
  if (fresh) return node;
  lru.set(markup, node);
  if (lru.size > LRU_MAX) lru.delete(lru.keys().next().value as string);
  return node;
}

/** Depth-first search for groups carrying a data attribute (e.g. `j` for data-j joints). */
export function findAll(root: DrawNode, attr: string, out: Map<string, GroupNode> = new Map()): Map<string, GroupNode> {
  if (root.t === 0) {
    const v = root.data?.[attr];
    if (v != null && !out.has(v)) out.set(v, root);
    for (const k of root.kids) findAll(k, attr, out);
  }
  return out;
}
