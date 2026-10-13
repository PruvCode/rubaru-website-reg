/**
 * CanvasPuppet: the live character rig, drawn on a canvas plane instead of mutating SVG.
 *
 * It is a drop-in for the DOM `Puppet` (same `place / pose / render` contract, same state fields that
 * ambient life and the tracks read), built from the very markup `puppetSVG()` produces, so the art is
 * shared byte-for-byte with the SSR and design-system renders. Every DOM operation of the old renderer
 * has an exact counterpart here: joint transforms → live matrices, display toggles → live.hidden,
 * innerHTML swaps (faces, held props, contact shadows) → compiled sub-trees from an LRU cache,
 * re-parenting the shared head and re-ordering parts → the same moves on the node arrays.
 */
import { CAST, STAGE, col, face2, hashStr, holdMarkup, lifeOffsets, newJointMats, nf, rigOrder, rigSolve, rigXfM } from '@rubaru/art';
import type { CastMember, IdleSpec, Pose } from '@rubaru/art';
import { type Mat, mat, parseTransform } from './matrix';
import { type DrawNode, type GroupNode, type ShapeNode, compileElements, compileMarkup, findAll, live } from './node';

interface Rig {
  node: GroupNode;
  J: Record<string, GroupNode | undefined>;
  ph: GroupNode | null;
  hands: Record<string, Record<string, GroupNode>>;
  pack: Record<string, GroupNode>;
  straps: Record<string, GroupNode>;
  packT: Record<string, GroupNode>;
  st: Record<string, unknown>;
}

interface HeadView {
  node: GroupNode;
  face: GroupNode | null;
}

const NEAREST: Record<string, string[]> = { front: ['three', 'side'], three: ['front', 'side'], side: ['three', 'back', 'front'], back: ['side', 'three'] };
function nearestHead(heads: Record<string, HeadView>, hv: string): string {
  const pref = NEAREST[hv] || [];
  for (const p of pref) if (heads[p]) return p;
  return Object.keys(heads)[0];
}

function L(n: GroupNode | null | undefined): NonNullable<GroupNode['live']> | null {
  if (!n) return null;
  return (n.live ||= live());
}

/** A cache of parsed transform strings (joint transforms repeat a lot while a pose holds). */
const xfCache = new Map<string, Mat | null>();
function xf(s: string): Mat | null {
  let m = xfCache.get(s);
  if (m === undefined) {
    m = parseTransform(s, mat());
    if (xfCache.size > 4000) xfCache.clear();
    xfCache.set(s, m);
  }
  return m;
}

function kidsOf(markup: string): DrawNode[] {
  return markup ? compileMarkup(markup).kids : [];
}

function groupsUnder(n: GroupNode | undefined, attr: string): Record<string, GroupNode> {
  const out: Record<string, GroupNode> = {};
  if (n) findAll(n, attr).forEach((g, k) => { if (g !== n) out[k] = g; });
  return out;
}

/** Move `node` to the end of `arr` (DOM appendChild semantics). */
function append(arr: DrawNode[], node: DrawNode): void {
  const i = arr.indexOf(node);
  if (i >= 0) arr.splice(i, 1);
  arr.push(node);
}

export class CanvasPuppet {
  readonly root: GroupNode;
  readonly id: string;
  readonly ch: string;
  readonly c: CastMember;
  readonly mono: boolean;
  readonly seed: number;
  /** State read by tracks and ambient life (mirrors the DOM Puppet). */
  base: Pose | null = null;
  baseO: Record<string, unknown> | undefined;
  glanceTo: number | null = null;
  idle: IdleSpec | null = null;
  actName: string | null = null;
  S: ReturnType<typeof rigSolve> | null = null;
  _o: number | undefined;
  _t: string | undefined;
  /** Set when anything visible changed; the plane clears it after drawing. */
  dirty = true;

