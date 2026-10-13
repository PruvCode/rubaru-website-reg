/* ── 05 perform: puppets, performance tracks, secondary motion, ambient life ───────────────
   Narrative animation (the director) and character life (this file) are separate systems:
     • a world's update(root, p) evaluates each actor's TRACK at p and poses its PUPPET (deterministic in p);
     • LIFE adds ambient motion on top — breathing, blinks, glances, weight shifts, a backpack settling after a stop —
       on its own clock. It never changes p, a chapter, layout or content, and it is off for tests and reduced motion.  */

/* ── puppets: live rigs bound once; only transforms change per frame ── */
const PUP_HEADS = { front: ['front', 'three', 'side'], three: ['three', 'front', 'side'], side: ['side', 'three', 'front'], back: ['back', 'side', 'three'] };
/* markup for a live actor: one body rig per view it needs (only one visible at a time) and ONE shared head
   (all its head views), which moves into whichever body rig is active — heads are the heaviest part of a figure */
function puppetSVG(id, ch, o) {
  o = o || {};
  const c = CAST2[ch] || CAST2.stranger, views = o.views || ['front', 'three', 'side', 'back'];
  const prevMono = CFG.mono; if (o.mono) CFG.mono = col(o.mono);
  const hv = o.heads || [];
  if (!o.heads) views.forEach(function (v) { PUP_HEADS[v].forEach(function (h) { if (hv.indexOf(h) < 0) hv.push(h); }); });
  const rigs = views.map(function (v, i) {
    const parts = rigViewParts(c, v, { bare: o.bare, heads: [], shadow: o.shadow !== false, face: o.face });
    parts.head = i ? '<g data-hph="1"></g>' : '<g data-hph="1"></g>' + rigViewParts(c, v, { bare: o.bare, heads: hv, face: o.face }).head.replace('<g data-j="head">', '<g data-j="head" data-hshare="1">');
    return '<g data-rig="' + v + '"' + (i ? ' style="display:none"' : '') + '>' + rigOrder(v, null).map(function (n) { return parts[n] || ''; }).join('') + '</g>';
  }).join('');
  CFG.mono = prevMono;
  return '<g data-pup="' + id + '" data-ch="' + ch + '"' + (o.mono ? ' data-mono="1"' : '') + ' transform="translate(' + nf(o.x || 0) + ',' + nf(o.y || 0) + ') scale(' + nf(o.s || 1) + ')">' + rigs + '</g>';
}
function Puppet(el) {
  const self = this;
  this.el = el; this.id = el.getAttribute('data-pup'); this.ch = el.getAttribute('data-ch'); this.c = CAST2[this.ch] || CAST2.stranger;
  this.mono = el.getAttribute('data-mono') === '1';
  this.rigs = {}; this.view = null; this.cache = {}; this.base = null; this.seed = hashStr(this.id || this.ch); this.hst = {};
  const head = el.querySelector('[data-hshare]'), heads = {};
  if (head) $all(head, '[data-hv]').forEach(function (e) { const hv = e.getAttribute('data-hv'); heads[hv] = { el: e, face: e.querySelector('[data-face]') }; });
  this.head = head; this.heads = heads;
  $all(el, '[data-rig]').forEach(function (r) {
    const v = r.getAttribute('data-rig'), J = {};
    $all(r, '[data-j]').forEach(function (e) { if (!e.hasAttribute('data-hshare')) J[e.getAttribute('data-j')] = e; });
    J.head = head;
    const hands = {};
    ['aL', 'aR'].forEach(function (n) { hands[n] = {}; if (J[n + '3']) $all(J[n + '3'], '[data-hd]').forEach(function (e) { hands[n][e.getAttribute('data-hd')] = e; }); });
    const pk = function (name) { const m = {}; if (J[name]) $all(J[name], '[data-pk]').forEach(function (e) { m[e.getAttribute('data-pk')] = e; }); return m; };
    self.rigs[v] = { el: r, J: J, ph: r.querySelector('[data-hph]'), hands: hands, heads: heads, pack: pk('pack'), straps: pk('straps'), packT: pk('packT'), st: {} };
  });
}
function nearestHead(heads, hv) { const pref = { front: ['three', 'side'], three: ['front', 'side'], side: ['three', 'back', 'front'], back: ['side', 'three'] }[hv] || []; for (let i = 0; i < pref.length; i++) if (heads[pref[i]]) return pref[i]; return Object.keys(heads)[0]; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
function setAttrC(st, key, el, attr, val) { if (!el || st[key] === val) return; st[key] = val; el.setAttribute(attr, val); }
function setDispC(st, key, el, on) { if (!el) return; const v = on ? '' : 'none'; if (st[key] === v) return; st[key] = v; el.style.display = v; }
Puppet.prototype.place = function (x, y, s, f, o) {
  const t = 'translate(' + nf(x) + ',' + nf(y) + ') scale(' + (Math.round(s * (f || 1) * 1000) / 1000) + ',' + (Math.round(s * 1000) / 1000) + ')';
  if (this._t !== t) { this._t = t; this.el.setAttribute('transform', t); }
  const op = o == null ? 1 : Math.round(o * 1000) / 1000;
  if (this._o !== op) { this._o = op; this.el.style.opacity = op; this.el.style.display = op <= 0 ? 'none' : ''; }
};
/* pose: P is a pose object (angles); ambient life is added here when it is on */
Puppet.prototype.pose = function (P, o) {
  this.base = P; this.baseO = o;
  this.render(STAGE.ambient ? lifeOffsets(this, P) : P, o);
};
Puppet.prototype.render = function (P, o) {
  o = o || {};
  const c = this.c, S = rigSolve(c, P, o), rig = this.rigs[S.view] || this.rigs[Object.keys(this.rigs)[0]];
  if (!rig) return;
  if (this.view !== S.view) {
    const me = this; Object.keys(this.rigs).forEach(function (v) { me.rigs[v].el.style.display = me.rigs[v] === rig ? '' : 'none'; }); this.view = S.view;
    if (this.head && rig.ph && this.head.parentNode !== rig.el) { rig.el.insertBefore(this.head, rig.ph); rig.st.bh = null; }
  }
  let J = rig.J, st = rig.st, X = rigXf(S);
  ['lL', 'lR', 'aL', 'aR'].forEach(function (n) { for (let k = 1; k <= 3; k++) setAttrC(st, n + k, J[n + k], 'transform', X[n + k]); });
  setDispC(st, 'legsL', J.lL, S.showLegs); setDispC(st, 'legsR', J.lR, S.showLegs);
  ['aL', 'aR'].forEach(function (n, i) { const hk = S.hands[i], H = rig.hands[n]; Object.keys(H).forEach(function (k) { setDispC(st, n + 'h' + k, H[k], k === hk); }); });
  setAttrC(st, 'torso', J.torso, 'transform', X.torso);
  setAttrC(st, 'acc', J.acc, 'transform', X.acc); setAttrC(st, 'accB', J.accB, 'transform', X.acc);
  setAttrC(st, 'lany', J.lany, 'transform', X.lany);
  if (J.cam2) { setAttrC(st, 'cam2', J.cam2, 'transform', X.acc); setDispC(st, 'cam2d', J.cam2, !(S.hold === 'camera-face' || S.hold === 'camera-hands' || S.hold === 'camera-up')); }
  setAttrC(st, 'accN', J.accN, 'transform', 'translate(' + nf(S.neck[0]) + ',' + nf(S.neck[1]) + ')');
  setAttrC(st, 'neck', J.neck, 'transform', X.neck);
  /* pack: state + secondary rotation */
  if (J.pack) setAttrC(st, 'pack', J.pack, 'transform', X.pack);
  if (J.packT) setAttrC(st, 'packT', J.packT, 'transform', X.pack);
  if (J.straps) setAttrC(st, 'straps', J.straps, 'transform', X.straps);
  [['pack', rig.pack], ['straps', rig.straps], ['packT', rig.packT]].forEach(function (q) { Object.keys(q[1]).forEach(function (k) { setDispC(st, q[0] + k, q[1][k], k === S.pack); }); });
  if (J.packH) { setDispC(st, 'packH', J.packH, S.pack === 'hand'); if (S.pack === 'hand') setAttrC(st, 'packHt', J.packH, 'transform', X.packHand); }
  /* head: view variant, flip, face residual, expression, blink */
  const hs = this.hst;
  setAttrC(hs, 'head', J.head, 'transform', X.head);
  const hv = rig.heads[S.hv] ? S.hv : nearestHead(rig.heads, S.hv), me2 = this;
  Object.keys(rig.heads).forEach(function (k) { setDispC(hs, 'hv' + k, rig.heads[k].el, k === hv); });
  const HV = rig.heads[hv];
  st = hs;
  if (HV) {
    setAttrC(st, 'hvf' + hv, HV.el, 'transform', S.hflip ? 'scale(-1,1)' : 'scale(1,1)');
    if (HV.face && !this.mono) {
      const fk = S.face + '|' + Math.round(S.down * 4);
      if (st['face' + hv] !== fk) { st['face' + hv] = fk; HV.face.innerHTML = face2(c, hv, S.face, S.down); st['eyes' + hv] = null; }
      setAttrC(st, 'fx' + hv, HV.face, 'transform', 'translate(' + nf(S.resid * c.head[0] * 0.55) + ',0)');
      const eyes = HV.face.firstChild ? HV.face.querySelector('[data-eyes]') : null;
      if (eyes) { const ey = +eyes.getAttribute('data-eyes'), k = 1 - 0.92 * (S.blink || 0); setAttrC(st, 'eyes' + hv, eyes, 'transform', k > 0.99 ? 'translate(0,0)' : 'translate(0,' + nf(ey) + ') scale(1,' + (Math.round(k * 100) / 100) + ') translate(0,' + nf(-ey) + ')'); }
    }
  }
  st = rig.st;
  /* draw order: an arm behind the head (hand on the back of the neck) */
  const bh = (S.bh || '') + (S.fsit ? 's' : '');
  if (st.bh !== bh && S.view !== 'back') { st.bh = bh; const ord = rigOrder(S.view, S.bh || null, S.fsit); ord.forEach(function (n) { const e = n === 'packB' ? J.pack : n === 'packT' ? J.packT : n === 'packH' ? J.packH : J[n]; if (e && e.parentNode === rig.el) rig.el.appendChild(e); }); }
  /* holds (re-drawn only when they change) and contact shadows */
  if (J.holdB) { const hb = S.hold === 'guitar' ? holdMarkup(S) : ''; if (st.holdB !== hb) { st.holdB = hb; J.holdB.innerHTML = hb; } }
  if (J.hold) { const hm = S.hold && S.hold !== 'guitar' ? holdMarkup(S) : ''; if (st.hold !== hm) { st.hold = hm; J.hold.innerHTML = hm; } }
  if (J.shadow) { const sm = shadowMarkup(S); if (st.shadow !== sm) { st.shadow = sm; J.shadow.innerHTML = sm; } }
  this.S = S;
};
/* bind every puppet in a root once */
function pups(root) {
  if (!root.__pups) { root.__pups = {}; $all(root, '[data-pup]').forEach(function (e) { if (!e.parentNode.closest('[data-loop]')) root.__pups[e.getAttribute('data-pup')] = new Puppet(e); }); }
  return root.__pups;
}

/* ── pose interpolation with overlap: the shoulder leads, the forearm follows, the head follows the body ── */
const EASES = {
  linear: function (t) { return t; },
  inOut: function (t) { return (1 - Math.cos(Math.PI * t)) / 2; },
  out: function (t) { return 1 - Math.pow(1 - t, 3); },
  in: function (t) { return t * t * t; },
  back: function (t) { const k = 1.4; t = t - 1; return 1 + (k + 1) * t * t * t + k * t * t; },            /* settle with a small overshoot */
  antic: function (t) { const k = 0.9; return t * t * ((k + 1) * t - k); },                               /* a small move back before the action */
  soft: function (t) { return t * t * (3 - 2 * t); },
  cruise: function (t) { return cruiseE(t, 0.22, 0.28); },                                            /* walks: speed up, keep pace, slow to a stop */
  cruiseOut: function (t) { return cruiseE(t, 0, 0.3); },                                             /* enters already in stride, slows to a stop */
  cruiseIn: function (t) { return cruiseE(t, 0.22, 0); }                                              /* starts from a stand, leaves in stride */
};
/* constant speed with linear ramps: accelerate over the first `a`, decelerate over the last `b` */
function cruiseE(t, a, b) {
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  let k = 1 / (1 - a / 2 - b / 2), x;
  if (t < a) x = t * t / (2 * a); else if (t <= 1 - b) x = a / 2 + (t - a); else { const u = t - (1 - b); x = a / 2 + (1 - b - a) + u - u * u / (2 * b); }
  return x * k;
}
function cl01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
function poseObj(p) { return typeof p === 'string' ? (POSES2[p] || POSES2.stand) : (p || POSES2.stand); }
function lookOf(P) {
  if (P.look != null) return P.look;
  let hv0 = P.headView || P.view || 'front', yaw = VIEW_YAW[hv0] * (P.headTurn ? -1 : 1);
  if (P.headTurn && hv0 === 'three') yaw = -0.5;
  let d = yaw - VIEW_YAW[P.view || 'front']; while (d > 2) d -= 4; while (d <= -2) d += 4; return d;
}
function lerpArr(A, B, t) { return [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]; }
function lerpPose(A, B, t, ov) {
  A = poseObj(A); B = poseObj(B);
  if (t <= 0) return A; if (t >= 1) return B;
  const e = ov === false ? function () { return t; } : function (d, len) { return cl01((t - d) / (len || 1 - d)); };
  const tS = e(0, 0.82), tE = e(0.14, 0.86), tH = e(0.1, 0.9), tL = e(0, 0.86), tG = e(0, 1);
  const aA = A.a || [[-10, 6], [10, -6]], aB = B.a || [[-10, 6], [10, -6]], lA = A.l || [[-3, 0], [3, 0]], lB = B.l || [[-3, 0], [3, 0]];
  const P = {
    view: t < 0.5 ? (A.view || 'front') : (B.view || 'front'),
    a: [[lerp(aA[0][0], aB[0][0], tS), lerp(aA[0][1], aB[0][1], tE)], [lerp(aA[1][0], aB[1][0], tS), lerp(aA[1][1], aB[1][1], tE)]],
    l: [lerpArr(lA[0], lB[0], tG), lerpArr(lA[1], lB[1], tG)],
    lean: lerp(A.lean || 0, B.lean || 0, tL), head: lerp(A.head || 0, B.head || 0, tH), hipShift: lerp(A.hipShift || 0, B.hipShift || 0, tG),
    bounce: lerp(A.bounce || 0, B.bounce || 0, tG), twist: lerp(A.twist || 0, B.twist || 0, tG), shrug: lerp(A.shrug || 0, B.shrug || 0, tG),
    slump: lerp(A.slump || 0, B.slump || 0, tG), look: lerp(lookOf(A), lookOf(B), tH), packRot: lerp(A.packRot || 0, B.packRot || 0, tG), lanyard: lerp(A.lanyard || 0, B.lanyard || 0, tG),
    hands: [(t < 0.6 ? A : B).hands ? (t < 0.6 ? A : B).hands[0] : '', (t < 0.6 ? A : B).hands ? (t < 0.6 ? A : B).hands[1] : ''],
    face: (t < 0.35 ? A : B).face, hold: (t < 0.5 ? A : B).hold, pack: (t < 0.5 ? A : B).pack, packHand: (t < 0.5 ? A : B).packHand,
    behindHead: (t < 0.5 ? A : B).behindHead, ik: A.ik && B.ik, walk: false, noPosture: (t < 0.5 ? A : B).noPosture
  };
  if (A.foot || B.foot) { const fA = A.foot || [0, 0], fB = B.foot || [0, 0]; P.foot = [lerp(fA[0], fB[0], tG), lerp(fA[1], fB[1], tG)]; }
  if (A.liftK || B.liftK) { const kA = A.liftK || [0, 0], kB = B.liftK || [0, 0]; P.liftK = [lerp(kA[0], kB[0], tG), lerp(kA[1], kB[1], tG)]; }
  /* sitting down / standing up */
  if (A.sit || B.sit) { P.sit = B.sit || A.sit; P.sitT = A.sit && B.sit ? 1 : B.sit ? tG : 1 - tG; if (A.sit && B.sit) P.sit = lerp(A.sit, B.sit, tG); P.legs = (A.legs === false && B.legs === false) ? false : undefined; P.legScale = (B.legs === false ? 1 - tG : 1) * (A.legs === false ? tG : 1); if (P.sitT >= 1 && (t < 0.5 ? A : B).legs === false) P.legs = false; }
  if (A.headLift || B.headLift) P.shrug -= lerp(A.headLift || 0, B.headLift || 0, tG);
  return P;
}
/* with a few overrides (look, face, slump …) merged on top */
function withP(P, o) { let Q = {}, k; for (k in P) Q[k] = P[k]; for (k in o) if (o[k] !== undefined) Q[k] = o[k]; return Q; }

/* ── tracks: an actor's performance as keys over p ──────────────────────────────────────
   key: { p, x, y, s, f (facing ±1), o (opacity), pose (name | object), look, face, sl (slump override), pack, hold, glance,
          ease (into this key: inOut · out · in · back · antic · soft · linear), fAt / faceAt / lookAt (switch points),
          walk: true | { dist, ground(p), back, slump, enter, exit, phase, hands } — the segment that STARTS at this key is a walk }
   Keys inherit missing values from the previous key. A walk drives the legs from the distance travelled over the
   ground (screen x plus the ground layer's own movement), so a planted foot never skates. It blends out of the pose
   at its start (walk start) and into the pose at its end (walk stop); `enter` / `exit` skip those blends for walkers
   already in stride when they come on or go off.                                                                    */
function resolveTrack(tr) {
  if (tr.__r) return tr.__r;
  let out = [], prev = {};
  tr.forEach(function (k) { let r = {}, n; for (n in prev) r[n] = prev[n]; for (n in k) r[n] = k[n]; ['walk', 'ease', 'act', 'fAt', 'faceAt', 'lookAt', 'head'].forEach(function (q) { if (!(q in k)) r[q] = null; }); out.push(r); prev = r; });
  tr.__r = out; return out;
}
function standFor(view) { return view === 'side' ? 'stand-side' : view === 'back' ? 'stand-back' : view === 'three' ? 'stand-three' : 'stand'; }
function walkSeg(ch, a, b, p, t, te) {
  const W = a.walk === true ? {} : a.walk, view = W.back ? 'back' : W.front ? 'front' : 'side';
  const gr = W.ground || function () { return 0; }, sAvg = Math.max(0.05, ((a.s || 1) + (b.s == null ? a.s || 1 : b.s)) / 2);
  /* the walk is eased over the GROUND (so speed is smooth and a foot never slides back); screen x is derived from it */
  const bx = b.x == null ? a.x || 0 : b.x, G = bx - (a.x || 0) + gr(b.p) - gr(a.p), x = (a.x || 0) + G * te - (gr(p) - gr(a.p));
  const D = W.dist != null ? W.dist : Math.abs(G) / sAvg;
  const d = D * te;
  let P0 = poseObj(a.pose || standFor(view)), P1 = poseObj(b.pose || standFor(view));
  if ((P0.view || 'front') !== view) P0 = poseObj(standFor(view));
  if ((P1.view || 'front') !== view) P1 = poseObj(standFor(view));
  const sl = W.slump != null ? W.slump : lerp(P0.slump || 0, P1.slump || 0, D ? d / D : 0);
  const cyc = W.back || W.front ? (W.cycle || 92) : walkCycle(ch, sl), nh = Math.max(1, Math.round(2 * D / cyc)), cy2 = 2 * D / nh;
  const ph = (W.phase == null ? 0.25 : W.phase) + d / cy2;
  const WP = W.back ? backWalkAt(ch, ph, { slump: sl }) : W.front ? frontWalkAt(ch, ph, { slump: sl }) : walkAt(ch, ph, { slump: sl });
  if (W.pack) WP.pack = W.pack;
  const ramp = Math.min(0.32 * D, 0.5 * cy2) || 1;
  const wIn = W.enter ? 1 : EASES.soft(cl01(d / ramp)), wOut = W.exit ? 1 : EASES.soft(cl01((D - d) / ramp));
  const P = lerpPose(d < D / 2 ? P0 : P1, WP, wIn * wOut, false);
  P.view = view; P.slump = sl; P.walk = wIn * wOut > 0.5;
  if (W.hands) P.hands = W.hands;
  /* looks and faces while walking (noticing someone mid-stride): [[p, value], …] */
  if (W.looks) P.look = curveAt(W.looks, p);
  if (W.faces) { let fc = null; W.faces.forEach(function (q) { if (p >= q[0]) fc = q[1]; }); if (fc) P.face = fc; }
  if (W.head) P.head = (P.head || 0) + curveAt(W.head, p);
  P.__x = x;
  return P;
}
/* a smooth curve through [[p, v], …] (eased between points, held outside) */
function curveAt(pts, p) {
  if (p <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (p < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], EASES.inOut((p - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
  return pts[pts.length - 1][1];
}
function act(ch, tr, p) {
  const K = resolveTrack(tr), n = K.length;
  if (p <= K[0].p) return actKey(ch, K[0]);
  if (p >= K[n - 1].p) return actKey(ch, K[n - 1]);
  let i = 0; while (i < n - 2 && p >= K[i + 1].p) i++;
  const a = K[i], b = K[i + 1], t = cl01((p - a.p) / ((b.p - a.p) || 1)), te = (EASES[b.ease || 'inOut'] || EASES.inOut)(t);
  const nv = function (k, d) { return b[k] == null ? (a[k] == null ? d : a[k]) : b[k]; };
  let x = lerp(a.x || 0, nv('x', 0), te), y = lerp(a.y || 0, nv('y', 0), te), s = lerp(a.s || 1, nv('s', 1), te);
  const f = t < (b.fAt == null ? 0.5 : b.fAt) ? (a.f || 1) : (b.f || a.f || 1), o = lerp(a.o == null ? 1 : a.o, nv('o', 1), te);
  const P = a.walk ? walkSeg(ch, a, b, p, t, te) : lerpPose(a.pose || standFor('front'), b.pose || a.pose || standFor('front'), te, b.overlap !== false);
  if (a.walk) x = P.__x;
  const over = {};
  if (a.look != null || b.look != null) { const la = b.lookAt || 0; over.look = lerp(a.look == null ? lookOf(poseObj(a.pose || 'stand')) : a.look, b.look == null ? (a.look || 0) : b.look, EASES.inOut(cl01((t - la) / (1 - la || 1)))); }
  if (a.face != null || b.face != null) over.face = t < (b.faceAt == null ? 0.4 : b.faceAt) ? (a.face || P.face) : (b.face || P.face);
  if (a.sl != null || b.sl != null) over.slump = lerp(a.sl == null ? P.slump || 0 : a.sl, nv('sl', 0), te);
  if (a.pack != null || b.pack != null) over.pack = t < 0.5 ? a.pack : b.pack;
  if (a.hold !== undefined || b.hold !== undefined) over.hold = t < 0.5 ? a.hold : b.hold;
  if (a.head != null || b.head != null) over.head = (P.head || 0) + lerp(a.head || 0, b.head || 0, EASES.inOut(t));
  return { x: x, y: y, s: s, f: f, o: o, P: withP(P, over), act: t < 0.5 ? a.act : b.act, glance: t < 0.5 ? a.glance : b.glance, idle: t < 0.5 ? a.idle : b.idle };
}
function actKey(ch, k) {
  const P = poseObj(k.pose || standFor('front')), over = {};
  if (k.look != null) over.look = k.look;
  if (k.face != null) over.face = k.face;
  if (k.sl != null) over.slump = k.sl;
  if (k.pack != null) over.pack = k.pack;
  if (k.hold !== undefined) over.hold = k.hold;
  if (k.head != null) over.head = (P.head || 0) + k.head;
  return { x: k.x || 0, y: k.y || 0, s: k.s || 1, f: k.f || 1, o: k.o == null ? 1 : k.o, P: withP(P, over), act: k.act, glance: k.glance, idle: k.idle };
}
/* evaluate a track and pose + place the puppet. Secondary motion (backpack, lanyard) follows from the lagged pose.
   o: { lag (p), sMul, dx, dy, ro (solver options) } */
function perform(root, id, ch, tr, p, o) {
  o = o || {};
  const pp = pups(root)[id]; if (!pp) return null;
  const A = act(ch, tr, p), Lg = act(ch, tr, p - (o.lag || 0.008));
  let P = A.P, a0 = P.a || [[0, 0], [0, 0]], a1 = Lg.P.a || [[0, 0], [0, 0]];
  const dl = (Lg.P.lean || 0) - (P.lean || 0), da = a1[1][0] - a0[1][0], dx = (A.x - Lg.x) * A.f / Math.max(0.1, A.s), dy = (Lg.P.shrug || 0) - (P.shrug || 0);
  P = withP(P, { packRot: (P.packRot || 0) + clamp(dl * 1.6 - dx * 0.06 + dy * 0.8, -10, 10), lanyard: (P.lanyard || 0) + clamp(dl * 1.4 + da * 0.07 - dx * 0.05, -12, 12) });
  pp.place(A.x + (o.dx || 0), A.y + (o.dy || 0), A.s * (o.sMul || 1), A.f, A.o * (o.oMul == null ? 1 : o.oMul));
  pp.glanceTo = A.glance == null ? null : A.glance; pp.idle = A.idle || null;
  pp.pose(P, o.ro);
  pp.actName = A.act || null;
  return A;
}
/* a background walker (strangers): in stride the whole time, legs driven by distance so the feet stay planted */
function walkerSVG(id, ch, o) { o = o || {}; return puppetSVG(id, ch, Object.assign({ views: [o.back ? 'back' : 'side'], heads: [o.back ? 'back' : 'side'] }, o)); }
function walkerAt(root, id, ch, x, y, s, f, o, dist, wo) {
  const pp = pups(root)[id]; if (!pp) return;
  pp.place(x, y, s, f, o);
  if (o <= 0) return;
  wo = wo || {};
  const cy = wo.back ? 92 : walkCycle(ch, wo.slump || 0), P = (wo.back ? backWalkAt : walkAt)(ch, (wo.phase || 0) + dist / cy, { slump: wo.slump || 0 });
  if (wo.look != null) P.look = wo.look;
  pp.pose(P, wo.ro);
}

/* ── LIFE: ambient motion while the world waits ────────────────────────────────────────────
   Separate from the narrative: it reads STAGE.now (its own clock) and never touches p, the stop, layout or content.
   While resting it fades in over 0.8 s; when a transition starts it fades out in 0.25 s, so idles never pop. */
const LIFE = { settleAt: -1e9, restSince: -1e9, busySince: -1e9, ampAtBusy: 0 };
function bumpT(t, d) { return t <= 0 || t >= d ? 0 : Math.sin(Math.PI * t / d); }
function lifeAmp() {
  const now = STAGE.now;
  if (STAGE.resting) return EASES.soft(cl01((now - LIFE.restSince) / 800));
  return LIFE.ampAtBusy * (1 - EASES.soft(cl01((now - LIFE.busySince) / 250)));
}
/* the director calls these on commit / transition start */
function lifeRest(now) { STAGE.resting = true; LIFE.restSince = now; LIFE.settleAt = now; }
function lifeBusy(now) { LIFE.ampAtBusy = STAGE.resting ? lifeAmp() : 0; STAGE.resting = false; LIFE.busySince = now; }
/* offsets for one puppet at STAGE.now: breathing, blinking, weight shift, glances, settle after a stop, character idles */
function lifeOffsets(pp, P) {
  const now = STAGE.now, sd = pp.seed, ch = pp.ch, Q = withP(P, {});
  const bp = ch === 'senior' ? 4300 : ch === 'gamer' ? 3300 : 3700;
  Q.breath = (P.breath || 0) + 0.75 * Math.sin(2 * Math.PI * now / bp + sd * 6.3);
  /* blink: every 2.6–5.4 s, sometimes twice */
  const bi = 2600 + sd * 2800, ph = (now + sd * 9973) % bi, bl = ph < 120 ? 1 - Math.abs(ph - 60) / 60 : (sd > 0.6 && ph > 260 && ph < 380 ? 1 - Math.abs(ph - 320) / 60 : 0);
  if (!pp.mono) Q.blink = Math.max(P.blink || 0, bl);
  const k = P.walk ? 0 : lifeAmp();
  if (k > 0.001) {
    Q.hipShift = (P.hipShift || 0) + k * 1.4 * Math.sin(2 * Math.PI * now / (6800 + sd * 2000) + sd * 4);
    Q.lean = (P.lean || 0) + k * 0.7 * Math.sin(2 * Math.PI * now / (5900 + sd * 1500) + sd * 2);
    /* a glance: toward someone the world named (pp.glanceTo: a look value), or a small look around */
    const gi = 5200 + sd * 3400, gp = (now + sd * 7919) % gi, gb = bumpT(gp, 1600);
    if (gb > 0 && !pp.mono) { const l0 = lookOf(P), tgt = pp.glanceTo != null ? pp.glanceTo : l0 + (sd > 0.5 ? 0.35 : -0.35); Q.look = l0 + (tgt - l0) * k * EASES.soft(Math.min(1, gb * 1.7)); }
    /* settle after a stop: the backpack and lanyard swing and damp; the head nods once */
    const ts = now - LIFE.settleAt;
    if (ts >= 0 && ts < 1800) { const dmp = Math.exp(-ts / 420) * Math.sin(ts / 105 + sd); Q.packRot = (P.packRot || 0) + 6 * dmp; Q.lanyard = (P.lanyard || 0) + 8 * dmp; Q.head = (P.head || 0) + 1.4 * Math.exp(-ts / 260) * Math.sin(ts / 120); }
    /* character idles */
    if (ch === 'fresher' && (P.slump || 0) > 0.5) { const ap = (now + 1800 + sd * 900) % 7400, ab = bumpT(ap, 900) * k; if (ab) { Q.shrug = (P.shrug || 0) + 3 * ab; Q.packRot = (Q.packRot || 0) - 3.5 * ab; } }
    const idl = pp.idle || {};
    if (idl.groove) Q.head = (Q.head || P.head || 0) + k * 2.4 * Math.sin(2 * Math.PI * now / 620);
    if (ch === 'senior') Q.lanyard = (Q.lanyard || P.lanyard || 0) + k * 1.4 * Math.sin(2 * Math.PI * now / 2900);
    if (idl.talk && k > 0.5 && now - LIFE.restSince < idl.talk) { Q.face = Math.floor(now / 150) % 3 === 1 ? 'grin' : 'talk'; }
    if (idl.laugh && k > 0.5 && Math.floor((now + sd * 3000) / 3600) % 3 === 0) { const lp = (now + sd * 3000) % 3600; if (lp < 900) { Q.face = 'laugh'; Q.head = (Q.head || P.head || 0) - 4 * bumpT(lp, 900); Q.lean = (Q.lean || 0) - 2 * bumpT(lp, 900); } }
  }
  return Q;
}
/* the loop: re-renders the puppets of the visible world (and live card performers) with ambient offsets */
function lifeLoop(getRoots, isBusy) {
  let raf = 0, on = true, frame = 0;
  function tick(now) {
    if (!on) return;
    raf = requestAnimationFrame(tick);
    frame++;
    STAGE.now = now;
    if (!STAGE.ambient || (frame & 1) || isBusy()) return;     /* 30 fps is plenty for idles; a transition renders its own frames */
    getRoots().forEach(function (r) {
      const P = r.__pups; if (P) Object.keys(P).forEach(function (k) { const pp = P[k]; if (pp.base && pp._o !== 0) pp.render(lifeOffsets(pp, pp.base), pp.baseO); });
      if (r.__liveCards) r.__liveCards(now);
    });
  }
  raf = requestAnimationFrame(tick);
  return { stop: function () { on = false; cancelAnimationFrame(raf); } };
}

/* ── live event-card performers: the cast dances inside the visible cards (homepage carousel) ──
   Freshers Party: each dancer loops between two poses on the beat, with a bounce on every count.
   Garba Night: the three dancers circle the ring, alternating the dandiya strike left and right; they face the way they travel. */
const DANCE = { muse: ['m-play', 'm-strum'], fresher: ['f-dance', 'f-dance-b'], senior: ['s-dance', 'cheer'], dancer: ['d-twirl', 'd-garba'], gamer: ['g-cheer', 'g-wave-far'], lens: ['p-shoot', 'p-check'] };
function mirrorPose(P) {
  P = poseObj(P); const Q = withP(P, {}), a = P.a || [[-10, 6], [10, -6]], l = P.l || [[-3, 0], [3, 0]];
  Q.a = [[-a[1][0], -a[1][1]], [-a[0][0], -a[0][1]]]; Q.l = [[-l[1][0], -l[1][1]], [-l[0][0], -l[0][1]]];
  if (P.hands) Q.hands = [P.hands[1], P.hands[0]];
  return Q;
}
function cardPose(name) { const mi = name.indexOf('|mirror') > 0; return mi ? mirrorPose(name.split('|')[0]) : poseObj(name); }
function cardPerformers(root) {
  const list = [];
  $all(root, '[data-loop]').forEach(function (g) {
    const pe = g.querySelector('[data-pup]'); if (!pe) return;
    const d = function (k, def) { const v = g.getAttribute('data-' + k); return v == null ? def : +v; };
    list.push({ g: g, pup: new Puppet(pe), kind: g.getAttribute('data-loop'), A: cardPose(g.getAttribute('data-pa')), B: cardPose(g.getAttribute('data-pb')), i: d('i', 0), x: d('x', 0), y: d('y', 0), s: d('s', 1), f: d('f', 1),
      n: d('n', 3), cx: d('cx', 0), cy: d('cy', 0), rx: d('rx', 0), ry: d('ry', 0), ring: g.parentNode });
  });
  return function (now) {
    const beat = 540;
    list.forEach(function (q) {
      const ph = now / beat + q.i * 0.33, t = ph % 2, e = EASES.inOut(t < 1 ? t : 2 - t), hop = Math.abs(Math.sin(Math.PI * now / beat + q.i));
      let P = lerpPose(q.A, q.B, e, false);
      if (q.kind === 'garba') {
        const ang = now / 5200 * 2 * Math.PI + q.i * 2 * Math.PI / q.n, sn = Math.sin(ang), k = 0.8 + 0.2 * (sn + 1) / 2, fwd = Math.cos(ang + Math.PI / 2) > 0 ? 1 : -1;
        q.depth = sn;
        P = withP(P, { bounce: (P.bounce || 0) - 3 * hop, blink: 0 });
        q.pup.place(q.cx + Math.cos(ang) * q.rx, q.cy + sn * q.ry, q.s * k, fwd, 1);
      } else {
        P = withP(P, { bounce: (P.bounce || 0) - 4 * hop, blink: 0 });
        q.pup.place(q.x, q.y, q.s, q.f, 1);
      }
      q.pup.render(STAGE.ambient ? lifeOffsets(q.pup, P) : P, { noPack: true });
    });
    /* garba: keep the ring sorted back to front */
    const rings = [];
    list.forEach(function (q) { if (q.kind === 'garba' && rings.indexOf(q.ring) < 0) rings.push(q.ring); });
    rings.forEach(function (rg) { list.filter(function (q) { return q.ring === rg; }).sort(function (a, b) { return a.depth - b.depth; }).forEach(function (q) { rg.appendChild(q.g); }); });
  };
}

/* ── acting poses added for the v3 performances (merged into POSES2, so cards can show them too) ── */
Object.assign(POSES2, {
  /* arrival (back view, at the gate) */
  'fb-idle': { view: 'back', slump: 1, a: [[-20, 146], [20, -146]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'] },
  'fb-hitch': { view: 'back', slump: 1, shrug: 6, a: [[-26, 128], [26, -128]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'], packRot: -4 },
  'fb-settle': { view: 'back', slump: 0.95, shrug: -1, a: [[-18, 150], [18, -150]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'], packRot: 3 },
  'fb-up': { view: 'back', slump: 0.72, a: [[-18, 150], [18, -150]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'] },
  'fb-shift': { view: 'back', slump: 0.75, hipShift: -3, lean: -1.5, a: [[-18, 150], [18, -150]], l: [[-4, 0], [2, 0]], hands: ['strap', 'strap'], liftK: [0, 0.12] },
  /* the senior meeting */
  's-hey': { view: 'three', lean: 2, head: 4, a: [[8, -40], [104, 48]], l: [[-4, 0], [14, -4]], hands: ['pocket', 'wave'], face: 'grin' },
  's-hey-antic': { view: 'three', lean: 3, head: 6, a: [[8, -40], [30, 30]], l: [[-4, 0], [14, -4]], hands: ['pocket', ''], face: 'grin' },
  's-stop': { view: 'side', lean: -1, a: [[8, 12], [-20, 18]], l: [[-6, 2], [6, 0]], hands: ['', 'pocket'], face: 'curious' },
  's-weight': { view: 'three', lean: 1, hipShift: 3, head: 3, a: [[8, -40], [16, 10]], l: [[-6, 0], [14, -6]], hands: ['pocket', ''], face: 'easy' },
  's-point-up': { view: 'three', lean: 1, head: -5, a: [[-6, 4], [132, -16]], l: [[-6, 0], [12, -4]], hands: ['', 'point'], face: 'talk' },
  's-walk-on': { view: 'side', lean: 2, a: [[10, 14], [-20, 18]], l: [[-6, 4], [8, 0]], hands: ['', 'pocket'], face: 'talk' },
  'f-away': { view: 'three', slump: 0.9, head: -6, a: [[2, 165], [10, -8]], l: [[-2, 0], [5, 0]], hands: ['strap', ''], face: 'unsure-look' },
  'f-startle': { view: 'three', slump: 0.9, shrug: 2, head: 2, a: [[2, 165], [-6, 128]], l: [[-2, 0], [5, 0]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-turn': { view: 'front', slump: 0.95, head: 2, a: [[-7, 160], [7, -160]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-hesitate': { view: 'three', slump: 0.85, head: 7, a: [[2, 165], [126, 142]], l: [[-4, 0], [4, 0]], hands: ['strap', ''], face: 'shy', behindHead: 'R' },
  'f-relax': { view: 'three', slump: 0.58, lean: -1, head: -5, a: [[2, 165], [14, -10]], l: [[-3, 0], [6, 0]], hands: ['strap', ''], face: 'easy' },
  'm-strum': { view: 'front', head: -2, a: [[-10, -149], [34, -102]], l: [[-6, 0], [10, -3]], face: 'laugh', hold: 'guitar' },
  'f-dance-b': { view: 'front', lean: 3, head: 6, a: [[-62, 96], [140, 30]], l: [[-16, 30], [10, 0]], face: 'grin', bounce: -2 },
  'f-walk-open': { view: 'side', slump: 0.45, a: [[4, 12], [-4, 12]], l: [[-4, 0], [4, 0]], face: 'easy' },
  'f-walk-ready': { view: 'side', slump: 0.62, a: [[4, 160], [-4, 12]], l: [[-4, 0], [4, 0]], hands: ['strap', ''], face: 'easy' },
  /* connect (the friends react) */
  'm-wave': { view: 'three', lean: -3, head: -4, a: [[-10, 110], [110, 40]], l: [[-6, 0], [10, 0]], hands: ['', 'wave'], face: 'grin' },
  'p-lift': { view: 'three', head: 4, a: [[-30, 128], [30, -128]], l: [[-10, 0], [10, -6]], face: 'grin', hold: 'camera-hands' }
});