  private rigs: Record<string, Rig> = {};
  private view: string | null = null;
  private head: GroupNode | null;
  private heads: Record<string, HeadView> = {};
  private hst: Record<string, unknown> = {};
  /** Joint matrices, rewritten in place every render. */
  private readonly X = newJointMats();
  private readonly shadows: ShapeNode[] = [shadowNode(), shadowNode(), shadowNode()];

  /** Build from the `<g data-pup>` element produced by `puppetSVG()` (already parsed by the browser). */
  constructor(el: Element) {
    this.root = compileElements([el]).kids[0] as GroupNode;
    this.id = el.getAttribute('data-pup') || '';
    this.ch = el.getAttribute('data-ch') || 'stranger';
    this.c = CAST[this.ch] || CAST.stranger;
    this.mono = el.getAttribute('data-mono') === '1';
    this.seed = hashStr(this.id || this.ch);
    const shared = [...findAll(this.root, 'hshare').values()][0] || null;
    this.head = shared;
    if (shared) for (const [hv, g] of Object.entries(groupsUnder(shared, 'hv'))) this.heads[hv] = { node: g, face: [...findAll(g, 'face').values()][0] || null };
    for (const k of this.root.kids) {
      if (k.t !== 0 || !k.data?.rig) continue;
      const v = k.data.rig;
      const J: Record<string, GroupNode | undefined> = {};
      const collect = (n: DrawNode) => {
        if (n.t !== 0) return;
        if (n.data?.j && !n.data.hshare) J[n.data.j] = n;
        if (n.data?.hshare) return; // the shared head is tracked separately
        n.kids.forEach(collect);
      };
      k.kids.forEach(collect);
      J.head = shared || undefined;
      const hands: Rig['hands'] = {};
      for (const n of ['aL', 'aR']) hands[n] = groupsUnder(J[n + '3'], 'hd');
      this.rigs[v] = {
        node: k, J, ph: (k.kids.find((n) => n.t === 0 && n.data?.hph != null) as GroupNode) || null,
        hands, pack: groupsUnder(J.pack, 'pk'), straps: groupsUnder(J.straps, 'pk'), packT: groupsUnder(J.packT, 'pk'), st: {},
      };
    }
  }

  /** Faces carry per-puppet live state (blinks), so they are compiled per puppet, never shared. */
  private faces = new Map<string, DrawNode[]>();
  private faceKids(key: string, make: () => string): DrawNode[] {
    let k = this.faces.get(key);
    if (!k) { k = compileMarkup(make(), true).kids; this.faces.set(key, k); }
    return k;
  }

  private attr(st: Record<string, unknown>, key: string, n: GroupNode | null | undefined, val: string): void {
    if (!n || st[key] === val) return;
    st[key] = val;
    L(n)!.m = xf(val);
    this.dirty = true;
  }

  private disp(st: Record<string, unknown>, key: string, n: GroupNode | null | undefined, on: boolean): void {
    if (!n) return;
    const v = on ? '' : 'none';
    if (st[key] === v) return;
    st[key] = v;
    L(n)!.hidden = !on;
    this.dirty = true;
  }

  /** The same ellipses as `shadowMarkup()`, as three reusable shape nodes (no markup, no parsing). */
  private contactShadows(host: GroupNode, S: NonNullable<CanvasPuppet['S']>): void {
    const l = L(host)!, sh = this.shadows;
    if (l.kids !== sh) l.kids = sh;
    if (S.sitting) {
      ellipse(sh[0], S.H0[0], S.H0[1] + 6, 26, 4.5, 1);
      sh[1].hidden = sh[2].hidden = true;
      return;
    }
    const len = this.c.shoes.len as number;
    ellipse(sh[0], S.H0[0], 1.5, 24, 4, 0.55);
    const feet: Array<[number[][], number]> = [[S.LL, S.gL], [S.LR, S.gR]];
    feet.forEach(([Lg, g], i) => {
      const h = Math.max(0, g), k = 1 - Math.min(1, h / 34), x = Lg[2][0] + (S.side ? len * 0.3 : S.three ? len * 0.22 : 0);
      ellipse(sh[i + 1], x, 1.5, len * 0.72 * (0.6 + 0.4 * k), 3.2 * (0.6 + 0.4 * k), 0.35 + 0.65 * k);
    });
  }

  place(x: number, y: number, s: number, f?: number, o?: number | null): void {
    const t = 'translate(' + nf(x) + ',' + nf(y) + ') scale(' + Math.round(s * (f || 1) * 1000) / 1000 + ',' + Math.round(s * 1000) / 1000 + ')';
    if (this._t !== t) { this._t = t; L(this.root)!.m = xf(t); this.dirty = true; }
    const op = o == null ? 1 : Math.round(o * 1000) / 1000;
    if (this._o !== op) { this._o = op; const l = L(this.root)!; l.op = op; l.hidden = op <= 0; this.dirty = true; }
  }

  /** P is a pose object (angles); ambient life is added here when it is on. */
  pose(P: Pose, o?: Record<string, unknown>): void {
    this.base = P;
    this.baseO = o;
    this.render(STAGE.ambient ? lifeOffsets(this, P) : P, o);
  }

  render(P: Pose, o?: Record<string, unknown>): void {
    o = o || {};
    const c = this.c, S = rigSolve(c, P, o), rig = this.rigs[S.view] || this.rigs[Object.keys(this.rigs)[0]];
    if (!rig) return;
    if (this.view !== S.view) {
      for (const v of Object.keys(this.rigs)) { const r = this.rigs[v]; L(r.node)!.hidden = r !== rig; }
      this.view = S.view;
      if (this.head && rig.ph && !rig.node.kids.includes(this.head)) {
        for (const v of Object.keys(this.rigs)) { const a = this.rigs[v].node.kids, i = a.indexOf(this.head); if (i >= 0) a.splice(i, 1); }
        rig.node.kids.splice(rig.node.kids.indexOf(rig.ph), 0, this.head);
        rig.st.bh = null;
      }
      this.dirty = true;
    }
    const J = rig.J, X = rigXfM(S, this.X);
    let st = rig.st;
    this.dirty = true;
    const joint = (n: GroupNode | undefined, m: Mat) => { if (n) L(n)!.m = m; };
    for (const n of ['lL', 'lR', 'aL', 'aR']) for (let k = 1; k <= 3; k++) joint(J[n + k], X[(n + k) as 'lL1']);
    this.disp(st, 'legsL', J.lL, S.showLegs); this.disp(st, 'legsR', J.lR, S.showLegs);
    ['aL', 'aR'].forEach((n, i) => { const hk = S.hands[i], H = rig.hands[n]; for (const k of Object.keys(H)) this.disp(st, n + 'h' + k, H[k], k === hk); });
    joint(J.torso, X.torso);
    joint(J.acc, X.acc); joint(J.accB, X.acc);
    joint(J.lany, X.lany);
    if (J.cam2) { joint(J.cam2, X.acc); this.disp(st, 'cam2d', J.cam2, !(S.hold === 'camera-face' || S.hold === 'camera-hands' || S.hold === 'camera-up')); }
    joint(J.accN, X.accN);
    joint(J.neck, X.neck);
    /* pack: state + secondary rotation */
    joint(J.pack, X.pack);
    joint(J.packT, X.pack);
    joint(J.straps, X.straps);
    for (const [name, m] of [['pack', rig.pack], ['straps', rig.straps], ['packT', rig.packT]] as const) for (const k of Object.keys(m)) this.disp(st, name + k, m[k], k === S.pack);
    if (J.packH) { this.disp(st, 'packH', J.packH, S.pack === 'hand'); if (S.pack === 'hand') joint(J.packH, X.packHand); }
    /* head: view variant, flip, face residual, expression, blink */
    st = this.hst;
    joint(J.head, X.head);
    const hv = this.heads[S.hv] ? S.hv : Object.keys(this.heads).length ? nearestHead(this.heads, S.hv) : null;
    for (const k of Object.keys(this.heads)) this.disp(st, 'hv' + k, this.heads[k].node, k === hv);
    const HV = hv ? this.heads[hv] : null;
    if (HV) {
      this.attr(st, 'hvf' + hv, HV.node, S.hflip ? 'scale(-1,1)' : 'scale(1,1)');
      if (HV.face && !this.mono) {
        const fk = S.face + '|' + Math.round(S.down * 4);
        if (st['face' + hv] !== fk) {
          st['face' + hv] = fk;
          L(HV.face)!.kids = this.faceKids(fk + '|' + hv, () => face2(c, hv, S.face, S.down));
          st['eyesN' + hv] = findEyes(L(HV.face)!.kids!);
          st['eyes' + hv] = null;
          this.dirty = true;
        }
        this.attr(st, 'fx' + hv, HV.face, 'translate(' + nf(S.resid * c.head[0] * 0.55) + ',0)');
        const eyes = st['eyesN' + hv] as GroupNode | null;
        if (eyes) {
          const ey = +(eyes.data?.eyes || 0), k = 1 - 0.92 * (S.blink || 0);
          this.attr(st, 'eyes' + hv, eyes, k > 0.99 ? 'translate(0,0)' : 'translate(0,' + nf(ey) + ') scale(1,' + Math.round(k * 100) / 100 + ') translate(0,' + nf(-ey) + ')');
        }
      }
    }
    st = rig.st;
    /* draw order: an arm behind the head (hand on the back of the neck) */
    const bh = (S.bh || '') + (S.fsit ? 's' : '');
    if (st.bh !== bh && S.view !== 'back') {
      st.bh = bh;
      const kids = rig.node.kids;
      for (const n of rigOrder(S.view, S.bh || null, S.fsit)) {
        const e = n === 'packB' ? J.pack : n === 'packT' ? J.packT : n === 'packH' ? J.packH : J[n];
        if (e && kids.includes(e)) append(kids, e);
      }
      this.dirty = true;
    }
    /* holds (re-drawn only when they change) and contact shadows */
    if (J.holdB) { const hb = S.hold === 'guitar' ? holdMarkup(S) : ''; if (st.holdB !== hb) { st.holdB = hb; L(J.holdB)!.kids = kidsOf(hb); this.dirty = true; } }
    if (J.hold) { const hm = S.hold && S.hold !== 'guitar' ? holdMarkup(S) : ''; if (st.hold !== hm) { st.hold = hm; L(J.hold)!.kids = kidsOf(hm); this.dirty = true; } }
    if (J.shadow) this.contactShadows(J.shadow, S);
    this.S = S;
  }
}

/** A unit circle shared by every contact shadow (each shadow is the circle under a scale matrix). */
let UNIT: Path2D | null = null;
function shadowNode(): ShapeNode {
  UNIT ||= (() => { const p = new Path2D(); p.arc(0, 0, 1, 0, Math.PI * 2); return p; })();
  return { t: 1, path: UNIT, box: [-1, -1, 2, 2], fill: { color: col('shade') }, stroke: null, sw: 0, cap: 'butt', join: 'miter', dash: null, op: 1, fop: 1, sop: 1, m: [1, 0, 0, 1, 0, 0], hidden: false, data: null };
}
function ellipse(n: ShapeNode, cx: number, cy: number, rx: number, ry: number, op: number): void {
  const m = n.m as Mat;
  m[0] = rx; m[1] = 0; m[2] = 0; m[3] = ry; m[4] = cx; m[5] = cy;
  n.op = op; n.hidden = false;
}

function findEyes(kids: DrawNode[]): GroupNode | null {
  for (const k of kids) {
    if (k.t !== 0) continue;
    if (k.data?.eyes != null) return k;
    const f = findEyes(k.kids);
    if (f) return f;
  }
  return null;
}
