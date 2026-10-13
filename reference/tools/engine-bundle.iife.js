(() => {
  // packages/art/src/core/color.ts
  var HEX = {
    "forest-950": "#061d18",
    "forest-900": "#082a22",
    "forest-800": "#0b352b",
    "forest-700": "#134236",
    "forest-600": "#2c6353",
    "forest-400": "#6a9486",
    "forest-200": "#b5cbc2",
    "forest-100": "#dbe6df",
    "cream-50": "#fbf7ee",
    "cream-100": "#f4e8cf",
    "cream-200": "#eadab8",
    "cream-300": "#d9c29b",
    "terracotta-700": "#8e3a26",
    "terracotta-500": "#b84f37",
    "terracotta-300": "#e2987f",
    "terracotta-100": "#f4d0c0",
    "mustard-700": "#7f560a",
    "mustard-500": "#d79a22",
    "mustard-300": "#eec46e",
    "mustard-100": "#f8e6b8",
    "skin-1": "#e5b690",
    "skin-2": "#c98d63",
    "skin-3": "#a2663f",
    "skin-4": "#74462b",
    "hair-ink": "#1e1612",
    "hair-sheen": "#4a352b",
    "cloth-oat": "#e7cfa4",
    "cloth-oat-shade": "#cdb083",
    "cloth-charcoal": "#26302b",
    "cloth-sage": "#7e9c88",
    "cloth-blush": "#e3a68a",
    shade: "#061d1829",
    stranger: "#cbcbb3",
    "stranger-dark": "#245446"
  };
  var CFG = { hex: false, mono: null, uid: 0 };
  function col(n) {
    if (CFG.mono && n !== "none")
      return CFG.mono;
    if (!n || n === "none")
      return "none";
    if (n.charAt(0) === "#" || n.indexOf("(") > -1)
      return n;
    if (CFG.hex)
      return HEX[n] || n;
    return "var(--" + n + "," + (HEX[n] || "#000") + ")";
  }

  // packages/art/src/core/svg.ts
  function nf(v) {
    return Math.round(v * 10) / 10;
  }
  function F(n, extra) {
    return ' style="fill:' + col(n) + (extra ? ";" + extra : "") + '"';
  }
  function ST(n, w, extra) {
    return ' style="fill:none;stroke:' + col(n) + ";stroke-width:" + nf(w) + ";stroke-linecap:round;stroke-linejoin:round" + (extra ? ";" + extra : "") + '"';
  }
  function path(d, c, extra) {
    return '<path d="' + d + '"' + F(c, extra) + "/>";
  }
  function circ(x, y, r, c, extra) {
    return '<circle cx="' + nf(x) + '" cy="' + nf(y) + '" r="' + nf(r) + '"' + F(c, extra) + "/>";
  }
  function ell(x, y, rx, ry, c, extra) {
    return '<ellipse cx="' + nf(x) + '" cy="' + nf(y) + '" rx="' + nf(rx) + '" ry="' + nf(ry) + '"' + F(c, extra) + "/>";
  }
  function rect(x, y, w, h, rx, c, extra) {
    return '<rect x="' + nf(x) + '" y="' + nf(y) + '" width="' + nf(w) + '" height="' + nf(h) + '"' + (rx ? ' rx="' + nf(rx) + '"' : "") + F(c, extra) + "/>";
  }
  function pline(pts, c, w, extra) {
    const d = "M" + pts.map(function(p) {
      return nf(p[0]) + "," + nf(p[1]);
    }).join("L");
    return '<path d="' + d + '"' + ST(c, w, extra) + "/>";
  }
  function grp(tr, inner, attrs) {
    return "<g" + (tr ? ' transform="' + tr + '"' : "") + (attrs || "") + ">" + inner + "</g>";
  }
  function svgDoc(vb, inner, attrs) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (attrs || "") + ">" + inner + "</svg>";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function uid(p) {
    CFG.uid += 1;
    return (p || "rb") + CFG.uid;
  }
  function star4(x, y, r, c, extra) {
    const k = r * 0.22;
    const d = "M" + nf(x) + "," + nf(y - r) + "C" + nf(x + k * 0.4) + "," + nf(y - k) + " " + nf(x + k) + "," + nf(y - k * 0.4) + " " + nf(x + r) + "," + nf(y) + "C" + nf(x + k) + "," + nf(y + k * 0.4) + " " + nf(x + k * 0.4) + "," + nf(y + k) + " " + nf(x) + "," + nf(y + r) + "C" + nf(x - k * 0.4) + "," + nf(y + k) + " " + nf(x - k) + "," + nf(y + k * 0.4) + " " + nf(x - r) + "," + nf(y) + "C" + nf(x - k) + "," + nf(y - k * 0.4) + " " + nf(x - k * 0.4) + "," + nf(y - k) + " " + nf(x) + "," + nf(y - r) + "Z";
    return path(d, c, extra);
  }

  // packages/art/src/cast/cast.ts
  var BASE = { thigh: 46, shin: 45, ankle: 6, torso: 58, neck: 6, upper: 32, fore: 29 };
  function hp(d, c, ex) {
    return path(d, c, ex);
  }
  var HAIR = {
    messy: function(v, h, H) {
      const sh = "hair-sheen", S = function(d, dx, k) {
        return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, function(m0, x, y) {
          return nf(+x * (k || 1) + (dx || 0)) + "," + y;
        });
      };
      if (v === "back") {
        return hp("M-17,2C-19,-6 -19,-14 -15,-19L-17.5,-24C-11,-26 -6,-28 0,-28L2,-32.5C6,-28 11,-27 15,-22L19.5,-23.5C18,-17 19.5,-10 17.5,-3C17.5,4 15,8 12,11L9.5,7.5L6.5,12L2.5,8.5L-1.5,12L-5,8L-9,11L-12,7.5C-15,7 -17,5 -17,2Z", h) + hp("M-9,-19C-5,-24 3,-25 8,-22C3,-21 -2,-20 -6,-16Z", sh);
      }
      if (v === "side") {
        return hp("M-17,7C-19.5,0 -20,-8 -17,-14L-21.5,-17C-16,-21.5 -12,-25 -6,-26L-6.5,-31.5C-1,-28 4,-28.5 8,-26L13,-30.5C13.5,-25 16,-21 17,-16.5L22.5,-14.5C18.5,-12 17.5,-9.5 16.5,-7L17,-4.5C14,-8 11,-9.5 8,-10L7,-5C5,-8 2,-9 -1,-8.5C-4,-6 -6,-2 -7,3C-8,6 -10,8 -12,9Z", h) + hp("M-12,-18C-8,-23 0,-25 6,-23C1,-22 -4,-20 -8,-16Z", sh);
      }
      const dx = v === "three" ? -1.5 : 0, k = v === "three" ? 0.96 : 1;
      return hp(S("M-17,-1C-20,-6 -21,-12 -18,-16L-21.5,-18C-18.5,-21.5 -16,-24 -12,-25.5L-12.5,-30C-8.5,-28.5 -4.5,-29.5 0,-28.5L3,-32.5C6,-29.5 10,-28.5 13.5,-26.5L19,-27.5C18,-23.5 20,-19.5 19,-14.5L22.5,-11.5C19.5,-9.5 18,-5.5 17,-2C15,-8 13,-10.5 11,-11.5L11.5,-6C9,-9 7,-11 4,-12.5L3.5,-6.5C1,-9.5 -1,-11.5 -4,-12.5L-6,-7C-8,-10.5 -11,-11.5 -13,-10.5L-15,-4.5C-16,-5 -16.6,-3.5 -17,-1Z", dx, k), h) + hp(S("M-12,-20C-8,-24.5 -2,-25.5 3.5,-24C-2,-22.5 -7,-20.5 -10,-17Z", dx, k), sh);
    },
    quiff: function(v, h, H) {
      let o = "", sh = "hair-sheen", fade = "opacity:.5";
      if (v === "back") {
        o += hp("M-16,-2C-17,-16 -10,-21 0,-21C10,-21 17,-16 16,-2C15.5,2 14,5 12,7L-12,7C-14,5 -15.5,2 -16,-2Z", h);
        o += hp("M-12,7L12,7C10,10 6,12 0,12C-6,12 -10,10 -12,7Z", h, fade);
        o += hp("M-12,-15C-10,-27 10,-30 13,-16C6,-20 -4,-20 -12,-15Z", h) + hp("M-7,-21C-3,-26 5,-26 9,-22C4,-23 -2,-23 -7,-21Z", sh);
      } else if (v === "side") {
        o += hp("M-16,6C-18,-6 -14,-17 -4,-20C4,-22 12,-21 15,-16L13,-12C8,-12 2,-11 -2,-8C-5,-4 -6,2 -8,9Z", h);
        o += hp("M-8,9C-6,2 -5,-4 -2,-8L-1,-1C-3,3 -4,6 -5,9Z", h, fade);
        o += hp("M-6,-19C-4,-30 10,-35 22,-28C19,-24 16,-20 13,-17C8,-20 0,-20 -6,-19Z", h) + hp("M-2,-24C2,-30 12,-32 19,-28C12,-28 5,-27 -2,-24Z", sh);
      } else {
        const s = v === "three" ? 3 : 0;
        o += hp("M-16.5,-2C-17,-12 -13,-19 -4,-21C4,-22 12,-20 16.5,-3L14,-6C11,-11 6,-12 0,-12C-6,-12 -11,-10 -14,-4Z", h);
        o += hp("M-16.6,-3C-16.9,1 -16.4,4 -15.2,6.5L-13.6,4.5C-14,1 -14,-2 -13.4,-5Z", h, fade) + (v === "three" ? "" : hp("M16.6,-3C16.9,1 16.4,4 15.2,6.5L13.6,4.5C14,1 14,-2 13.4,-5Z", h, fade));
        o += hp("M" + (-12 + s) + ",-17C" + (-10 + s) + ",-31 " + (10 + s) + ",-35 " + (16 + s) + ",-22C" + (12 + s) + ",-16 " + (4 + s) + ",-14 " + (-2 + s) + ",-13C" + (-6 + s) + ",-13 " + (-10 + s) + ",-14 " + (-12 + s) + ",-17Z", h);
        o += hp("M" + (-7 + s) + ",-25C" + (-3 + s) + ",-31 " + (7 + s) + ",-33 " + (12 + s) + ",-27C" + (6 + s) + ",-28.5 " + (0 + s) + ",-28 " + (-7 + s) + ",-25Z", sh);
        o += '<path d="M' + (2 + s) + ",-14C" + (4 + s) + ",-19 " + (8 + s) + ",-22 " + (12 + s) + ',-23"' + ST(sh, 1) + "/>";
      }
      return o;
    },
    cloud: function(v, h, H) {
      const pts = v === "side" ? [[-14, -6, 11], [-6, -16, 12], [6, -17, 11], [14, -11, 8], [-17, 6, 9], [-10, 12, 7]] : v === "back" ? [[-16, -6, 11], [-7, -16, 12], [7, -16, 12], [16, -6, 11], [-18, 7, 9], [18, 7, 9], [0, -4, 15], [-8, 12, 8], [8, 12, 8]] : [[-17, -4, 10], [-9, -15, 11.5], [3, -18, 12], [14, -12, 10.5], [19, -1, 8.5], [-19, 7, 7.5], [19, 9, 7]];
      const s = v === "three" ? -2 : 0;
      return pts.map(function(c) {
        return circ(c[0] + s, c[1], c[2], h);
      }).join("") + (v === "back" ? "" : '<path d="M' + (-14 + s) + ",-9Q" + (-11 + s) + ",-15 " + (-5 + s) + ",-16M" + (0 + s) + ",-21Q" + (5 + s) + ",-24 " + (10 + s) + ',-21"' + ST("hair-sheen", 1.8) + "/>");
    },
    braid: function(v, h, H) {
      let o = "", braid = function(x0, y0, n, dx) {
        let b = "";
        for (let i = 0;i < n; i++)
          b += ell(x0 + dx * i, y0 + i * 9, 5.2 - i * 0.25, 6, h);
        return b + path("M" + (x0 + dx * n - 3) + "," + (y0 + n * 9 - 3) + "L" + (x0 + dx * n) + "," + (y0 + n * 9 + 8) + "L" + (x0 + dx * n + 3) + "," + (y0 + n * 9 - 3) + "Z", h);
      };
      if (v === "back") {
        o += hp("M-16,-1C-17,-13 -10,-19 0,-19C10,-19 17,-13 16,-1C15,7 9,11 0,11C-9,11 -15,7 -16,-1Z", h) + braid(0, 12, 8, 0) + circ(5, 9, 3, "mustard-500");
      } else if (v === "side") {
        o += braid(-12, 6, 7, -0.6) + hp("M14,-8C12,-16 4,-20 -4,-19C-12,-18 -17,-10 -16,0C-15,6 -12,9 -9,10C-10,4 -9,-2 -6,-6C-1,-11 7,-11 14,-8Z", h) + circ(-12, 4, 3, "mustard-500");
      } else {
        const s = v === "three" ? 3 : 0;
        o += hp("M-16.5,2C-17,-12 -9,-19.5 0,-19.5C9,-19.5 17,-12 16.5,2L13.5,-4C11,-10 6,-12 0.8,-12L0,-9L-0.8,-12C-6,-12 -11,-10 -13.5,-4Z", h);
        o += braid(-13 + s, 10, 8, -0.4) + circ(-12 + s, 6, 3, "mustard-500");
        o += hp("M" + (-10 + s) + ",-14C" + (-6 + s) + ",-18 " + (-1 + s) + ",-18.5 " + (-0.5 + s) + ",-17C" + (-4 + s) + ",-16 " + (-7 + s) + ",-14 " + (-9 + s) + ",-11Z", "hair-sheen");
      }
      return o;
    },
    cap: function(v, h, H, c) {
      let cap = c && c.capCol || "forest-800", o = "";
      if (v === "side") {
        o += hp("M-15,-4C-16,-17 -6,-22 3,-21C11,-20 16,-14 16,-6Z", cap) + rect(-27, -7, 16, 4.5, 2.2, cap) + rect(-17, -6, 32, 3, 1.5, "shade");
        o += hp("M12,-6C14,-3 15,1 14,4L10,0Z", h);
      } else if (v === "back") {
        o += hp("M-11,2.5C-11,5.5 -7,7 0,7.2C7,7 11,5.5 11,2.5Z", h) + (CFG.mono ? "" : '<path d="M-11,3.5C-8,6.5 8,6.5 11,3.5"' + ST("hair-sheen", 1.2, "opacity:.8") + "/>");
        o += hp("M-16.5,-3C-17,-16 -8,-21 0,-21C8,-21 17,-16 16.5,-3Z", cap) + (CFG.mono ? "" : hp("M-12,-15C-6,-20 6,-20 12,-15C6,-17.5 -6,-17.5 -12,-15Z", "cream-50", "opacity:.18"));
        o += hp("M-15.5,-4.5C-16,1.5 -8,4.8 0,4.8C8,4.8 16,1.5 15.5,-4.5C8,-2.4 -8,-2.4 -15.5,-4.5Z", cap) + (CFG.mono ? "" : hp("M-15,-3.6C-14,0.8 -7,3.4 0,3.5C7,3.4 14,0.8 15,-3.6C8,-1.6 -8,-1.6 -15,-3.6Z", "cream-50", "opacity:.16") + hp("M-15.5,-4.5C-8,-2.4 8,-2.4 15.5,-4.5C8,-1.2 -8,-1.2 -15.5,-4.5Z", "shade") + '<path d="M-13,1.6C-6,4.2 6,4.2 13,1.6"' + ST("cream-50", 1, "opacity:.25") + "/>");
      } else {
        const s = v === "three" ? 3 : 0;
        if (v === "three")
          o += rect(-28, -8, 16, 4.5, 2.2, cap);
        o += hp("M-16.5,-3C-17,-16 -8,-21 0,-21C8,-21 17,-16 16.5,-3Z", cap) + rect(-16.5, -5, 33, 3, 1.5, "shade");
        o += hp("M" + (-5 + s) + ",-6C" + (-5 + s) + ",-10 " + (5 + s) + ",-10 " + (5 + s) + ",-6Z", h) + rect(-4 + s, -5, 8, 1.6, 0.8, "cream-50");
      }
      return o;
    },
    bucket: function(v, h, H) {
      let hat = "forest-600", o = "";
      if (v === "side") {
        o += hp("M-17,-3C-18,6 -15,12 -10,13L-6,12C-8,6 -8,0 -6,-4Z", h);
        o += hp("M-11,-9C-11,-19 -5,-23 2,-23C9,-23 14,-18 14,-9Z", hat) + hp("M-22,-6C-14,-12 16,-12 24,-5L20,-2C10,-6 -10,-6 -18,-2Z", hat) + rect(-11, -10, 25, 3, 0, "shade");
      } else if (v === "back") {
        o += hp("M-17.5,0C-18,10 -14,15 0,15C14,15 18,10 17.5,0Z", h);
        o += hp("M-13,-8C-13,-19 -6,-23 0,-23C6,-23 13,-19 13,-8Z", hat) + hp("M-23,-3C-16,-11 16,-11 23,-3L19,1C10,-4 -10,-4 -19,1Z", hat);
      } else {
        const s = v === "three" ? 2 : 0;
        o += hp("M-18,-2C-19,8 -16,14 -11,14L-11,-2Z", h) + hp("M18,-2C19,8 16,14 11,14L11,-2Z", h);
        o += hp("M" + (-13 + s) + ",-8C" + (-13 + s) + ",-19 " + (-6 + s) + ",-23 " + s + ",-23C" + (6 + s) + ",-23 " + (13 + s) + ",-19 " + (13 + s) + ",-8Z", hat) + hp("M" + (-23 + s) + ",-3C" + (-16 + s) + ",-11 " + (16 + s) + ",-11 " + (23 + s) + ",-3L" + (19 + s) + ",1C" + (10 + s) + ",-4 " + (-10 + s) + ",-4 " + (-19 + s) + ",1Z", hat) + rect(-13 + s, -9, 26, 3, 0, "shade");
      }
      return o;
    },
    short2: function(v, h) {
      if (v === "side")
        return hp("M-16,4C-18,-8 -13,-18 -3,-19C6,-20 13,-16 15,-9L12,-8C6,-10 -1,-9 -6,-4C-9,0 -10,5 -10,9Z", h);
      if (v === "back")
        return hp("M-16.5,-1C-17,-14 -9,-19 0,-19C9,-19 17,-14 16.5,-1C16,6 12,10 8,10L-8,10C-12,10 -16,6 -16.5,-1Z", h);
      return hp("M-16.5,-1C-17,-14 -9,-19.5 0,-19.5C9,-19.5 17,-14 16.5,-1L14,-6C10,-11 4,-12 0,-12C-5,-12 -11,-11 -14,-6Z", h);
    },
    long2: function(v, h) {
      if (v === "side")
        return hp("M14,-8C12,-17 3,-20 -5,-19C-14,-17 -18,-6 -17,8C-17,18 -15,26 -12,30L-6,29C-8,20 -8,8 -6,-1C-3,-7 6,-10 14,-8Z", h);
      if (v === "back")
        return hp("M-17,-2C-18,-14 -10,-20 0,-20C10,-20 18,-14 17,-2C18,10 17,22 14,29L-14,29C-17,22 -18,10 -17,-2Z", h);
      return hp("M-17,-2C-18,-14 -10,-20 0,-20C10,-20 18,-14 17,-2C18,10 17,22 14,29L10,29C11,18 12,6 10,-6C6,-11 -6,-11 -10,-6C-12,6 -11,18 -10,29L-14,29C-17,22 -18,10 -17,-2Z", h);
    }
  };
  var CAST = {
    fresher: {
      id: "F01",
      name: "The Fresher",
      role: "Protagonist · first week on campus",
      note: "Narrow frame lost in an oversized oat overshirt, messy mop, forest backpack with the mustard star. His posture opens up over the story.",
      skin: "skin-2",
      head: [17, 18],
      hair: "messy",
      accent: "terracotta-500",
      face: { jaw: 0.86, chin: 0.4, eye: [2.15, 2.75], brow: 1.55 },
      body: { leg: 1, torso: 1, arm: 1, sh: 13.5, waist: 11, hip: 10.5, neckW: 4.2 },
      top: { kind: "overshirt", c: "cloth-oat", shade: "cloth-oat-shade", inner: "forest-800", hem: 21, hemW: 21, shW: 20, sleeve: "long", sw: [14, 13.5, 13], cuff: "cloth-oat-shade", long: true },
      bottom: { kind: "slim", c: "cloth-charcoal", w: [13.5, 11, 9.5] },
      shoes: { c: "terracotta-500", sole: "cream-50", len: 22 },
      acc: ["backpack", "pin"],
      posture: {}
    },
    senior: {
      id: "S01",
      name: "The Senior",
      role: "Third year · Rubaru · knows this place",
      note: "Tallest, broad shoulders tapering to the hips, open rolled-sleeve terracotta overshirt, wide cuffed chinos. Weight on one hip, a hand in a pocket.",
      skin: "skin-3",
      head: [15.5, 18.5],
      hair: "quiff",
      accent: "terracotta-500",
      face: { jaw: 1, chin: 0.56, eye: [1.8, 2.2], brow: 2.1, browFlat: true, nose: "strong" },
      body: { leg: 1.1, torso: 1.06, arm: 1.07, sh: 20, waist: 13, hip: 12, neckW: 5.3 },
      top: { kind: "opencoat", c: "terracotta-500", shade: "terracotta-700", inner: "cream-50", hem: 13, hemW: 19, shW: 23, sleeve: "rolled", sw: [14, 12.5, 10.5], cuff: "terracotta-700" },
      bottom: { kind: "wide", c: "cream-300", w: [18, 17.5, 17], hemCol: "cream-200", cuffed: true },
      shoes: { c: "forest-800", sole: "cream-50", len: 24 },
      acc: ["lanyard", "watch"],
      posture: { lean: -3, leanF: -1.5, hipShift: 4, head: -2, open: 0.06 }
    },
    muse: {
      id: "C01",
      name: "The Musician",
      role: "Jams · open mics · always humming",
      note: "Longest legs and arms, narrow and loose, an S-curve stance with his head nodding forward. Big curly cloud, fitted mustard tee, guitar on his back.",
      skin: "skin-4",
      head: [16.5, 17],
      hair: "cloud",
      accent: "mustard-500",
      face: { jaw: 0.9, chin: 0.46, eye: [1.9, 2.4], brow: 1.7 },
      body: { leg: 1.15, torso: 0.98, arm: 1.13, sh: 14, waist: 10.5, hip: 10, neckW: 4.2 },
      top: { kind: "tee", c: "mustard-500", shade: "mustard-700", inner: "mustard-500", hem: 8, hemW: 14, shW: 16.5, sleeve: "short", sw: [14, 12, 10.5] },
      bottom: { kind: "straight", c: "forest-800", w: [13, 12.5, 12] },
      shoes: { c: "cloth-charcoal", sole: "cream-50", len: 23 },
      acc: ["guitar-back", "bracelet"],
      posture: { lean: -4, leanF: 1.5, hipShift: -3, head: 6, headFwd: 3, neck: 3 }
    },
    dancer: {
      id: "C02",
      name: "The Dancer",
      role: "Culture · Garba · stage",
      note: "Upright and poised: long neck, chin up, a flared A-line kurta over slim leggings, one foot turned out. Long braid, clay dupatta.",
      skin: "skin-3",
      head: [15, 17],
      hair: "braid",
      accent: "terracotta-300",
      face: { jaw: 0.84, chin: 0.36, eye: [1.95, 2.5], brow: 1.45 },
      body: { leg: 1.02, torso: 0.96, arm: 0.98, sh: 12.5, waist: 9.5, hip: 11, neckW: 3.8 },
      top: { kind: "kurta", c: "forest-600", shade: "forest-700", inner: "forest-600", hem: 36, hemW: 32, shW: 14, sleeve: "three", sw: [10, 9.5, 9] },
      bottom: { kind: "slim", c: "terracotta-700", w: [11, 9, 8] },
      shoes: { c: "mustard-500", sole: "mustard-700", len: 19, flat: true },
      acc: ["dupatta", "bangles"],
      posture: { lean: -1.5, head: -5, neck: 3, turnout: 10 }
    },
    gamer: {
      id: "C03",
      name: "The Gamer",
      role: "Esports · tech · night owl",
      note: "Shortest and stockiest: a round box of a hoodie, baggy joggers, chunky shoes, a wide stance, shoulders rounded forward. Backwards cap, headphones.",
      skin: "skin-1",
      head: [17.5, 16.8],
      hair: "cap",
      accent: "cloth-sage",
      capCol: "forest-800",
      face: { jaw: 1, chin: 0.68, eye: [1.9, 2.3], brow: 1.7 },
      body: { leg: 0.84, torso: 1, arm: 0.92, sh: 19, waist: 18.5, hip: 17, neckW: 5.6 },
      top: { kind: "hoodie", c: "cloth-sage", shade: "forest-600", inner: "cloth-sage", hem: 17, hemW: 22, shW: 22, sleeve: "long", sw: [16, 15, 13], cuff: "forest-600", round: true },
      bottom: { kind: "joggers", c: "cloth-charcoal", w: [21, 18.5, 10], hemCol: "forest-600" },
      shoes: { c: "cloth-sage", sole: "cream-50", len: 26, chunky: true },
      acc: ["headphones"],
      posture: { lean: 6, head: 8, headFwd: 4, neck: -3, stance: 5 }
    },
    lens: {
      id: "C04",
      name: "The Photographer",
      role: "Media · memories · always one step back",
      note: "Compact and grounded: wide stance, soft knees, leaning in to look. Boxy utility vest, baggy cargos, bucket hat over a bob, camera on a strap.",
      skin: "skin-2",
      head: [16, 16.5],
      hair: "bucket",
      accent: "cloth-blush",
      face: { jaw: 0.9, chin: 0.48, eye: [1.9, 2.4], brow: 1.5 },
      body: { leg: 0.88, torso: 0.92, arm: 0.95, sh: 14.5, waist: 12.5, hip: 14, neckW: 4.2 },
      top: { kind: "vest", c: "cloth-blush", shade: "terracotta-300", inner: "forest-700", hem: 12, hemW: 19, shW: 17, sleeve: "short", sw: [12, 11, 10] },
      bottom: { kind: "cargo", c: "cream-300", w: [19, 18, 17], hemCol: "cream-200" },
      shoes: { c: "cloth-charcoal", sole: "cream-50", len: 21 },
      acc: ["camera2"],
      posture: { lean: 3, knee: 9, stance: 7, head: 4, headFwd: 2 }
    },
    stranger: {
      id: "X",
      name: "Stranger",
      role: "Someone he has not met yet",
      skin: "stranger",
      head: [16, 17],
      hair: "short2",
      body: { leg: 1, torso: 1, arm: 1, sh: 15, waist: 12.5, hip: 12, neckW: 4.6 },
      top: { kind: "tee", c: "stranger", shade: "stranger", inner: "stranger", hem: 10, hemW: 17, shW: 17, sleeve: "long", sw: [12, 11, 10] },
      bottom: { kind: "straight", c: "stranger", w: [15, 14, 13] },
      shoes: { c: "stranger", sole: "stranger", len: 21 },
      acc: [],
      posture: {}
    },
    stranger2: {
      id: "X",
      name: "Stranger",
      role: "",
      skin: "stranger",
      head: [15.5, 17],
      hair: "long2",
      body: { leg: 0.98, torso: 0.95, arm: 0.97, sh: 13.5, waist: 11, hip: 12.5, neckW: 4.2 },
      top: { kind: "kurta", c: "stranger", shade: "stranger", inner: "stranger", hem: 26, hemW: 22, shW: 15, sleeve: "long", sw: [10, 9.5, 9] },
      bottom: { kind: "slim", c: "stranger", w: [12, 10, 9] },
      shoes: { c: "stranger", sole: "stranger", len: 19, flat: true },
      acc: ["tote"],
      posture: {}
    },
    stranger3: {
      id: "X",
      name: "Stranger",
      role: "",
      skin: "stranger",
      head: [16.5, 17],
      hair: "short2",
      body: { leg: 0.94, torso: 1.02, arm: 1, sh: 17, waist: 15, hip: 14, neckW: 5 },
      top: { kind: "hoodie", c: "stranger", shade: "stranger", inner: "stranger", hem: 14, hemW: 19, shW: 19, sleeve: "long", sw: [14, 13, 12] },
      bottom: { kind: "straight", c: "stranger", w: [16, 15, 14] },
      shoes: { c: "stranger", sole: "stranger", len: 22 },
      acc: [],
      posture: { lean: 2 }
    }
  };
  var ROLE_POSES = {
    fresher: { stand: "f-idle", three: "f-look", interact: "f-look-up", seat: "sit", end: "f-open", garba: "f-garba", dance: "f-dance" },
    senior: { stand: "s-pocket-front", three: "s-stand", interact: "s-turn-back", seat: "sit", point: "s-point", garba: "s-garba", dance: "s-dance" },
    muse: { stand: "m-stand", three: "m-adjust", interact: "m-play", seat: "sit", garba: "m-garba", dance: "m-play" },
    dancer: { stand: "d-stand", three: "stand-three", interact: "d-pull", seat: "sit", garba: "d-garba", dance: "d-twirl" },
    gamer: { stand: "g-stand", three: "g-phone", interact: "g-catchup", seat: "sit", garba: "g-garba", dance: "g-cheer" },
    lens: { stand: "p-stand", three: "p-check", interact: "p-shoot", seat: "sit", garba: "p-shoot", dance: "p-shoot" }
  };
  var WALK = {
    fresher: { stride: 22, arm: 20, elbow: 16, lean: 3, bounce: 3, note: "Short, careful steps that lengthen as he relaxes. Straps first, arms later." },
    senior: { stride: 27, arm: 12, elbow: 12, lean: -1, bounce: 2, hands: ["", "pocket"], note: "Long unhurried stride, near hand in the pocket, barely bobs. Never in a rush." },
    muse: { stride: 25, arm: 30, elbow: 24, lean: -3, bounce: 6, headBob: 5, note: "A bounce on every step and loose, swinging arms. Walks to a beat only he hears." },
    dancer: { stride: 21, arm: 16, elbow: 38, lean: -1, bounce: 2, toe: true, note: "Light and upright, pointed toes, soft elbows. The dupatta trails behind." },
    gamer: { stride: 15, arm: 22, elbow: 32, lean: 3, bounce: 4, note: "Quick short steps, leaning in, elbows bent. Always slightly behind, catching up." },
    lens: { stride: 16, arm: 0, elbow: 0, lean: 2, bounce: 2, hold: "camera-hands", fixedArms: [[-10, 82], [-4, 76]], note: "Drifts. Camera at chest height in both hands, ready to lift. One step behind the group." }
  };
  function torso2(c, view, T, kS) {
    kS = kS || 1;
    let { top: t, body: B } = c, out = "", sh = t.shW * kS, { hemW: hw, hem } = t, nw = B.neckW + 2;
    const W = { waist: B.waist + (t.round ? 4 : 0) };
    if (view === "side") {
      const back = -B.sh * 0.62 - (t.round ? 3 : 0), front = B.sh * 0.58 + (t.round ? 3 : 0), fl = t.kind === "kurta" ? 7 : t.long ? 2 : 0;
      const d = "M" + nf(back - 1 - fl) + "," + hem + "C" + nf(back - 3) + "," + nf(-T * 0.4) + " " + nf(back - 2) + "," + nf(-T + 10) + " " + nf(back + 4) + "," + nf(-T) + "L" + nf(front - 4) + "," + nf(-T) + "C" + nf(front + 2) + "," + nf(-T + 6) + " " + nf(front + 2 + (t.round ? 3 : 0)) + "," + nf(-T * 0.5) + " " + nf(front + fl) + "," + hem + "Z";
      out += path(d, t.c) + rect(back - 3, -T + 6, 6, T + hem - 6, 0, "shade");
      if (t.kind === "overshirt" || t.kind === "opencoat")
        out += path("M" + nf(front - 5) + "," + nf(-T) + "L" + nf(front) + "," + nf(-T + 6) + "L" + nf(front) + "," + hem + "L" + nf(front - 4) + "," + hem + "Z", t.inner);
      if (t.kind === "hoodie")
        out += path("M" + nf(back) + "," + nf(-T + 2) + "C" + nf(back - 6) + "," + nf(-T - 8) + " " + nf(back + 8) + "," + nf(-T - 10) + " " + nf(back + 12) + "," + nf(-T - 1) + "L" + nf(back + 4) + "," + nf(-T + 12) + "Z", t.shade) + rect(back + 4, hem - 5, front - back - 6, 5, 2, t.shade);
      if (t.kind === "kurta")
        for (let k = 0;k < 3; k++)
          out += circ(back + 5 + k * 6, hem - 4, 1.3, "mustard-300");
      if (t.kind === "vest")
        out += path("M" + nf(back + 2) + "," + nf(-T + 2) + "L" + nf(front - 3) + "," + nf(-T + 4) + "L" + nf(front) + "," + nf(hem - 2) + "L" + nf(back) + "," + nf(hem - 2) + "Z", t.inner) + rect(front - 9, -T * 0.45, 7, 8, 1.5, "shade");
      return out;
    }
    const k3 = view === "three" ? 0.84 : 1, sx = view === "three" ? 2.5 : 0, X = function(x) {
      return nf(x * k3 + sx);
    };
    const d2 = "M" + X(-hw) + "," + hem + "C" + X(-hw + 1) + "," + nf(hem - 14) + " " + X(-W.waist - 2) + "," + nf(-T * 0.35) + " " + X(-W.waist - 1) + "," + nf(-T * 0.55) + "C" + X(-W.waist) + "," + nf(-T + 18) + " " + X(-sh) + "," + nf(-T + 11) + " " + X(-sh + 0.5) + "," + nf(-T + 4.5) + "C" + X(-sh + 1.5) + "," + nf(-T) + " " + X(-nw - 7) + "," + nf(-T - 1.5) + " " + X(-nw - 3) + "," + nf(-T - 2.5) + "L" + X(nw + 3) + "," + nf(-T - 2.5) + "C" + X(nw + 7) + "," + nf(-T - 1.5) + " " + X(sh - 1.5) + "," + nf(-T) + " " + X(sh - 0.5) + "," + nf(-T + 4.5) + "C" + X(sh) + "," + nf(-T + 11) + " " + X(W.waist) + "," + nf(-T + 18) + " " + X(W.waist + 1) + "," + nf(-T * 0.55) + "C" + X(W.waist + 2) + "," + nf(-T * 0.35) + " " + X(hw - 1) + "," + nf(hem - 14) + " " + X(hw) + "," + hem + "Z";
    out += path(d2, t.c);
    out += path("M" + X(hw * 0.55) + "," + hem + "L" + X(hw) + "," + hem + "C" + X(hw - 1) + "," + nf(hem - 14) + " " + X(W.waist + 2) + "," + nf(-T * 0.35) + " " + X(W.waist + 1) + "," + nf(-T * 0.55) + "L" + X(W.waist * 0.6) + "," + nf(-T * 0.5) + "Z", "shade");
    if (view !== "back")
      out += path("M" + X(-sh + 1.5) + "," + nf(-T + 4) + "C" + X(-W.waist - 0.5) + "," + nf(-T + 18) + " " + X(-W.waist - 1.5) + "," + nf(-T * 0.3) + " " + X(-hw + 1) + "," + nf(hem - 6) + "L" + X(-hw + 5) + "," + nf(hem - 6) + "C" + X(-W.waist + 3) + "," + nf(-T * 0.3) + " " + X(-W.waist + 3.5) + "," + nf(-T + 18) + " " + X(-sh + 5.5) + "," + nf(-T + 5) + "Z", "cream-50", "opacity:.14");
    if (view === "back") {
      if (t.kind === "hoodie")
        out += path("M" + X(-12) + "," + nf(-T + 1) + "Q" + X(0) + "," + nf(-T - 4) + " " + X(12) + "," + nf(-T + 1) + "L" + X(9) + "," + nf(-T + 20) + "Q" + X(0) + "," + nf(-T + 27) + " " + X(-9) + "," + nf(-T + 20) + "Z", t.shade);
      if (t.kind === "kurta")
        for (let j = 0;j < 6; j++)
          out += circ((-hw + 6 + j * (2 * hw - 12) / 5) * k3 + sx, hem - 5, 1.3, "mustard-300");
      if (t.kind === "vest")
        out += path("M" + X(-sh + 3) + "," + nf(-T + 2) + "L" + X(sh - 3) + "," + nf(-T + 2) + "L" + X(hw - 3) + "," + nf(hem - 2) + "L" + X(-hw + 3) + "," + nf(hem - 2) + "Z", t.inner);
      return out;
    }
    if (t.kind === "overshirt" || t.kind === "opencoat") {
      const op = t.kind === "opencoat" ? 2 : 0;
      out += path("M" + X(-nw - op) + "," + nf(-T - 2) + "L" + X(nw + op) + "," + nf(-T - 2) + "L" + X(nw - 1 + op) + "," + hem + "L" + X(-nw + 1 - op) + "," + hem + "Z", t.inner);
      if (t.inner !== t.c)
        out += path("M" + X(-nw + 1) + "," + nf(-T - 2) + "Q" + X(0) + "," + nf(-T + 4) + " " + X(nw - 1) + "," + nf(-T - 2) + "Z", "shade");
      out += path("M" + X(-nw - 1 - op) + "," + nf(-T - 3) + "L" + X(-nw - 6 - op) + "," + nf(-T - 1) + "L" + X(-nw - 5 - op) + "," + nf(-T + 12) + "L" + X(-1 - op) + "," + nf(-T + 18) + "Z", t.shade) + path("M" + X(nw + 1 + op) + "," + nf(-T - 3) + "L" + X(nw + 6 + op) + "," + nf(-T - 1) + "L" + X(nw + 5 + op) + "," + nf(-T + 12) + "L" + X(1 + op) + "," + nf(-T + 18) + "Z", t.shade);
      out += path("M" + X(-nw - 6 - op) + "," + nf(-T - 1) + "L" + X(-nw - 9 - op) + "," + nf(-T + 7) + "L" + X(-nw - 5 - op) + "," + nf(-T + 12) + "Z", t.c) + path("M" + X(nw + 6 + op) + "," + nf(-T - 1) + "L" + X(nw + 9 + op) + "," + nf(-T + 7) + "L" + X(nw + 5 + op) + "," + nf(-T + 12) + "Z", t.c);
      const px0 = (-sh + 4.5) * k3 + sx;
      out += rect(px0, -T + 17, 8.5 * k3, 8, 1.6, t.shade) + rect(px0 - 0.5, -T + 16, 9.5 * k3, 3, 1.2, t.c) + '<path d="M' + nf(px0 - 0.5) + "," + nf(-T + 19) + "L" + nf(px0 + 9 * k3) + "," + nf(-T + 19) + '"' + ST("shade", 1) + "/>";
      out += '<path d="M' + X(-hw + 5) + "," + nf(hem - 8) + "Q" + X(-W.waist + 1) + "," + nf(hem - 15) + " " + X(-nw - 3) + "," + nf(hem - 13) + '"' + ST("shade", 1.2) + '/><path d="M' + X(hw - 5) + "," + nf(hem - 10) + "Q" + X(W.waist - 2) + "," + nf(hem - 16) + " " + X(nw + 3) + "," + nf(hem - 18) + '"' + ST("shade", 1.2) + "/>";
    }
    if (t.kind === "tee")
      out += path("M" + X(-nw) + "," + nf(-T - 1) + "Q" + X(0) + "," + nf(-T + 7) + " " + X(nw) + "," + nf(-T - 1) + "Z", t.shade) + path("M" + X(-5) + "," + nf(-T + 16) + "C" + X(-5) + "," + nf(-T + 12) + " " + X(5) + "," + nf(-T + 12) + " " + X(5) + "," + nf(-T + 16) + "C" + X(5) + "," + nf(-T + 20) + " " + X(1) + "," + nf(-T + 24) + " " + X(0) + "," + nf(-T + 25) + "C" + X(-1) + "," + nf(-T + 24) + " " + X(-5) + "," + nf(-T + 20) + " " + X(-5) + "," + nf(-T + 16) + "Z", "forest-800") + star4(2.5 * k3 + sx, -T + 17.5, 2.4, "mustard-300");
    if (t.kind === "hoodie") {
      out += path("M" + X(-13) + "," + nf(-T + 1) + "Q" + X(0) + "," + nf(-T + 15) + " " + X(13) + "," + nf(-T + 1) + "L" + X(9) + "," + nf(-T - 3) + "Q" + X(0) + "," + nf(-T + 7) + " " + X(-9) + "," + nf(-T - 3) + "Z", t.shade);
      out += path("M" + X(-12) + "," + nf(hem - 18) + "L" + X(12) + "," + nf(hem - 18) + "L" + X(14) + "," + nf(hem - 4) + "L" + X(-14) + "," + nf(hem - 4) + "Z", t.shade) + rect(-hw * k3 + sx, hem - 4, 2 * hw * k3, 4, 2, t.shade);
      out += pline([[-3 * k3 + sx, -T + 8], [-3.5 * k3 + sx, -T + 22]], "cream-50", 1.4) + pline([[3 * k3 + sx, -T + 8], [3.5 * k3 + sx, -T + 22]], "cream-50", 1.4);
    }
    if (t.kind === "kurta") {
      out += path("M" + X(-5) + "," + nf(-T - 1) + "L" + X(0) + "," + nf(-T + 12) + "L" + X(5) + "," + nf(-T - 1) + "Z", t.shade) + pline([[sx, -T + 12], [sx, -T + 30]], "mustard-300", 1.2);
      for (let i = 0;i < 6; i++)
        out += circ((-hw + 6 + i * (2 * hw - 12) / 5) * k3 + sx, hem - 5, 1.3, "mustard-300");
    }
    if (t.kind === "vest") {
      out += path("M" + X(-nw) + "," + nf(-T - 1) + "L" + X(0) + "," + nf(-T + 8) + "L" + X(nw) + "," + nf(-T - 1) + "Z", "cream-50");
      out += path("M" + X(-sh + 2) + "," + nf(-T + 2) + "L" + X(-nw - 1) + "," + nf(-T) + "L" + X(-2) + "," + nf(hem - 2) + "L" + X(-hw + 2) + "," + nf(hem - 2) + "Z", t.inner) + path("M" + X(sh - 2) + "," + nf(-T + 2) + "L" + X(nw + 1) + "," + nf(-T) + "L" + X(2) + "," + nf(hem - 2) + "L" + X(hw - 2) + "," + nf(hem - 2) + "Z", t.inner);
      out += rect((-hw + 4) * k3 + sx, hem - 16, 8 * k3, 9, 1.5, "shade") + rect((hw - 12) * k3 + sx, hem - 16, 8 * k3, 9, 1.5, "shade") + rect((-sh + 5) * k3 + sx, -T + 12, 7 * k3, 7, 1.5, "shade");
    }
    return out;
  }
  function face2(c, view, ex, down) {
    let ink = "hair-ink", o = "", ry = c.head[1], rx = c.head[0], dn = (down || 0) * 2.6, F = c.face || FACE0, er = F.eye || FACE0.eye, bw = F.brow || 1.6;
    if (view === "back")
      return "";
    const br = function(x1, y1, x2, y2) {
      return '<path d="M' + nf(x1) + "," + nf(y1 + dn) + "L" + nf(x2) + "," + nf(y2 + dn) + '"' + ST(ink, bw) + "/>";
    };
    const eye = function(x, y, kx) {
      return ell(x, y, er[0] * kx, er[1], ink) + circ(x + er[0] * 0.38 * kx, y - er[1] * 0.38, Math.max(0.45, er[0] * 0.3), "cream-50");
    };
    const happy = ex === "grin" || ex === "laugh" || ex === "shy" || ex === "easy";
    if (view === "side") {
      const ex0 = rx * 0.6, my0 = ry * 0.56;
      o += ex === "laugh" ? '<path d="M' + nf(ex0 - 2.5) + ",1Q" + nf(ex0) + ",-2 " + nf(ex0 + 2.5) + ',1"' + ST(ink, 1.6) + "/>" : '<g data-eyes="0.5">' + eye(ex0, 0.5, 0.85) + "</g>";
      o += br(ex0 - 3, -6, ex0 + 2.6, ex === "unsure" || ex === "curious" ? -8 : F.browFlat ? -6.2 : -6.8);
      if (ex === "talk" || ex === "grin" || ex === "laugh")
        o += path("M" + nf(rx * 0.7) + "," + nf(my0 - 1) + "Q" + nf(rx * 0.86) + "," + nf(my0 + 4) + " " + nf(rx * 1) + "," + nf(my0 - 0.5) + "Z", ink);
      else
        o += '<path d="M' + nf(rx * 0.72) + "," + nf(my0) + "Q" + nf(rx * 0.86) + "," + nf(my0 + 1.2) + " " + nf(rx * 0.98) + "," + nf(my0 - 0.6) + '"' + ST(ink, 1.5) + "/>";
      o += '<path d="M' + nf(rx * 1.02) + "," + nf(ry * 0.4) + "Q" + nf(rx * 0.92) + "," + nf(ry * 0.42) + " " + nf(rx * 0.9) + "," + nf(ry * 0.36) + '"' + ST("shade", 1.2) + "/>";
      if (happy)
        o += circ(ex0 - 3.5, 6, 2.6, "terracotta-300", "opacity:.55");
      return o;
    }
    let dx = view === "three" ? 4.5 : 0, look = ex === "unsure-look" ? -1.8 : ex === "curious" ? 1.5 : 0, eyeL = -6 + dx, eyeR = (view === "three" ? 4.5 : 6) + dx, ey = 1 + dn;
    if (ex === "focus-down")
      ey = 3;
    if (ex === "laugh")
      o += '<path d="M' + nf(eyeL - 2.4) + ",2Q" + nf(eyeL) + ",-1.5 " + nf(eyeL + 2.4) + ',2"' + ST(ink, 1.6) + "/>" + '<path d="M' + nf(eyeR - 2.4) + ",2Q" + nf(eyeR) + ",-1.5 " + nf(eyeR + 2.4) + ',2"' + ST(ink, 1.6) + "/>";
    else
      o += '<g data-eyes="' + nf(ey) + '">' + eye(eyeL + look, ey, 1) + eye(eyeR + look, ey, view === "three" ? 0.9 : 1) + "</g>";
    const by = F.browFlat ? -6 : -5.5;
    if (ex === "unsure" || ex === "unsure-look" || ex === "shy")
      o += br(eyeL - 3, -5, eyeL + 2.5, -7) + br(eyeR - 2.5, -7, eyeR + 3, -5);
    else if (ex === "focus" || ex === "focus-down")
      o += br(eyeL - 3, -6.5, eyeL + 2.5, -5) + br(eyeR - 2.5, -5, eyeR + 3, -6.5);
    else if (ex === "curious")
      o += br(eyeL - 3, -7.5, eyeL + 2.5, -8) + br(eyeR - 2.5, -8, eyeR + 3, -7.5);
    else if (ex !== "neutral" && !F.browFlat)
      o += '<path d="M' + nf(eyeL - 3) + "," + nf(dn - 5.5) + "Q" + nf(eyeL) + "," + nf(dn - 8) + " " + nf(eyeL + 3) + "," + nf(dn - 5.5) + '"' + ST(ink, bw) + '/><path d="M' + nf(eyeR - 3) + "," + nf(dn - 5.5) + "Q" + nf(eyeR) + "," + nf(dn - 8) + " " + nf(eyeR + 3) + "," + nf(dn - 5.5) + '"' + ST(ink, bw) + "/>";
    else
      o += br(eyeL - 3, by + 0.6, eyeL + 2.8, by - 0.4) + br(eyeR - 2.8, by - 0.4, eyeR + 3, by + 0.6);
    const ny = ry * 0.3 + dn * 0.5;
    if (view === "three")
      o += path("M" + nf(dx + 1.2) + "," + nf(ny - 4) + "C" + nf(dx + 3.6) + "," + nf(ny - 0.5) + " " + nf(dx + 4.6) + "," + nf(ny + 1.6) + " " + nf(dx + 1.6) + "," + nf(ny + 2.2) + "Z", "shade");
    else
      o += '<path d="M' + nf(-1.7) + "," + nf(ny + 0.6) + "Q0," + nf(ny + 2.4) + " " + nf(1.9) + "," + nf(ny + 0.4) + '"' + ST("shade", 1.4) + "/>" + (F.nose === "strong" ? '<path d="M1.2,' + nf(ny - 5) + "L1.8," + nf(ny) + '"' + ST("shade", 1.2) + "/>" : "");
    const mx = dx * 0.9, my = ry * 0.52 + dn * 0.6;
    if (ex === "grin" || ex === "laugh")
      o += path("M" + nf(mx - 5) + "," + nf(my - 1) + "Q" + nf(mx) + "," + nf(my + 7) + " " + nf(mx + 5) + "," + nf(my - 1) + "Z", ink) + path("M" + nf(mx - 2.5) + "," + nf(my + 2.6) + "Q" + nf(mx) + "," + nf(my + 4.6) + " " + nf(mx + 2.5) + "," + nf(my + 2.6) + "Z", "terracotta-300");
    else if (ex === "talk")
      o += ell(mx, my + 1, 2.6, 2.2, ink);
    else if (ex === "easy" || ex === "shy")
      o += '<path d="M' + nf(mx - 3.5) + "," + nf(my) + "Q" + nf(mx + 0.5) + "," + nf(my + 3.2) + " " + nf(mx + 4) + "," + nf(my - 0.6) + '"' + ST(ink, 1.5) + "/>";
    else if (ex === "unsure" || ex === "unsure-look")
      o += '<path d="M' + nf(mx - 2.5) + "," + nf(my + 1) + "Q" + nf(mx) + "," + nf(my + 0.2) + " " + nf(mx + 2.5) + "," + nf(my + 1.2) + '"' + ST(ink, 1.5) + "/>";
    else if (ex === "curious")
      o += ell(mx, my + 1, 1.6, 1.8, ink);
    else
      o += '<path d="M' + nf(mx - 2.5) + "," + nf(my + 0.6) + "L" + nf(mx + 2.5) + "," + nf(my + 0.6) + '"' + ST(ink, 1.5) + "/>";
    if (happy || ex === "curious")
      o += circ(eyeL - 3.5, my - 2.5, 2.8, "terracotta-300", "opacity:.5") + circ(eyeR + 3, my - 2.5, view === "three" ? 2.2 : 2.8, "terracotta-300", "opacity:.5");
    return o;
  }
  var FACE0 = { jaw: 0.9, chin: 0.46, eye: [1.9, 2.4], brow: 1.6 };
  function headShape(rx, ry, view, F) {
    const { jaw: jw, chin: cw } = F, q = function(x, y) {
      return nf(x) + "," + nf(y);
    };
    if (view === "back")
      return "M" + q(-rx, 0) + "C" + q(-rx, -ry * 0.56) + " " + q(-rx * 0.56, -ry) + " " + q(0, -ry) + "C" + q(rx * 0.56, -ry) + " " + q(rx, -ry * 0.56) + " " + q(rx, 0) + "C" + q(rx, ry * 0.5) + " " + q(rx * 0.6, ry * 0.95) + " " + q(0, ry * 0.97) + "C" + q(-rx * 0.6, ry * 0.95) + " " + q(-rx, ry * 0.5) + " " + q(-rx, 0) + "Z";
    if (view === "side")
      return "M" + q(-rx * 0.98, 0) + "C" + q(-rx * 0.98, -ry * 0.62) + " " + q(-rx * 0.5, -ry) + " " + q(rx * 0.05, -ry) + "C" + q(rx * 0.62, -ry) + " " + q(rx * 0.98, -ry * 0.58) + " " + q(rx, -ry * 0.12) + "C" + q(rx * 1.02, ry * 0.02) + " " + q(rx * 1, ry * 0.08) + " " + q(rx * 1.04, ry * 0.14) + "C" + q(rx * 1.19, ry * 0.3) + " " + q(rx * 1.21, ry * 0.36) + " " + q(rx * 1.05, ry * 0.41) + "C" + q(rx * 1.03, ry * 0.47) + " " + q(rx * 1.07, ry * 0.53) + " " + q(rx * 1.03, ry * 0.6) + "C" + q(rx * 1.01, ry * 0.66) + " " + q(rx * 1.03, ry * 0.72) + " " + q(rx * 0.97, ry * 0.8) + "C" + q(rx * (0.9 + cw * 0.1), ry * 0.94) + " " + q(rx * 0.78, ry * 1) + " " + q(rx * 0.55, ry * 0.98) + "C" + q(rx * 0.2, ry * (0.98 - jw * 0.04)) + " " + q(-rx * 0.15, ry * 0.8) + " " + q(-rx * 0.32, ry * 0.58) + "C" + q(-rx * 0.6, ry * 0.55) + " " + q(-rx * 0.98, ry * 0.35) + " " + q(-rx * 0.98, 0) + "Z";
    const sx = view === "three" ? 2 : 0, fx = view === "three" ? 0.94 : 1;
    return "M" + q(-rx, 0) + "C" + q(-rx, -ry * 0.56) + " " + q(-rx * 0.56, -ry) + " " + q(0, -ry) + "C" + q(rx * 0.56, -ry) + " " + q(rx, -ry * 0.56) + " " + q(rx, 0) + "C" + q(rx, ry * 0.34) + " " + q(rx * jw * fx + sx * 0.5, ry * 0.66) + " " + q(rx * cw + sx, ry * 0.9) + "C" + q(rx * cw * 0.5 + sx, ry * 1.02) + " " + q(-rx * cw * 0.5 + sx, ry * 1.02) + " " + q(-rx * cw + sx, ry * 0.9) + "C" + q(-rx * jw, ry * 0.66) + " " + q(-rx, ry * 0.34) + " " + q(-rx, 0) + "Z";
  }
  function head2(c, view, ex, hairCol, ho) {
    ho = ho || {};
    let H = ho.bare ? function() {
      return "";
    } : HAIR[c.hair] || HAIR.short2, h = hairCol || "hair-ink", s = c.skin, rx = c.head[0], ry = c.head[1], o = "", F = c.face || FACE0;
    const mono = CFG.mono || c.skin === "stranger";
    const earsShow = ho.bare || c.hair !== "braid" && c.hair !== "bucket" && c.hair !== "long2";
    const ear = function(x, flip) {
      return ell(x, 2, 3.3, 4.4, s) + (mono ? "" : ell(x + (flip ? -0.6 : 0.6), 2.3, 1.4, 2.4, "shade"));
    };
    if (view === "side") {
      o += path(headShape(rx, ry, "side", F), s);
      o += H("side", h, null, c);
      if (earsShow)
        o += ear(-1.5, false);
    } else if (view === "back") {
      if (earsShow)
        o += ell(-rx, 1.5, 3.2, 4.2, s) + ell(rx, 1.5, 3.2, 4.2, s);
      o += path(headShape(rx, ry, "back", F), s) + H("back", h, null, c);
    } else {
      if (earsShow)
        o += ear(-rx + (view === "three" ? 1 : 0), true) + (view === "three" ? "" : ear(rx, false));
      o += path(headShape(rx, ry, view, F), s);
      if (!mono)
        o += path("M" + nf(-rx * 0.9) + "," + nf(ry * 0.2) + "C" + nf(-rx * 0.86) + "," + nf(ry * 0.6) + " " + nf(-rx * F.jaw * 0.7) + "," + nf(ry * 0.8) + " " + nf(-rx * F.chin) + "," + nf(ry * 0.92) + "L" + nf(-rx * F.chin * 0.6) + "," + nf(ry * 0.84) + "C" + nf(-rx * 0.7) + "," + nf(ry * 0.7) + " " + nf(-rx * 0.8) + "," + nf(ry * 0.5) + " " + nf(-rx * 0.9) + "," + nf(ry * 0.2) + "Z", "cream-50", "opacity:.12");
      o += H(view, h, null, c);
    }
    if (!mono && !ho.noFace)
      o += face2(c, view, ex || "neutral", ho.down || 0);
    return o;
  }
  function accBehind(c, view, P) {
    let o = "", T = P.T;
    c.acc.forEach(function(a) {
      if (a === "backpack" && P.pack === "both") {
        if (view === "front") {
          const pw = Math.max(c.body.sh, c.top.shW) + 4;
          o += rect(-pw, -T + 4 - P.slump * 2, 2 * pw, 44, 11, "forest-900");
        }
        if (view === "three")
          o += rect(-c.body.sh - 13, -T + 6 - P.slump * 2, 22, 44, 9, "forest-800") + star4(-c.body.sh - 4, -T + 20 - P.slump * 2, 3.5, "mustard-500");
      }
      if (a === "backpack" && P.pack === "one") {
        if (view === "front")
          o += grp("rotate(-8 " + c.body.sh + " " + (-T + 4) + ")", rect(c.body.sh * 0.1, -T + 13, c.body.sh + 9, 42, 10, "forest-900"));
        if (view === "three")
          o += grp("rotate(10 " + -c.body.sh + " " + (-T + 6) + ")", rect(-c.body.sh - 12, -T + 14, 22, 42, 9, "forest-800") + star4(-c.body.sh - 3, -T + 28, 3.5, "mustard-500"));
      }
      if (a === "guitar-back") {
        if (view === "front" || view === "three")
          o += grp("translate(" + (-c.body.sh + 5) + "," + (-T + 8) + ") rotate(-22)", rect(-3.5, -48, 7, 46, 2, "forest-900") + rect(-6, -60, 12, 14, 3.5, "forest-900") + circ(-3, -56, 1.4, "mustard-300") + circ(3, -56, 1.4, "mustard-300") + circ(-3, -51, 1.4, "mustard-300") + circ(3, -51, 1.4, "mustard-300"));
      }
      if (a === "dupatta") {
        if (view === "side")
          o += path("M-8," + (-T + 2) + "C-26," + (-T + 20) + " -30,-6 -34,20C-28,18 -22,8 -12," + (-T + 22) + "Z", "terracotta-300");
        if (view === "front" || view === "three")
          o += path("M" + (c.body.sh - 2) + "," + (-T + 2) + "C" + (c.body.sh + 14) + "," + (-T + 24) + " " + (c.body.sh + 12) + ",-4 " + (c.body.sh + 20) + ",22L" + (c.body.sh + 9) + ",20C" + (c.body.sh + 6) + ",-2 " + (c.body.sh + 4) + "," + (-T + 24) + " " + (c.body.sh - 6) + "," + (-T + 8) + "Z", "terracotta-300");
      }
      if (a === "tote" && view !== "back")
        o += rect(c.body.sh - 2, -T * 0.4, 14, 18, 3, "stranger");
    });
    return o;
  }
  function accOver(c, view, P, part) {
    let o = "", T = P.T, sh = c.body.sh, psh = Math.max(sh, c.top.shW * (P.kS || 1) - 1);
    c.acc.forEach(function(a) {
      if (part === "pack" && a !== "backpack")
        return;
      if (a === "backpack" && (P.pack === "both" || P.pack === "one") && (view !== "back" || part === "pack")) {
        const one = P.pack === "one";
        if (view === "back") {
          if (one)
            o += pline([[psh - 6, -T], [psh - 3, -T + 14]], "forest-800", 4);
          o += grp(one ? "translate(5,9) rotate(" + nf(9 + (P.packRot || 0)) + " " + psh + " " + (-T + 6) + ")" : "translate(0," + nf(-P.slump * 2) + ") rotate(" + nf(P.packRot || 0) + " 0 " + (-T + 6) + ")", rect(-psh - 3, -T + 5, 2 * psh + 6, 48, 11, "forest-800") + pline([[-6, -T + 6], [-5, -T - 2], [5, -T - 2], [6, -T + 6]], "forest-800", 3.6) + rect(-psh + 2, -T + 30, 2 * psh - 4, 20, 7, "forest-700") + pline([[-psh + 5, -T + 30], [psh - 5, -T + 30]], "mustard-500", 1.6) + star4(0, -T + 18, 5, "mustard-500") + rect(psh - 5, -T + 36, 4, 9, 2, "terracotta-500") + rect(-psh - 3, -T + 5, 6, 48, 0, "pshade", "opacity:.7"));
        }
        if (view === "side")
          o += grp((one ? "translate(-2,8) " : "") + "rotate(" + nf((P.packRot || 0) + (one ? 9 : 0)) + " " + -sh * 0.6 + " " + (-T + 6) + ")", rect(-sh * 0.62 - 20, -T + 5, 21, 46, 8, "forest-800") + rect(-sh * 0.62 - 22, -T + 25, 9, 20, 4, "forest-700") + star4(-sh * 0.62 - 10, -T + 18, 4, "mustard-500")) + pline([[2, -T + 1], [6, -T + 30]], "forest-800", 4.4);
        const kx = P.kS || 1;
        if (view === "front")
          o += (one ? "" : pline([[-10 * kx, -T + 1], [-11.5 * kx, -T + 36]], "forest-800", 5)) + pline([[10 * kx, -T + 1], [11.5 * kx, -T + 36]], "forest-800", 5);
        if (view === "three")
          o += (one ? "" : pline([[-6, -T + 1], [-7, -T + 34]], "forest-800", 4.6)) + pline([[12 * kx, -T + 1], [12 * kx, -T + 34]], "forest-800", 4.6);
      }
      if (a === "pin" && (view === "front" || view === "three"))
        o += circ(view === "three" ? 12 : -sh + 7.5, -T + 13, 3.2, "mustard-500") + star4(view === "three" ? 12 : -sh + 7.5, -T + 13, 2.2, "forest-800");
      if (a === "lanyard") {
        if (view === "front" || view === "three") {
          const dx = view === "three" ? 3 : 0;
          o += pline([[-5 + dx, -T], [dx, -T + 24], [5 + dx, -T]], "mustard-500", 1.8) + rect(-5 + dx, -T + 23, 10, 13, 2, "cream-50") + rect(-3 + dx, -T + 27, 6, 2.4, 1, "forest-800") + star4(dx, -T + 32.5, 2, "terracotta-500");
        }
        if (view === "side")
          o += pline([[3, -T], [8, -T + 22]], "mustard-500", 1.8) + rect(5, -T + 21, 6, 12, 1.6, "cream-50");
        if (view === "back")
          o += pline([[-6, -T], [0, -T + 4], [6, -T]], "mustard-500", 1.8);
      }
      if (a === "guitar-back") {
        if (view === "back")
          o += grp("rotate(-18 0 " + -T * 0.4 + ")", path("M0," + (-T - 50) + "L0," + (-T - 2), "none") + rect(-3.5, -T - 44, 7, 40, 2, "forest-900") + rect(-6, -T - 56, 12, 13, 3, "forest-900") + ell(0, -T * 0.6, 15, 17, "forest-700") + ell(0, -T * 0.1, 19, 21, "forest-700") + path("M-17," + nf(-T * 0.1) + "C-17," + nf(-T * 0.1 - 30) + " 17," + nf(-T * 0.1 - 30) + " 17," + nf(-T * 0.1), "none") + pline([[-15, -T * 0.05], [-13, -T * 0.6], [13, -T * 0.6], [15, -T * 0.05]], "mustard-500", 1.4) + rect(-6, -T * 0.3, 12, 8, 2, "forest-900"));
        if (view === "front" || view === "three")
          o += pline([[-sh + 3, -T + 1], [sh - 2, -T * 0.25]], "forest-900", 3.4);
        if (view === "side")
          o += grp("translate(-14,0) rotate(-16)", rect(-3.5, -T * 0.55 - 58, 7, 48, 2, "forest-900") + rect(-6, -T * 0.55 - 70, 12, 14, 3.5, "forest-900") + ell(0, -T * 0.55, 12, 14, "forest-700") + ell(-1, -T * 0.1, 15, 18, "forest-700") + pline([[-12, -T * 0.05], [-11, -T * 0.55], [-6, -T * 0.75]], "mustard-500", 1.4)) + pline([[2, -T + 1], [-2, -T * 0.4]], "forest-900", 3.2);
      }
      if (a === "camera2" && !P.camFace && !P.camHands) {
        if (view === "front" || view === "three") {
          const cx = view === "three" ? 8 : 4;
          o += pline([[-sh + 3, -T + 1], [cx, -18]], "cloth-charcoal", 2.2) + rect(cx - 9, -24, 18, 12, 3, "cloth-charcoal") + circ(cx, -18, 4, "cream-200") + circ(cx, -18, 2, "cloth-charcoal");
        }
        if (view === "side")
          o += pline([[0, -T + 1], [6, -20]], "cloth-charcoal", 2.2) + rect(2, -25, 14, 11, 3, "cloth-charcoal") + circ(14, -19.5, 3.6, "cream-200");
        if (view === "back")
          o += pline([[sh - 3, -T + 1], [-6, -18]], "cloth-charcoal", 2.2);
      }
    });
    return o;
  }
  function accNeck(c, view) {
    let o = "";
    if (c.acc.indexOf("headphones") > -1) {
      if (view === "front" || view === "three") {
        const dx = view === "three" ? 2 : 0;
        o += path("M" + (-13 + dx) + ",2C" + (-13 + dx) + ",12 " + (13 + dx) + ",12 " + (13 + dx) + ",2", "none") + pline([[-12 + dx, 1], [-10 + dx, 8], [10 + dx, 8], [12 + dx, 1]], "forest-800", 3) + rect(-17 + dx, -4, 8, 11, 3.5, "forest-800") + rect(9 + dx, -4, 8, 11, 3.5, "forest-800") + rect(-15 + dx, -2, 3, 7, 1.5, "mustard-500");
      }
      if (view === "side")
        o += rect(-4, 0, 9, 11, 3.5, "forest-800") + pline([[-8, 5], [10, 8]], "forest-800", 3);
      if (view === "back")
        o += pline([[-12, 2], [0, 6], [12, 2]], "forest-800", 3);
    }
    return o;
  }
  function held2(kind, hand, other, view, c) {
    if (kind === "dandiya")
      return grp("translate(" + nf(hand[0]) + "," + nf(hand[1]) + ") rotate(-28)", dandiyaStick()) + grp("translate(" + nf(other[0]) + "," + nf(other[1]) + ") rotate(32)", dandiyaStick());
    if (kind === "phone")
      return grp("translate(" + nf(hand[0]) + "," + nf(hand[1] - 4) + ") rotate(-12)", rect(-6, -11, 12, 20, 2.5, "cloth-charcoal") + rect(-4.5, -9, 9, 15, 1.5, "mustard-300") + star4(0, -2, 3, "forest-800"));
    if (kind === "camera-up")
      return grp("translate(" + nf(hand[0]) + "," + nf(hand[1] - 6) + ")", rect(-10, -8, 20, 14, 3, "cloth-charcoal") + rect(-6, -11, 7, 4, 1.4, "cloth-charcoal") + circ(4, -1, 2, "mustard-300"));
    if (kind === "camera-hands" && view === "side") {
      const mx = (hand[0] + other[0]) / 2, my = (hand[1] + other[1]) / 2;
      return rect(mx - 9, my - 9, 16, 13, 3, "cloth-charcoal") + rect(mx + 6, my - 7, 7, 9, 2, "cloth-charcoal") + rect(mx + 12, my - 6, 2, 7, 1, "cream-200") + rect(mx - 6, my - 12, 6, 4, 1.4, "cloth-charcoal");
    }
    if (kind === "camera-hands")
      return rect((hand[0] + other[0]) / 2 - 10, (hand[1] + other[1]) / 2 - 8, 20, 13, 3, "cloth-charcoal") + circ((hand[0] + other[0]) / 2, (hand[1] + other[1]) / 2 - 1.5, 4, "cream-200") + rect((hand[0] + other[0]) / 2 - 6, (hand[1] + other[1]) / 2 - 7, 12, 6, 1, "mustard-300");
    return "";
  }
  function packDown(x, y, s) {
    return grp("translate(" + nf(x) + "," + nf(y) + ") scale(" + nf(s || 1) + ")", ell(0, 0, 24, 4, "shade") + rect(-19, -46, 38, 46, 11, "forest-800") + pline([[-7, -46], [-6, -53], [6, -53], [7, -46]], "forest-800", 3.4) + rect(-14, -22, 28, 20, 7, "forest-700") + pline([[-11, -22], [11, -22]], "mustard-500", 1.6) + star4(0, -33, 5, "mustard-500") + rect(12, -18, 4, 9, 2, "terracotta-500") + rect(-19, -46, 6, 46, 0, "shade", "opacity:.7"));
  }
  function footShadow(x, y, w, c) {
    return ell(x, y, w, w * 0.16, c || "shade");
  }
  function dandiyaStick() {
    return rect(-2, -26, 4, 40, 2, "terracotta-500") + rect(-2, -20, 4, 4, 0, "mustard-500") + rect(-2, -10, 4, 4, 0, "cream-50") + rect(-2, 0, 4, 4, 0, "mustard-500");
  }
  function guitarShape() {
    return grp("rotate(-38)", rect(-2.6, -62, 5.2, 46, 1.6, "forest-800") + rect(-4.4, -72, 8.8, 12, 2.6, "forest-900") + circ(0, -8, 12.4, "terracotta-500") + circ(0, 8, 15.6, "terracotta-500") + circ(0, -1, 5, "forest-900") + rect(-6, 13, 12, 3, 1.4, "forest-900") + path("M-12,0C-12,-6 12,-6 12,0", "none"));
  }
  // packages/art/src/cast/poses.ts
  var POSES = {
    "f-idle": { view: "front", slump: 1, head: -3, a: [[-7, 160], [7, -160]], l: [[-3, 0], [3, 0]], hands: ["strap", "strap"], face: "unsure" },
    "f-idle-back": { view: "back", slump: 1, a: [[-8, 6], [8, -6]], l: [[-3, 0], [3, 0]] },
    "f-arc-1": { view: "front", slump: 1, head: -2, a: [[-5, 163], [5, -163]], l: [[-2, 0], [2, 0]], hands: ["strap", "strap"], face: "unsure" },
    "f-arc-2": { view: "front", slump: 0.75, head: 7, a: [[-122, -146], [6, -160]], l: [[-3, 0], [4, 0]], hands: ["", "strap"], face: "shy", behindHead: "L" },
    "f-arc-3": { view: "three", slump: 0.45, lean: -3, head: -6, a: [[2, 165], [22, -70]], l: [[-3, 0], [6, 0]], hands: ["strap", ""], face: "laugh" },
    "f-arc-4": { view: "three", slump: 0.15, pack: "one", head: -5, a: [[-4, 10], [52, -60]], l: [[-6, 0], [12, -2]], face: "grin" },
    "f-arc-5": { view: "front", slump: 0, pack: "hand", packHand: "L", lean: -1, head: -4, a: [[-8, 4], [36, -18]], l: [[-9, 0], [9, 0]], face: "grin" },
    "f-look": { view: "three", slump: 0.8, head: -8, a: [[2, 165], [12, -10]], l: [[-2, 0], [5, 0]], hands: ["strap", ""], face: "unsure-look" },
    "f-look-up": { view: "side", slump: 0.6, head: -12, a: [[4, 160], [-2, 158]], l: [[-6, 0], [6, 0]], hands: ["strap", "strap"], face: "curious" },
    "f-wave-shy": { view: "front", slump: 0.6, head: 4, a: [[-7, 160], [24, -132]], l: [[-3, 0], [4, 0]], hands: ["strap", ""], face: "shy" },
    "f-neck": { view: "three", slump: 0.7, head: 6, a: [[4, 160], [128, 140]], l: [[-2, 0], [5, 0]], hands: ["strap", ""], face: "shy", behindHead: "R" },
    "f-open": { view: "front", slump: 0, lean: -2, head: -3, a: [[-30, 8], [30, -8]], l: [[-8, 0], [8, 0]], face: "grin" },
    "f-laugh": { view: "three", slump: 0, lean: -6, head: -10, a: [[-6, 120], [18, -100]], l: [[-4, 0], [7, 0]], face: "laugh" },
    "f-pulled": { view: "side", lean: -6, head: -4, a: [[-10, 20], [72, -6]], l: [[18, 0], [-14, 22]], face: "laugh" },
    "f-walk-shy-a": { view: "side", walk: true, slump: 1, lean: 3, a: [[2, 160], [-2, 158]], l: [[-14, 16], [14, -2]], hands: ["strap", "strap"], face: "unsure" },
    "f-walk-shy-b": { view: "side", walk: true, slump: 1, lean: 3, a: [[2, 160], [-2, 158]], l: [[14, -2], [-14, 16]], hands: ["strap", "strap"], face: "unsure" },
    "f-pose": { view: "front", head: 6, a: [[-12, 10], [150, 30]], l: [[-6, 0], [8, 0]], face: "grin" },
    "f-dance": { view: "front", lean: -4, head: -8, a: [[-140, -30], [62, -96]], l: [[-10, 0], [16, -30]], face: "laugh", bounce: -4 },
    "f-garba": { view: "three", lean: -3, head: -6, a: [[-110, -50], [80, 60]], l: [[-8, 0], [22, -40]], face: "grin", hold: "dandiya" },
    "walk-a": { view: "side", walk: true, lean: 3, a: [[6, 14], [-6, 14]], l: [[-6, 6], [6, 0]] },
    "walk-b": { view: "side", walk: true, lean: 4, a: [[26, 22], [-24, 12]], l: [[-22, 26], [24, -4]] },
    "walk-c": { view: "side", walk: true, lean: 3, bounce: -3, a: [[4, 16], [-4, 16]], l: [[-2, 48], [6, 0]] },
    "walk-d": { view: "side", walk: true, lean: 4, a: [[-24, 12], [26, 22]], l: [[24, -4], [-22, 26]] },
    "walk-back-a": { view: "back", a: [[-9, 5], [7, -3]], l: [[-4, 0], [4, 0]], lift: "L" },
    "walk-back-b": { view: "back", a: [[-6, 3], [10, -6]], l: [[-4, 0], [4, 0]], lift: "R" },
    "s-pocket-front": { view: "front", head: 4, a: [[-18, 46], [12, -4]], l: [[-2, 0], [12, -4]], hands: ["pocket", ""], face: "easy" },
    "s-stand": { view: "three", head: 4, a: [[8, -40], [26, 30]], l: [[-2, 0], [12, -6]], hands: ["pocket", ""], face: "easy" },
    "s-walk-relaxed": { view: "side", walk: true, lean: 1, a: [[14, -50], [-20, 18]], l: [[-18, 22], [20, -4]], hands: ["", "pocket"] },
    "s-turn-back": { view: "side", lean: 0, headTurn: true, head: -4, a: [[16, -50], [-30, 60]], l: [[-10, 8], [10, 0]], hands: ["", ""], face: "talk" },
    "s-you-new": { view: "three", lean: 3, head: 10, a: [[8, -40], [16, 12]], l: [[-4, 0], [14, -4]], hands: ["pocket", ""], face: "grin" },
    "s-point": { view: "three", lean: 3, a: [[-6, 2], [96, -8]], l: [[-6, 0], [12, -4]], hands: ["", ""], face: "talk" },
    "s-lean": { view: "side", lean: -8, a: [[-40, 30], [8, -60]], l: [[14, 0], [-12, 24]], hands: ["", "pocket"], face: "easy" },
    "s-arm-around": { view: "front", lean: 2, head: 6, a: [[-16, 40], [104, -10]], l: [[-4, 0], [8, 0]], hands: ["pocket", ""], face: "grin" },
    "s-intro": { view: "three", lean: 2, head: 6, a: [[-96, 40], [60, -40]], l: [[-6, 0], [10, -4]], face: "grin" },
    "s-dance": { view: "front", lean: 3, head: 6, a: [[-120, -60], [24, -30]], l: [[-12, 0], [10, 0]], hands: ["", ""], face: "laugh" },
    "s-garba": { view: "three", lean: 2, head: 4, a: [[-100, -40], [90, 40]], l: [[-10, 0], [20, -36]], face: "grin", hold: "dandiya" },
    "m-stand": { view: "front", head: 4, a: [[-8, 6], [-40, 150]], l: [[-4, 0], [8, -2]], face: "easy" },
    "m-adjust": { view: "three", head: 8, a: [[30, -70], [-6, 150]], l: [[-6, 0], [8, -2]], face: "easy" },
    "m-play": { view: "front", head: -6, a: [[-10, -149], [20, -80]], l: [[-6, 0], [8, 0]], face: "grin", hold: "guitar" },
    "m-laugh": { view: "three", lean: -8, head: -12, a: [[-10, 110], [20, -120]], l: [[-6, 0], [10, 0]], face: "laugh" },
    "m-garba": { view: "three", lean: -4, head: -4, a: [[-120, -30], [70, 70]], l: [[-6, 0], [24, -44]], face: "laugh", hold: "dandiya" },
    "d-stand": { view: "front", head: -2, a: [[-14, 34], [14, -34]], l: [[-2, 0], [10, -4]], face: "easy" },
    "d-pull": { view: "side", lean: 10, head: -6, a: [[60, -10], [-78, 4]], l: [[-28, 30], [28, -6]], face: "grin" },
    "d-garba": { view: "front", lean: -5, head: -6, a: [[-120, -40], [72, 80]], l: [[-6, 0], [24, -46]], face: "grin", hold: "dandiya" },
    "d-twirl": { view: "three", lean: -6, head: -10, a: [[-150, -20], [110, 20]], l: [[-4, 0], [30, -60]], face: "laugh" },
    "g-stand": { view: "front", head: 2, a: [[-12, 58], [12, -58]], l: [[-4, 0], [4, 0]], hands: ["pocket", "pocket"], face: "easy" },
    "g-phone": { view: "three", head: 6, a: [[-8, 6], [60, -70]], l: [[-4, 0], [8, 0]], face: "grin", hold: "phone" },
    "g-catchup": { view: "side", walk: true, lean: 12, a: [[60, 60], [-50, 20]], l: [[-34, 50], [40, -10]], face: "grin" },
    "g-wave-far": { view: "front", a: [[-12, 6], [150, 20]], l: [[-4, 0], [5, 0]], face: "grin" },
    "g-cheer": { view: "front", a: [[-150, -14], [150, 14]], l: [[-8, 0], [8, 0]], face: "laugh", bounce: -6 },
    "g-garba": { view: "three", lean: 4, head: 2, a: [[-90, -60], [96, 30]], l: [[-8, 0], [18, -30]], face: "grin", hold: "dandiya" },
    "p-stand": { view: "front", head: 4, a: [[-12, 10], [18, -78]], l: [[-4, 0], [4, 0]], face: "easy" },
    "p-shoot": { view: "three", head: 2, a: [[-96, -142], [96, 142]], l: [[-10, 0], [10, -6]], face: "focus", hold: "camera-face" },
    "p-check": { view: "front", head: 14, a: [[-20, 128], [20, -128]], l: [[-3, 0], [3, 0]], face: "focus-down", hold: "camera-hands" },
    "sit-back": { view: "back", sit: 50, legs: false, a: [[-12, 8], [12, -8]] },
    "sit-back-hug": { view: "back", sit: 50, legs: false, a: [[-12, 8], [104, -8]] },
    "sit-back-hugL": { view: "back", sit: 50, legs: false, a: [[-104, 8], [12, -8]] },
    "sit-back-lean": { view: "back", sit: 50, legs: false, lean: -10, head: -6, a: [[-40, 2], [40, -2]] },
    "sit-back-save": { view: "back", sit: 50, legs: false, lean: 3, a: [[-12, 8], [40, 4]] },
    "sit-back-turn": { view: "back", sit: 50, legs: false, lean: 4, headView: "side", head: -4, a: [[-12, 8], [40, 4]], face: "grin" },
    "sit-back-pat": { view: "back", sit: 50, legs: false, lean: 4, headView: "side", head: -6, a: [[-12, 8], [46, -12]], face: "grin" },
    "sit-back-scoot": { view: "back", sit: 50, legs: false, lean: 7, a: [[-34, 12], [10, -6]] },
    "sit-back-down": { view: "back", sit: 66, legs: false, lean: 0, a: [[-20, 10], [20, -10]] },
    "sit-back-photo": { view: "back", sit: 50, legs: false, a: [[-12, 8], [164, -8]], hold: "camera-up" },
    "sit-back-look": { view: "back", sit: 50, legs: false, headView: "side", head: 4, a: [[-12, 8], [12, -8]], face: "grin" },
    "sit-front-lean": { view: "front", sit: 50, lean: 4, head: 8, a: [[-40, 60], [20, -30]], l: [[-70, 64], [74, -70]], short: true, face: "laugh" },
    stand: { view: "front", a: [[-10, 6], [10, -6]], l: [[-3, 0], [3, 0]], face: "neutral" },
    "stand-three": { view: "three", a: [[-4, 8], [12, -6]], l: [[-3, 0], [6, 0]], face: "neutral" },
    "stand-side": { view: "side", a: [[4, 10], [-4, 10]], l: [[-4, 0], [4, 0]], face: "neutral" },
    "stand-back": { view: "back", a: [[-8, 6], [8, -6]], l: [[-3, 0], [3, 0]] },
    wave: { view: "front", a: [[-10, 6], [138, 26]], l: [[-3, 0], [4, 0]], face: "grin" },
    sit: { view: "side", sit: 50, a: [[20, 34], [34, 40]], l: [[88, -90], [92, -94]], face: "easy" },
    "sit-front": { view: "front", sit: 50, lean: -3, a: [[-30, 50], [30, -50]], l: [[-80, 70], [80, -70]], short: true, face: "grin" },
    cheer: { view: "front", a: [[-150, -14], [150, 14]], l: [[-7, 0], [7, 0]], face: "laugh", bounce: -6 },
    "talk-side": { view: "side", a: [[-6, 8], [48, 64]], l: [[-6, 0], [6, 0]], face: "talk" },
    "greet-side": { view: "side", a: [[-6, 8], [74, 6]], l: [[-7, 0], [7, 0]], face: "grin" }
  };
  var DANCE = { muse: ["m-play", "m-strum"], fresher: ["f-dance", "f-dance-b"], senior: ["s-dance", "cheer"], dancer: ["d-twirl", "d-garba"], gamer: ["g-cheer", "g-wave-far"], lens: ["p-shoot", "p-check"] };
  Object.assign(POSES, {
    "fb-idle": { view: "back", slump: 1, a: [[-20, 146], [20, -146]], l: [[-3, 0], [3, 0]], hands: ["strap", "strap"] },
    "fb-hitch": { view: "back", slump: 1, shrug: 6, a: [[-26, 128], [26, -128]], l: [[-3, 0], [3, 0]], hands: ["strap", "strap"], packRot: -4 },
    "fb-settle": { view: "back", slump: 0.95, shrug: -1, a: [[-18, 150], [18, -150]], l: [[-3, 0], [3, 0]], hands: ["strap", "strap"], packRot: 3 },
    "fb-up": { view: "back", slump: 0.72, a: [[-18, 150], [18, -150]], l: [[-3, 0], [3, 0]], hands: ["strap", "strap"] },
    "fb-shift": { view: "back", slump: 0.75, hipShift: -3, lean: -1.5, a: [[-18, 150], [18, -150]], l: [[-4, 0], [2, 0]], hands: ["strap", "strap"], liftK: [0, 0.12] },
    "s-hey": { view: "three", lean: 2, head: 4, a: [[8, -40], [104, 48]], l: [[-4, 0], [14, -4]], hands: ["pocket", "wave"], face: "grin" },
    "s-hey-antic": { view: "three", lean: 3, head: 6, a: [[8, -40], [30, 30]], l: [[-4, 0], [14, -4]], hands: ["pocket", ""], face: "grin" },
    "s-stop": { view: "side", lean: -1, a: [[8, 12], [-20, 18]], l: [[-6, 2], [6, 0]], hands: ["", "pocket"], face: "curious" },
    "s-weight": { view: "three", lean: 1, hipShift: 3, head: 3, a: [[8, -40], [16, 10]], l: [[-6, 0], [14, -6]], hands: ["pocket", ""], face: "easy" },
    "s-point-up": { view: "three", lean: 1, head: -5, a: [[-6, 4], [132, -16]], l: [[-6, 0], [12, -4]], hands: ["", "point"], face: "talk" },
    "s-walk-on": { view: "side", lean: 2, a: [[10, 14], [-20, 18]], l: [[-6, 4], [8, 0]], hands: ["", "pocket"], face: "talk" },
    "f-away": { view: "three", slump: 0.9, head: -6, a: [[2, 165], [10, -8]], l: [[-2, 0], [5, 0]], hands: ["strap", ""], face: "unsure-look" },
    "f-startle": { view: "three", slump: 0.9, shrug: 2, head: 2, a: [[2, 165], [-6, 128]], l: [[-2, 0], [5, 0]], hands: ["strap", "strap"], face: "unsure" },
    "f-turn": { view: "front", slump: 0.95, head: 2, a: [[-7, 160], [7, -160]], l: [[-3, 0], [3, 0]], hands: ["strap", "strap"], face: "unsure" },
    "f-hesitate": { view: "three", slump: 0.85, head: 7, a: [[2, 165], [126, 142]], l: [[-4, 0], [4, 0]], hands: ["strap", ""], face: "shy", behindHead: "R" },
    "f-relax": { view: "three", slump: 0.58, lean: -1, head: -5, a: [[2, 165], [14, -10]], l: [[-3, 0], [6, 0]], hands: ["strap", ""], face: "easy" },
    "m-strum": { view: "front", head: -2, a: [[-10, -149], [34, -102]], l: [[-6, 0], [10, -3]], face: "laugh", hold: "guitar" },
    "f-dance-b": { view: "front", lean: 3, head: 6, a: [[-62, 96], [140, 30]], l: [[-16, 30], [10, 0]], face: "grin", bounce: -2 },
    "f-walk-open": { view: "side", slump: 0.45, a: [[4, 12], [-4, 12]], l: [[-4, 0], [4, 0]], face: "easy" },
    "f-walk-ready": { view: "side", slump: 0.62, a: [[4, 160], [-4, 12]], l: [[-4, 0], [4, 0]], hands: ["strap", ""], face: "easy" },
    "m-wave": { view: "three", lean: -3, head: -4, a: [[-10, 110], [110, 40]], l: [[-6, 0], [10, 0]], hands: ["", "wave"], face: "grin" },
    "p-lift": { view: "three", head: 4, a: [[-30, 128], [30, -128]], l: [[-10, 0], [10, -6]], face: "grin", hold: "camera-hands" }
  });
  // packages/art/src/core/icons.ts
  var ICON = {
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    "arrow-ne": '<path d="M7 17L17 7M9 7h8v8"/>',
    "arrow-left": '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    "arrow-down": '<path d="M12 4v15M6 13l6 6 6-6"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    menu: '<path d="M4 9h16M4 15h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0112 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    photo: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="12" cy="12" r="3.2"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r="0.6" fill="currentColor"/>',
    whatsapp: '<path d="M5 19l1.2-3.6A7.5 7.5 0 1112 19.5a7.6 7.6 0 01-3.4-.8z"/>',
    mail: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
    form: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 9h6M9 13h6M9 17h3"/>'
  };
  function icon(name, size, extra) {
    const s = size || 18;
    return '<svg class="rb-ic" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || "") + ">" + (ICON[name] || "") + "</svg>";
  }
  // packages/art/src/core/math.ts
  function rad(a) {
    return a * Math.PI / 180;
  }
  function rot(p, deg) {
    const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
    return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
  }
  function add(a, b) {
    return [a[0] + b[0], a[1] + b[1]];
  }
  function limbEnd(j, deg, len) {
    return [j[0] + Math.sin(rad(deg)) * len, j[1] + Math.cos(rad(deg)) * len];
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function() {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function seg(p, a, b) {
    return clamp((p - a) / (b - a), 0, 1);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function eo(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  function stepQ(t, n) {
    return Math.floor(clamp(t, 0, 1) * n) / n;
  }
  function bump(p, a, b) {
    const t = seg(p, a, b);
    return t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI);
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0;i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % 1e4 / 1e4;
  }
  var EASES = {
    linear: function(t) {
      return t;
    },
    inOut: function(t) {
      return (1 - Math.cos(Math.PI * t)) / 2;
    },
    out: function(t) {
      return 1 - Math.pow(1 - t, 3);
    },
    in: function(t) {
      return t * t * t;
    },
    back: function(t) {
      const k = 1.4;
      t = t - 1;
      return 1 + (k + 1) * t * t * t + k * t * t;
    },
    antic: function(t) {
      const k = 0.9;
      return t * t * ((k + 1) * t - k);
    },
    soft: function(t) {
      return t * t * (3 - 2 * t);
    },
    cruise: function(t) {
      return cruiseE(t, 0.22, 0.28);
    },
    cruiseOut: function(t) {
      return cruiseE(t, 0, 0.3);
    },
    cruiseIn: function(t) {
      return cruiseE(t, 0.22, 0);
    }
  };
  function cruiseE(t, a, b) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    let k = 1 / (1 - a / 2 - b / 2), x;
    if (t < a)
      x = t * t / (2 * a);
    else if (t <= 1 - b)
      x = a / 2 + (t - a);
    else {
      const u = t - (1 - b);
      x = a / 2 + (1 - b - a) + u - u * u / (2 * b);
    }
    return x * k;
  }
  function cl01(t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  // packages/art/src/world/kit.ts
  var PROPS = {
    guitar: function() {
      return grp("translate(4,8) rotate(24) scale(0.8)", rect(-3.4, -62, 6.8, 48, 2, "forest-800") + rect(-5.6, -74, 11.2, 14, 3.4, "forest-900") + circ(-7, -70, 1.6, "mustard-300") + circ(7, -70, 1.6, "mustard-300") + circ(-7, -64, 1.6, "mustard-300") + circ(7, -64, 1.6, "mustard-300") + circ(0, -6, 15.4, "terracotta-500") + circ(0, 14, 19.4, "terracotta-500") + circ(0, 2, 6.4, "forest-900") + rect(-8, 20, 16, 4, 2, "forest-900") + path("M-19.4,14A19.4,19.4 0 0 0 19.4,14Z", "shade") + pline([[-1.2, -60], [-1.2, 22]], "cream-100", 0.8, "opacity:.7") + pline([[1.2, -60], [1.2, 22]], "cream-100", 0.8, "opacity:.7"));
    },
    controller: function() {
      return grp("scale(1.9)", path("M-15,-6C-9,-9.4 9,-9.4 15,-6C19.6,-2.4 21,8 15.6,9.6C11,10.6 9,5 6,4L-6,4C-9,5 -11,10.6 -15.6,9.6C-21,8 -19.6,-2.4 -15,-6Z", "cloth-charcoal") + path("M-15.6,9.6C-21,8 -19.6,-2.4 -15,-6C-12,-7.6 -6,-8.6 0,-8.8L0,4L-6,4C-9,5 -11,10.6 -15.6,9.6Z", "shade", "opacity:.0") + circ(9.4, -2.6, 1.9, "terracotta-500") + circ(13, 0.4, 1.9, "mustard-500") + circ(5.8, 0.4, 1.9, "cream-200") + circ(9.4, 3.4, 1.9, "forest-400") + rect(-13.6, -1.4, 8, 2.8, 1.2, "cream-200") + rect(-11, -4, 2.8, 8, 1.2, "cream-200") + rect(-3, -5, 6, 2, 1, "forest-600"));
    },
    camera: function() {
      return rect(-34, -20, 68, 44, 10, "cloth-charcoal") + rect(-24, -28, 20, 10, 4, "cloth-charcoal") + rect(-34, -6, 68, 6, 0, "forest-600") + circ(4, 2, 18, "cream-100") + circ(4, 2, 13, "forest-900") + circ(4, 2, 7, "forest-600") + circ(0, -2, 2.6, "cream-50") + rect(18, -16, 10, 6, 2, "mustard-500") + rect(-30, -16, 8, 4, 2, "terracotta-500");
    },
    dandiya: function() {
      const stick = function(r) {
        return grp("rotate(" + r + ")", rect(-3.4, -46, 6.8, 86, 3.4, "terracotta-500") + rect(-3.4, -36, 6.8, 7, 0, "mustard-500") + rect(-3.4, -20, 6.8, 7, 0, "cream-50") + rect(-3.4, -4, 6.8, 7, 0, "mustard-500") + rect(-3.4, 12, 6.8, 7, 0, "cream-50") + rect(-3.4, 28, 6.8, 7, 0, "mustard-500") + pline([[0, 40], [-4, 50]], "mustard-500", 2) + pline([[0, 40], [4, 50]], "terracotta-500", 2));
      };
      return stick(-24) + stick(24) + star4(0, -40, 7, "mustard-500");
    },
    mic: function() {
      return grp("rotate(-18)", rect(-6, -6, 12, 52, 5, "cloth-charcoal") + rect(-8, -10, 16, 8, 3, "forest-600") + circ(0, -26, 17, "forest-400") + circ(0, -26, 17, "cloth-charcoal", "opacity:.25") + pline([[-11, -33], [11, -33]], "cloth-charcoal", 1.6) + pline([[-15, -26], [15, -26]], "cloth-charcoal", 1.6) + pline([[-11, -19], [11, -19]], "cloth-charcoal", 1.6) + pline([[0, -42], [0, -10]], "cloth-charcoal", 1.6) + rect(-4, 22, 8, 3, 1, "mustard-500")) + path("M8,40C20,46 30,40 36,46", "none") + pline([[10, 42], [18, 48], [30, 44], [38, 50]], "cloth-charcoal", 2.4);
    },
    ticket: function() {
      return grp("rotate(-10)", path("M-44,-24H44V-8A8,8 0 0 0 44,8V24H-44V8A8,8 0 0 0 -44,-8Z", "mustard-500") + pline([[18, -20], [18, 20]], "forest-950", 1.6, "stroke-dasharray:3 4;opacity:.55") + star4(31, 0, 7.6, "forest-950") + rect(-34, -12, 40, 5, 2.4, "forest-950", "opacity:.85") + rect(-34, -2, 28, 3.6, 1.8, "forest-950", "opacity:.5") + rect(-34, 6, 34, 3.6, 1.8, "forest-950", "opacity:.5"));
    },
    ball: function() {
      return circ(0, 0, 30, "terracotta-500") + path("M-30,0A30,30 0 0 0 30,0A30,30 0 0 1 -30,0Z", "shade") + '<path d="M-10,-28.4C-2,-10 -2,10 -10,28.4"' + ST("cream-50", 1.8) + "/>" + '<path d="M-4,-29.6C4,-10 4,10 -4,29.6"' + ST("cream-50", 1.8) + "/>" + [-20, -12, -4, 4, 12, 20].map(function(y) {
        return pline([[-10 + Math.abs(y) * 0.05, y], [-4 + Math.abs(y) * 0.05, y - 2]], "cream-50", 1.2);
      }).join("") + circ(-12, -14, 5, "cream-50", "opacity:.25");
    },
    light: function() {
      return path("M8,-6L60,52L-36,52Z", "mustard-300", "opacity:.35") + grp("rotate(-32)", pline([[-20, 6], [-20, 24], [20, 24], [20, 6]], "forest-800", 4) + rect(-16, -20, 32, 30, 7, "forest-800") + rect(-13, 6, 26, 6, 3, "mustard-300") + rect(-16, -20, 8, 30, 0, "shade") + rect(-6, -26, 12, 7, 2, "forest-600")) + rect(-4, 22, 8, 22, 2, "forest-800") + rect(-16, 42, 32, 5, 2.4, "forest-800");
    },
    disco: function() {
      let out = circ(0, 0, 30, "forest-200");
      for (let i = -2;i <= 2; i++)
        out += '<path d="M' + i * 12 + ",-30Q" + i * 16 + ",0 " + i * 12 + ',30"' + ST("forest-400", 1.2) + "/>";
      for (let j = -2;j <= 2; j++)
        out += pline([[-Math.sqrt(900 - j * 12 * j * 12) || 0, j * 12], [Math.sqrt(900 - j * 12 * j * 12) || 0, j * 12]], "forest-400", 1.2);
      return pline([[0, -60], [0, -30]], "forest-800", 2) + out + circ(-10, -10, 7, "cream-50", "opacity:.8") + star4(18, -16, 6, "mustard-300") + star4(-22, 16, 4, "cream-50");
    },
    backpack: function() {
      return rect(-24, -30, 48, 62, 14, "forest-800") + pline([[-9, -30], [-8, -40], [8, -40], [9, -30]], "forest-800", 4.4) + rect(-17, 2, 34, 24, 8, "forest-700") + pline([[-12, 2], [12, 2]], "mustard-500", 2) + star4(0, -14, 6, "mustard-500") + rect(14, 10, 5, 11, 2.4, "terracotta-500") + rect(-24, -30, 9, 62, 0, "shade");
    },
    coffee: function() {
      return path("M-16,-16H16L12,22H-12Z", "cream-50") + rect(-18, -22, 36, 7, 3, "forest-800") + rect(-15, -2, 30, 10, 0, "terracotta-500");
    },
    star: function() {
      return star4(0, 0, 30, "mustard-500");
    }
  };
  function prop(name, opts) {
    opts = opts || {};
    const f = PROPS[name];
    if (!f)
      return "";
    return grp("translate(" + nf(opts.x || 0) + "," + nf(opts.y || 0) + ") scale(" + nf((opts.s || 1) * 100) / 100 + ")" + (opts.r ? " rotate(" + opts.r + ")" : ""), f(), ' class="rb-prop rb-prop-' + name + '"');
  }
  function stringLights(x1, y1, x2, y2, sag, n) {
    let out = '<path d="M' + x1 + "," + y1 + "Q" + (x1 + x2) / 2 + "," + (Math.max(y1, y2) + sag * 2) + " " + x2 + "," + y2 + '"' + ST("forest-950", 1.4, "opacity:.6") + "/>";
    const cols = ["mustard-300", "cream-50", "terracotta-300"];
    for (let i = 1;i < n; i++) {
      const t = i / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
      out += circ(x, y + 5, 4.2, cols[i % 3]);
    }
    return out;
  }
  function bunting(x1, y1, x2, y2, sag, n) {
    let out = '<path d="M' + x1 + "," + y1 + "Q" + (x1 + x2) / 2 + "," + (Math.max(y1, y2) + sag * 2) + " " + x2 + "," + y2 + '"' + ST("forest-950", 1.4, "opacity:.6") + "/>";
    const cols = ["terracotta-500", "mustard-500", "cream-50"];
    for (let i = 0;i < n; i++) {
      const t = (i + 0.5) / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
      out += path("M" + nf(x - 9) + "," + nf(y) + "L" + nf(x + 9) + "," + nf(y) + "L" + nf(x) + "," + nf(y + 18) + "Z", cols[i % 3]);
    }
    return out;
  }
  function celShadow(x0, x1, base, len, lean, op) {
    return path("M" + nf(x0) + "," + nf(base) + "L" + nf(x1) + "," + nf(base) + "L" + nf(x1 + lean) + "," + nf(base + len) + "L" + nf(x0 + lean * 0.6) + "," + nf(base + len) + "Z", "shade", "opacity:" + (op == null ? 0.55 : op));
  }
  function building(x, base, w, h, o) {
    o = o || {};
    const face = o.face || "forest-100", side = o.side || "forest-200", win = o.win || "cream-50", d = o.depth == null ? 26 : o.depth, m = CFG.mono;
    let lean = o.sunX == null ? h * 0.14 : clamp((x + w / 2 - o.sunX) * 0.12, -h * 0.3, h * 0.3), out = "";
    if (!m && o.shadow !== false)
      out += celShadow(x, x + w + d, base, Math.min(h * 0.16, 30), lean, 0.5);
    out += path("M" + (x + w) + "," + (base - h) + "L" + (x + w + d) + "," + (base - h - d * 0.45) + "L" + (x + w + d) + "," + (base - d * 0.45) + "L" + (x + w) + "," + base + "Z", side);
    if (!m)
      out += path("M" + (x + w) + "," + (base - h) + "L" + (x + w + d) + "," + (base - h - d * 0.45) + "L" + (x + w + d) + "," + (base - h - d * 0.45 + h * 0.35) + "L" + (x + w) + "," + (base - h + h * 0.35) + "Z", "cream-50", "opacity:.08");
    out += path("M" + x + "," + (base - h) + "L" + (x + d) + "," + (base - h - d * 0.45) + "L" + (x + w + d) + "," + (base - h - d * 0.45) + "L" + (x + w) + "," + (base - h) + "Z", o.roof || "cream-50");
    out += rect(x, base - h, w, h, 0, face);
    if (!m)
      out += rect(x, base - h, w, 5, 0, "shade", "opacity:.6") + rect(x, base - 7, w, 7, 0, "shade", "opacity:.45") + rect(x, base - h, 2.5, h, 0, "cream-50", "opacity:.35");
    const cols = o.cols || Math.max(2, Math.round(w / 34)), rows = o.rows || Math.max(2, Math.round(h / 40));
    const gx = w / cols, gy = (h - 20) / rows, ww = gx * 0.44, wh = gy * 0.5;
    for (let i = 0;i < cols; i++)
      for (let j = 0;j < rows; j++) {
        const wx = x + i * gx + gx * 0.28, wy = base - h + 14 + j * gy;
        out += rect(wx, wy, ww, wh, 2, win, o.winOp ? "opacity:" + o.winOp : "");
        if (!m && ww > 6)
          out += rect(wx, wy, ww, Math.max(1.5, wh * 0.22), 1, "shade", "opacity:.5") + rect(wx - 1, wy + wh, ww + 2, 2, 1, "shade", "opacity:.35");
      }
    if (o.band)
      out += rect(x, base - h + o.band, w, 6, 0, o.bandCol || "mustard-500") + (m ? "" : rect(x, base - h + o.band + 6, w, 2, 0, "shade"));
    if (!m && w > 180 && o.door !== false) {
      const dw = Math.min(46, w * 0.16), dx = x + w * 0.5 - dw / 2;
      out += rect(dx, base - Math.min(56, h * 0.3), dw, Math.min(56, h * 0.3), 3, o.doorCol || "forest-700") + rect(dx + dw / 2 - 0.6, base - Math.min(56, h * 0.3) + 4, 1.2, Math.min(56, h * 0.3) - 4, 0, "shade");
    }
    return grp("", out, ' class="rb-building"');
  }
  function celBlob(circles, a, b, o) {
    o = o || {};
    let id = uid("cb"), m = CFG.mono, out = "";
    const shape = circles.map(function(c) {
      return circ(c[0], c[1], c[2], c[3] || a);
    }).join("");
    if (m)
      return shape;
    const clip = '<clipPath id="' + id + '">' + circles.map(function(c) {
      return '<circle cx="' + nf(c[0]) + '" cy="' + nf(c[1]) + '" r="' + nf(c[2]) + '"/>';
    }).join("") + "</clipPath>";
    out += "<defs>" + clip + "</defs>" + shape;
    out += '<g clip-path="url(#' + id + ')">' + circles.map(function(c) {
      return circ(c[0] + c[2] * 0.42, c[1] + c[2] * 0.5, c[2], "shade");
    }).join("") + circles.map(function(c) {
      return circ(c[0] - c[2] * 0.38, c[1] - c[2] * 0.46, c[2] * 0.55, "cream-50", "opacity:" + (o.hi || 0.12));
    }).join("") + "</g>";
    return out;
  }
  function tree(x, base, s, o) {
    o = o || {};
    const a = o.leaf || "forest-600", b = o.leaf2 || "forest-400", t = o.trunk || "forest-900", m = CFG.mono;
    let out = (m || o.shadow === false ? "" : ell(10, 1, 34, 6, "shade", "opacity:.7")) + rect(-4, -46, 8, 46, 3, t) + (m ? "" : rect(0.5, -46, 3.5, 46, 1.5, "shade"));
    out += celBlob([[-14, -62, 22, a], [12, -72, 26, b], [-2, -92, 22, a], [14, -56, 14, a]], a, b);
    if (o.px)
      out += pixelEdge(10, -78, 30, { cols: [a, b], n: 8, from: -95, to: 10, sizes: [6, 8, 12], spread: 16, seed: o.px });
    return grp("translate(" + nf(x) + "," + nf(base) + ") scale(" + nf(s || 1) + ")", out, ' class="rb-tree"');
  }
  function bush(x, base, s, c) {
    const col = c || "forest-600", m = CFG.mono;
    const inner = (m ? "" : ell(4, 0, 30, 4.5, "shade", "opacity:.6")) + celBlob([[-12, -10, 13, col], [10, -12, 15, col], [0, -18, 11, col]], col, col, { hi: 0.16 });
    return '<g transform="translate(' + nf(x) + "," + nf(base) + ") scale(" + nf(s || 1) + ')"><g data-bush="' + nf(x) + '">' + inner + "</g></g>";
  }
  function gateParts(cx, base, w, h, o) {
    o = o || {};
    const pw = o.pillar || 44, beamH = o.beam || 40, c = o.col || "forest-800", c2 = o.shadeCol || "forest-900";
    const lx = cx - w / 2, rx = cx + w / 2 - pw;
    function pillar(x, mirror) {
      return rect(x - 6, base - h - 10, pw + 12, 18, 3, c2) + rect(x, base - h, pw, h, 0, c) + rect(mirror ? x : x + pw - 12, base - h, 12, h, 0, "shade") + rect(x - 6, base - 18, pw + 12, 18, 2, c2) + rect(x + pw / 2 - 2, base - h + 30, 4, h - 70, 2, "forest-600");
    }
    const sign = o.label === false ? "" : '<text x="' + cx + '" y="' + (base - h + beamH / 2 + 6) + '" text-anchor="middle" style="font-family:var(--font-sans,Arial,sans-serif);font-weight:700;font-size:' + (o.labelSize || 15) + "px;letter-spacing:.32em;fill:" + col("cream-50") + '">' + esc(o.label || "IIIT KALYANI") + "</text>";
    const beamL = rect(lx - 10, base - h - 4, w / 2 + 10, beamH, 0, c) + rect(lx - 10, base - h - 4 + beamH - 8, w / 2 + 10, 8, 0, "shade");
    const beamR = rect(cx, base - h - 4, w / 2 + 10, beamH, 0, c) + rect(cx, base - h - 4 + beamH - 8, w / 2 + 10, 8, 0, "shade");
    return {
      left: pillar(lx, false) + beamL,
      right: pillar(rx, true) + beamR,
      sign: sign + star4(lx + 28, base - h + beamH / 2 - 4, 7, "mustard-500") + star4(rx + pw - 28 + 10, base - h + beamH / 2 - 4, 7, "mustard-500")
    };
  }
  function haloSVG(cx, cy, r, c, op) {
    const id = uid("halo");
    return '<defs><radialGradient id="' + id + '"><stop offset="0" style="stop-color:' + col(c) + ";stop-opacity:" + (op == null ? 1 : op) + '"/><stop offset=".55" style="stop-color:' + col(c) + ";stop-opacity:" + (op == null ? 1 : op) * 0.55 + '"/><stop offset="1" style="stop-color:' + col(c) + ';stop-opacity:0"/></radialGradient></defs>' + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + id + ')"/>';
  }
  function ringsSVG(cx, cy, radii, c, w) {
    return radii.map(function(r) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + ST(c || "line", w || 1) + "/>";
    }).join("");
  }
  function pixels(x, y, w, h, o) {
    o = o || {};
    let r = rng(o.seed || 7), n = o.n || 14, sizes = o.sizes || [8, 12, 16, 24], cols = o.cols || ["mustard-500"], g = o.grid || 8, out = "";
    for (let i = 0;i < n; i++) {
      const s = sizes[Math.floor(r() * sizes.length)], px = x + Math.floor(r() * w / g) * g, py = y + Math.floor(r() * h / g) * g;
      out += rect(px, py, s, s, 0, cols[Math.floor(r() * cols.length)], o.op ? "opacity:" + (o.op * (0.55 + r() * 0.45)).toFixed(2) : "");
    }
    return grp("", out, ' class="rb-px"' + (o.attrs || ""));
  }
  function pixelEdge(cx, cy, radius, o) {
    o = o || {};
    let r = rng(o.seed || 3), n = o.n || 10, sizes = o.sizes || [8, 12, 16], cols = o.cols || ["forest-600"], from = o.from == null ? -60 : o.from, to = o.to == null ? 60 : o.to, sp = o.spread || 28, out = "";
    for (let i = 0;i < n; i++) {
      const a = rad(from + r() * (to - from)), d = radius + (r() * 0.9 - 0.15) * sp, s = sizes[Math.floor(r() * sizes.length)];
      const px = Math.round((cx + Math.cos(a) * d) / 4) * 4, py = Math.round((cy + Math.sin(a) * d) / 4) * 4;
      out += rect(px - s / 2, py - s / 2, s, s, 0, cols[Math.floor(r() * cols.length)], o.op ? "opacity:" + o.op : "");
    }
    return grp("", out, ' class="rb-px"' + (o.attrs || ""));
  }
  function pixelDissolve(w, h, cell, colTok, seed) {
    let r = rng(seed || 11), out = "";
    for (let y = 0;y < h; y += cell)
      for (let x = 0;x < w; x += cell) {
        out += '<rect x="' + x + '" y="' + y + '" width="' + (cell + 0.5) + '" height="' + (cell + 0.5) + '" data-t="' + (r() * 0.85 + y / h * 0.15).toFixed(3) + '" style="fill:' + col(colTok) + ';opacity:0"/>';
      }
    return out;
  }

  // packages/art/src/rig/parts.ts
  function capD(L, w0, w1) {
    const r0 = w0 / 2, r1 = w1 / 2;
    return "M" + nf(-r0) + ",0L" + nf(-r1) + "," + nf(L) + "A" + nf(r1) + "," + nf(r1) + " 0 0 0 " + nf(r1) + "," + nf(L) + "L" + nf(r0) + ",0A" + nf(r0) + "," + nf(r0) + " 0 0 0 " + nf(-r0) + ",0Z";
  }
  function capShadeD(L, w0, w1, k, flatTop) {
    const r0 = w0 / 2, r1 = w1 / 2, cx = k || 0.17, sy = Math.sqrt(1 - cx * cx);
    const top = flatTop ? "M" + nf(cx * r0) + ",0L" + nf(r0) + ",0" : "M" + nf(cx * r0) + "," + nf(-sy * r0) + "A" + nf(r0) + "," + nf(r0) + " 0 0 1 " + nf(r0) + ",0";
    return top + "L" + nf(r1) + "," + nf(L) + "A" + nf(r1) + "," + nf(r1) + " 0 0 1 " + nf(cx * r1) + "," + nf(L + sy * r1) + "Z";
  }
  function swellD(L, w0, wm, w1, at) {
    const r0 = w0 / 2, rm = wm / 2, r1 = w1 / 2, ym = L * (at || 0.3);
    return "M" + nf(-r0) + ",0C" + nf(-r0) + "," + nf(ym * 0.6) + " " + nf(-rm) + "," + nf(ym * 0.7) + " " + nf(-rm) + "," + nf(ym) + "L" + nf(-r1) + "," + nf(L) + "A" + nf(r1) + "," + nf(r1) + " 0 0 0 " + nf(r1) + "," + nf(L) + "L" + nf(rm) + "," + nf(ym) + "C" + nf(rm) + "," + nf(ym * 0.7) + " " + nf(r0) + "," + nf(ym * 0.6) + " " + nf(r0) + ",0A" + nf(r0) + "," + nf(r0) + " 0 0 0 " + nf(-r0) + ",0Z";
  }
  function segm(L, w0, w1, c, far, o) {
    o = o || {};
    const shape = o.swell ? swellD(L, w0, o.swell, w1, o.at) : capD(L, w0, w1);
    let out = path(shape, c);
    if (CFG.mono)
      return out;
    out += path(capShadeD(L, o.swell ? Math.min(w0, o.swell) : w0, w1, o.k, o.lower), "shade");
    if (!far && !o.noHi)
      out += '<path d="M' + nf(-w0 * 0.3) + "," + nf(o.lower ? w0 * 0.1 : w0 * 0.25) + "L" + nf(-w1 * 0.3) + "," + nf(L * 0.7) + '"' + ST("cream-50", Math.max(1, w0 * 0.12), "opacity:.2") + "/>";
    if (far)
      out += path(shape, "shade");
    return out;
  }
  function bandL(y0, y1, w, c) {
    return rect(-w / 2, y0, w, y1 - y0, Math.min(1.6, (y1 - y0) / 2), c);
  }
  function handsMarkup(c, far, ts) {
    const sk = c.skin, sh = CFG.mono ? "" : "shade", k = c.id === "C03" ? 1.2 : 1.08;
    const palm = function(w, l) {
      return path("M" + nf(-w) + ",-0.5C" + nf(-w - 0.4) + "," + nf(l * 0.5) + " " + nf(-w * 0.8) + "," + nf(l) + " 0," + nf(l + 0.4) + "C" + nf(w * 0.8) + "," + nf(l) + " " + nf(w + 0.4) + "," + nf(l * 0.5) + " " + nf(w) + ",-0.5C" + nf(w * 0.6) + ",-2.4 " + nf(-w * 0.6) + ",-2.4 " + nf(-w) + ",-0.5Z", sk);
    };
    const thumb = function(x, y, r) {
      return grp("translate(" + nf(x) + "," + nf(y) + ") rotate(" + nf(ts * -26) + ")", ell(0, 0, 1.9 * k, 3.4 * k, sk));
    };
    const shd = function(w, l) {
      return sh ? path("M" + nf(w * 0.15) + "," + nf(-1.5) + "C" + nf(w * 0.9) + ",-1.2 " + nf(w + 0.3) + "," + nf(l * 0.5) + " " + nf(w * 0.7) + "," + nf(l * 0.9) + "C" + nf(w * 0.4) + "," + nf(l) + " " + nf(w * 0.2) + "," + nf(l * 0.6) + " " + nf(w * 0.15) + ",-1.5Z", "shade") : "";
    };
    const g = function(name, inner, show) {
      return '<g data-hd="' + name + '"' + (show ? "" : ' style="display:none"') + ' transform="scale(' + k + ')"' + ">" + inner + (far && sh ? '<g opacity=".6">' + inner.replace(/fill:[^;"]+/g, "fill:" + col("shade")) + "</g>" : "") + "</g>";
    };
    const open = thumb(ts * 3.5, 1.6, 1) + palm(4.3, 8.8) + shd(4.3, 8.8) + (sh ? '<path d="M' + nf(-ts * 1.3) + ",6.6L" + nf(-ts * 2.8) + ',4.4"' + ST("shade", 1) + "/>" : "");
    const fist = rect(-4.7, -2.2, 9.4, 8.6, 3.8, sk) + (sh ? rect(0.8, -1.8, 3.6, 7.8, 2.6, "shade") + '<path d="M-3,3.6L3,3.6"' + ST("shade", 1.1) + "/>" : "");
    const point = rect(-4.6, -2, 9.2, 7.6, 3.6, sk) + rect(-1.4, 4, 2.9, 8.6, 1.45, sk) + thumb(ts * 3.6, 2.4, 1) + (sh ? rect(0.6, -1.6, 3.4, 6.6, 2.4, "shade") : "");
    const wave = grp("rotate(" + nf(ts * -8) + ")", thumb(ts * 4.6, 0.6, 1) + palm(5, 9.6) + shd(5, 9.6) + (sh ? '<path d="M-1.6,5.4L-1.8,9.4M1.6,5.4L1.8,9.4"' + ST("shade", 0.9) + "/>" : ""));
    return g("open", open, true) + g("strap", fist, false) + g("point", point, false) + g("wave", wave, false) + '<g data-hd="pocket" style="display:none"></g>';
  }
  function armUpperMarkup(c, far, sideish) {
    let t = c.top, w = t.sw, up = BASE.upper * c.body.arm, clr = far && sideish ? t.shade : t.c, o = "";
    if (t.sleeve === "short") {
      o += segm(up, 8.4, 8, c.skin, far);
      o += segm(up * 0.55, w[0], w[1] - 1, clr, far, { noHi: true }) + bandL(up * 0.5, up * 0.55, w[1] - 0.5, "shade");
    } else if (t.sleeve === "rolled")
      o += segm(up + 2, w[0], w[1], clr, far);
    else
      o += segm(up, w[0], w[1], clr, far);
    return o;
  }
  function armForeMarkup(c, far, sideish) {
    let t = c.top, w = t.sw, fo = BASE.fore * c.body.arm, clr = far && sideish ? t.shade : t.c, o = "";
    if (t.sleeve === "short")
      o += segm(fo, 8, 7.2, c.skin, far, { lower: true, swell: 8.8, at: 0.25 });
    else if (t.sleeve === "rolled")
      o += segm(fo, 8.6, 7.4, c.skin, far, { lower: true, swell: 9.6, at: 0.3 }) + bandL(-1, fo * 0.16, w[1] + 1.5, t.cuff || t.shade) + (CFG.mono ? "" : bandL(fo * 0.12, fo * 0.16, w[1] + 1.5, "shade"));
    else if (t.sleeve === "three")
      o += segm(fo, 8, 7, c.skin, far, { lower: true }) + segm(fo * 0.5, w[1], w[2], clr, far, { noHi: true, lower: true });
    else
      o += segm(fo, w[1], w[2], clr, far, { lower: true }) + (t.cuff ? bandL(fo * 0.86, fo * 0.98, w[2] + 0.5, t.cuff) : "");
    if (!far && c.acc.indexOf("watch") > -1)
      o += '<g data-acc="watch">' + bandL(fo * 0.8, fo * 0.88, 8.2, "forest-950") + bandL(fo * 0.82, fo * 0.86, 5, "mustard-300") + "</g>";
    if (far && c.acc.indexOf("bracelet") > -1)
      o += '<g data-acc="bracelet">' + bandL(fo * 0.82, fo * 0.88, 8.4, "terracotta-500") + "</g>";
    if (c.acc.indexOf("bangles") > -1)
      o += '<g data-acc="bangles">' + bandL(fo * 0.78, fo * 0.82, 8.4, "mustard-500") + bandL(fo * 0.85, fo * 0.89, 8.2, "mustard-300") + "</g>";
    return o;
  }
  function thighMarkup(c, far, view) {
    let w = c.bottom.w, L = BASE.thigh * c.body.leg, o = segm(L, w[0], w[1], c.bottom.c, far);
    if (c.bottom.kind === "cargo")
      o += rect(-4, L * 0.62 - 5, 8, 10, 2, "shade") + (CFG.mono ? "" : rect(-4, L * 0.62 - 5, 8, 2.4, 1, "shade"));
    if (view !== "side" && !far && !CFG.mono && (c.bottom.kind === "wide" || c.bottom.kind === "straight"))
      o += '<path d="M0,' + nf(L * 0.3) + "L0," + nf(L + 1) + '"' + ST("cream-50", 0.9, "opacity:.35") + "/>";
    return o;
  }
  function shinMarkup(c, far, view) {
    let w = c.bottom.w, L = BASE.shin * c.body.leg, b = c.bottom, cuffed = b.cuffed, jog = b.kind === "joggers", o = "";
    const Lc = cuffed || jog ? L - 5 : L;
    const slimK = b.kind === "slim" || b.kind === "straight" ? 1.08 : b.kind === "joggers" ? 1.04 : 1;
    o += segm(Lc, w[1], w[2], b.c, far, { lower: true, swell: slimK > 1 ? w[1] * slimK : null, at: 0.32 });
    if (cuffed)
      o += bandL(Lc - 0.5, L, 7, c.skin) + bandL(Lc * 0.88, Lc + 0.5, w[2] + 2, b.hemCol || b.c) + (CFG.mono ? "" : bandL(Lc * 0.88, Lc * 0.88 + 1.6, w[2] + 2, "cream-50"));
    else if (jog)
      o += bandL(Lc * 0.88, Lc + 1, w[2] + 1, b.hemCol || b.c);
    if (view !== "side" && !far && !CFG.mono && (b.kind === "wide" || b.kind === "straight"))
      o += '<path d="M0,-1L0,' + nf(Lc * 0.86) + '"' + ST("cream-50", 0.9, "opacity:.35") + "/>";
    return o;
  }
  function footMarkup(c, far, view) {
    let sh = c.shoes, L = sh.len, hgt = sh.chunky ? 11 : sh.flat ? 7 : 9.5, o = "";
    if (view === "side" || view === "three") {
      o += path("M-6," + nf(-hgt + 2) + "C-6," + nf(-hgt - 1) + " " + nf(L * 0.45) + "," + nf(-hgt - 1) + " " + nf(L - 5) + "," + nf(-hgt * 0.45) + "C" + nf(L) + "," + nf(-hgt * 0.2) + " " + nf(L) + ",3 " + nf(L - 4) + ",3L-6,3Z", sh.c);
      if (!CFG.mono) {
        o += path("M-6," + nf(-hgt * 0.2) + "L" + nf(L - 0.6) + "," + nf(-hgt * 0.2) + "C" + nf(L) + "," + nf(-hgt * 0.05) + " " + nf(L) + ",3 " + nf(L - 4) + ",3L-6,3Z", "shade");
        if (!sh.flat)
          o += '<path d="M' + nf(L * 0.2) + "," + nf(-hgt + 1) + "L" + nf(L * 0.5) + "," + nf(-hgt * 0.62) + '"' + ST("cream-50", 1, "opacity:.55") + "/>";
        if (!far)
          o += ell(L * 0.62, -hgt * 0.62, L * 0.12, 1.3, "cream-50", "opacity:.3");
      }
      o += rect(-6.5, 0, L + 2, 3.4, 1.7, sh.sole);
      if (far && !CFG.mono)
        o += path("M-6," + nf(-hgt + 2) + "C-6," + nf(-hgt - 1) + " " + nf(L * 0.45) + "," + nf(-hgt - 1) + " " + nf(L - 5) + "," + nf(-hgt * 0.45) + "C" + nf(L) + "," + nf(-hgt * 0.2) + " " + nf(L) + ",3 " + nf(L - 4) + ",3.4L-6.5,3.4Z", "shade");
      return view === "three" ? grp("scale(.82,1)", o) : o;
    }
    const w = L * 0.72, x0 = -w / 2, x1 = w / 2, yb = 3.5, yt = yb - hgt - 1;
    o += path("M" + nf(x0) + "," + nf(yb) + "L" + nf(x0) + "," + nf(yt + hgt * 0.5) + "Q" + nf(x0) + "," + nf(yt) + " 0," + nf(yt) + "Q" + nf(x1) + "," + nf(yt) + " " + nf(x1) + "," + nf(yt + hgt * 0.5) + "L" + nf(x1) + "," + nf(yb) + "Z", sh.c);
    if (!CFG.mono) {
      o += path("M" + nf(w * 0.08) + "," + nf(yt + 0.5) + "Q" + nf(x1) + "," + nf(yt) + " " + nf(x1) + "," + nf(yt + hgt * 0.5) + "L" + nf(x1) + "," + nf(yb) + "L" + nf(w * 0.08) + "," + nf(yb) + "Z", "shade");
      if (!sh.flat && view !== "back")
        o += '<path d="M-2.4,' + nf(yt + 2.2) + "L2.4," + nf(yt + 2.2) + "M-2.4," + nf(yt + 4.6) + "L2.4," + nf(yt + 4.6) + '"' + ST("cream-50", 1, "opacity:.6") + "/>";
      if (!far)
        o += ell(x0 + w * 0.28, yt + 2.4, w * 0.16, 1.2, "cream-50", "opacity:.25");
    }
    o += rect(x0 - 0.5, yb - 3.5, w + 1, 3.5, 1.7, sh.sole);
    return o;
  }
  function packMarkup(c, view, state, kS) {
    let T = BASE.torso * c.body.torso, sh = c.body.sh, psh = Math.max(sh, c.top.shW * (kS || 1) - 1), m = CFG.mono, o = "";
    const body = "forest-800", panel = "forest-700";
    const star = function(x, y, r) {
      return (m ? "" : star4(x + 0.6, y + 0.8, r, "shade")) + star4(x, y, r, "mustard-500");
    };
    if (view === "back") {
      const x0 = -psh + 2.5, w = 2 * psh - 5, y0 = -T + 5, h = 48;
      o += rect(x0, y0, w, h, 11, body);
      if (!m)
        o += rect(x0, y0, w, 11, 10, "cream-50", "opacity:.1") + rect(x0 + w - 7, y0 + 4, 7, h - 8, 3, "shade") + rect(x0, y0 + 4, 4, h - 8, 2, "cream-50", "opacity:.08");
      o += pline([[-6, y0 + 1], [-5, y0 - 7], [5, y0 - 7], [6, y0 + 1]], body, 3.6);
      o += rect(x0 + 5, y0 + 25, w - 10, 20, 7, panel) + (m ? "" : rect(x0 + 5, y0 + 25, w - 10, 3, 1.5, "cream-50", "opacity:.14") + rect(x0 + w - 11, y0 + 27, 6, 16, 3, "shade"));
      o += pline([[x0 + 8, y0 + 25.5], [x0 + w - 8, y0 + 25.5]], "mustard-500", 1.6) + rect(x0 + w * 0.62, y0 + 26, 2.4, 5, 1, "mustard-300");
      o += star(0, y0 + 13, 5) + rect(x0 + w - 5, y0 + 31, 4, 9, 2, "terracotta-500");
      if (!m)
        o += ell(0, y0 + h + 1, w * 0.42, 2.4, "shade");
      return o;
    }
    if (view === "side") {
      const bx = -sh * 0.62 - 20;
      o += rect(bx, -T + 5, 21, 46, 8, body) + (m ? "" : rect(bx, -T + 5, 6, 46, 3, "cream-50", "opacity:.1") + rect(bx + 15, -T + 8, 6, 40, 3, "shade"));
      o += rect(bx - 2, -T + 25, 10, 21, 4, panel) + (m ? "" : rect(bx - 2, -T + 25, 10, 2.6, 1.3, "cream-50", "opacity:.14"));
      o += star(bx + 10, -T + 16, 4) + rect(bx + 3, -T + 2, 8, 4, 2, body);
      return o;
    }
    if (view === "three") {
      const tx = -sh - 13;
      o += rect(tx, -T + 6, 22, 44, 9, body) + (m ? "" : rect(tx, -T + 6, 6, 44, 3, "cream-50", "opacity:.1") + rect(tx + 15, -T + 9, 7, 38, 3, "shade"));
      o += rect(tx - 1, -T + 26, 11, 20, 4, panel) + star(tx + 9, -T + 18, 3.5);
      return o;
    }
    const pw = Math.max(sh, c.top.shW) + 4;
    return rect(-pw, -T + 4, 2 * pw, 44, 11, "forest-900") + (m ? "" : rect(-pw, -T + 4, 5, 44, 3, "cream-50", "opacity:.06"));
  }
  function strapsMarkup(c, view, state) {
    let T = BASE.torso * c.body.torso, one = state === "one", o = "";
    const strap = function(pts, w) {
      return pline(pts, "forest-800", w) + (CFG.mono ? "" : pline(pts.map(function(p) {
        return [p[0] - w * 0.18, p[1]];
      }), "cream-50", w * 0.25, "opacity:.18"));
    };
    if (view === "front") {
      if (!one)
        o += strap([[-10, -T + 1], [-11.5, -T + 36]], 5);
      o += strap([[10, -T + 1], [11.5, -T + 36]], 5);
      if (!CFG.mono)
        o += rect(8.5, -T + 22, 5.5, 3.4, 1, "cream-200") + (one ? "" : rect(-14, -T + 22, 5.5, 3.4, 1, "cream-200"));
    }
    if (view === "three") {
      if (!one)
        o += strap([[-6, -T + 1], [-7, -T + 34]], 4.6);
      o += strap([[12, -T + 1], [12, -T + 34]], 4.6);
    }
    if (view === "side")
      o += strap([[2, -T + 1], [6, -T + 30]], 4.4) + (CFG.mono ? "" : rect(3.5, -T + 18, 5, 3.2, 1, "cream-200"));
    if (view === "back") {
      const sh = Math.max(c.body.sh, c.top.shW - 1);
      if (one)
        o += pline([[sh - 6, -T], [sh - 3, -T + 14]], "forest-800", 4);
    }
    return o;
  }
  function packHangMarkup(view) {
    if (view === "side")
      return pline([[-3, -2], [-3, 5], [3, 5], [3, -2]], "forest-800", 3) + rect(-11, 4, 22, 36, 8, "forest-800") + rect(-9, 22, 18, 14, 5, "forest-700") + star4(0, 15, 3.6, "mustard-500") + (CFG.mono ? "" : rect(5, 6, 6, 32, 3, "shade"));
    return pline([[-4, -2], [-4, 5], [4, 5], [4, -2]], "forest-800", 3) + rect(-15, 4, 30, 38, 9, "forest-800") + (CFG.mono ? "" : rect(-15, 4, 30, 8, 7, "cream-50", "opacity:.1") + rect(8, 7, 7, 32, 3, "shade")) + rect(-12, 23, 24, 16, 6, "forest-700") + pline([[-10, 23], [10, 23]], "mustard-500", 1.4) + star4(0, 14, 4, "mustard-500") + rect(9, 27, 4, 8, 2, "terracotta-500");
  }
  function lanyardMarkup(c, view) {
    const T = BASE.torso * c.body.torso;
    if (view === "front" || view === "three") {
      const dx = view === "three" ? 3 : 0;
      return pline([[-5 + dx, -T], [dx, -T + 24], [5 + dx, -T]], "mustard-500", 1.8) + (CFG.mono ? "" : rect(-5 + dx + 0.8, -T + 24, 10, 13, 2, "shade")) + rect(-5 + dx, -T + 23, 10, 13, 2, "cream-50") + rect(-3 + dx, -T + 27, 6, 2.4, 1, "forest-800") + star4(dx, -T + 32.5, 2, "terracotta-500") + (CFG.mono ? "" : rect(-5 + dx, -T + 23, 10, 2.2, 1, "mustard-300"));
    }
    if (view === "side")
      return pline([[3, -T], [8, -T + 22]], "mustard-500", 1.8) + rect(5, -T + 21, 6, 12, 1.6, "cream-50") + (CFG.mono ? "" : rect(9, -T + 22, 2, 10, 1, "shade"));
    return pline([[-6, -T], [0, -T + 4], [6, -T]], "mustard-500", 1.8);
  }
  function cam2Markup(c, view) {
    const T = BASE.torso * c.body.torso, sh = c.body.sh, m = CFG.mono;
    if (view === "front" || view === "three") {
      const cx = view === "three" ? 8 : 4;
      return pline([[-sh + 3, -T + 1], [cx, -18]], "cloth-charcoal", 2.2) + rect(cx - 9, -24, 18, 12, 3, "cloth-charcoal") + (m ? "" : rect(cx - 9, -24, 18, 3, 1.5, "cream-50", "opacity:.18")) + circ(cx, -18, 4, "cream-200") + circ(cx, -18, 2, "cloth-charcoal") + (m ? "" : circ(cx - 1, -19, 0.8, "cream-50"));
    }
    if (view === "side")
      return pline([[0, -T + 1], [6, -20]], "cloth-charcoal", 2.2) + rect(2, -25, 14, 11, 3, "cloth-charcoal") + circ(14, -19.5, 3.6, "cream-200");
    return pline([[sh - 3, -T + 1], [-6, -18]], "cloth-charcoal", 2.2);
  }
  function headVariantMarkup(c, hv, o) {
    o = o || {};
    let rx = c.head[0], ry = c.head[1], F = c.face || FACE0, mono = CFG.mono || c.skin === "stranger", out = head2(c, hv, null, o.hairCol, { bare: o.bare, noFace: true });
    if (!mono && (hv === "front" || hv === "three")) {
      const sx = hv === "three" ? 2 : 0;
      const cheek = path("M" + nf(rx * 0.6 + sx) + "," + nf(-ry * 0.3) + "Q" + nf(rx * 0.92 + sx) + "," + nf(ry * 0.2) + " " + nf(rx * F.chin + sx) + "," + nf(ry * 0.88) + "Q" + nf(rx * 0.52 + sx) + "," + nf(ry * 0.56) + " " + nf(rx * 0.6 + sx) + "," + nf(-ry * 0.3) + "Z", "shade");
      out = cheekInsert(out, cheek);
    }
    return '<g data-hv="' + hv + '">' + out + (mono ? "" : '<g data-face="' + hv + '">' + face2(c, hv, o.face || "neutral", o.down || 0) + "</g>") + "</g>";
  }
  function cheekInsert(headSvg, cheek) {
    const m = headSvg.match(/<path d="M[^"]*"[^>]*\/>/g) || [];
    const i = headSvg.indexOf(m[0]);
    if (i < 0)
      return headSvg + cheek;
    const j = i + m[0].length;
    return headSvg.slice(0, j) + cheek + headSvg.slice(j);
  }
  function holdMarkup(S) {
    const k = S.hold;
    if (!k)
      return "";
    if (k === "camera-face") {
      const t3 = S.hv === "three" ? 5 : 0;
      return grp("translate(" + nf(S.headX) + "," + nf(S.headY) + ") rotate(" + nf(S.headTilt) + ")" + (S.hflip ? " scale(-1,1)" : ""), rect(-11 + t3, -6, 24, 15, 3.5, "cloth-charcoal") + (CFG.mono ? "" : rect(-11 + t3, -6, 24, 4, 2, "cream-50", "opacity:.16")) + circ(3 + t3, 1.5, 5.5, "cream-200") + circ(3 + t3, 1.5, 2.6, "cloth-charcoal") + rect(-8 + t3, -9.5, 7, 3.6, 1.4, "cloth-charcoal"));
    }
    if (k === "guitar")
      return S.view === "front" ? grp("translate(" + nf(S.H0[0] + 4) + "," + nf(S.H0[1] - 12) + ") scale(1.3)", guitarShape()) : "";
    return held2(k, S.AR[2], S.AL[2], S.view, S.c);
  }
  function shadowMarkup(S) {
    let c = S.c, L = c.shoes.len, out = "";
    if (S.sitting)
      return ell(S.H0[0], S.H0[1] + 6, 26, 4.5, "shade");
    [[S.LL, S.gL], [S.LR, S.gR]].forEach(function(q) {
      const h = Math.max(0, q[1]), k = 1 - Math.min(1, h / 34), x = q[0][2][0] + (S.side ? L * 0.3 : S.three ? L * 0.22 : 0);
      out += ell(x, 1.5, L * 0.72 * (0.6 + 0.4 * k), 3.2 * (0.6 + 0.4 * k), "shade", "opacity:" + nf(0.35 + 0.65 * k));
    });
    return ell(S.H0[0], 1.5, 24, 4, "shade", "opacity:.55") + out;
  }
  function rigOrder(view, bh, fsit) {
    const side = view === "side" || view === "three";
    let o = ["shadow", "packB", "accB"];
    if (side)
      o.push("aL");
    if (!fsit)
      o.push("lL", "lR");
    o.push("neck", "torso");
    if (fsit)
      o.push("lL", "lR");
    o.push("straps", "acc", "lany", "cam2", "accN", "holdB");
    if (view === "back")
      o.push("aL", "aR", "packT", "head");
    else if (side)
      o = o.concat(bh === "R" ? ["aR", "head"] : ["head", "aR"]);
    else
      o = o.concat((bh === "L" ? ["aL"] : []).concat(bh === "R" ? ["aR"] : []).concat(["head"]).concat(bh === "L" ? [] : ["aL"]).concat(bh === "R" ? [] : ["aR"]));
    o.push("packH", "hold");
    return o;
  }
  function rigViewParts(c, view, o) {
    o = o || {};
    const side = view === "side" || view === "three", bare = !!o.bare, T = BASE.torso * c.body.torso, hasPack = c.acc.indexOf("backpack") > -1 && !bare;
    const cf = Object.assign({}, c, { acc: bare ? [] : c.acc.filter(function(a) {
      return a !== "backpack" && a !== "lanyard" && a !== "camera2";
    }) });
    const accP = { T, pack: "off", kS: 1, slump: 0 };
    const parts = {};
    parts.shadow = o.shadow ? '<g data-j="shadow"></g>' : "";
    const packState = function(st, inner) {
      return '<g data-pk="' + st + '">' + inner + "</g>";
    };
    if (hasPack) {
      const bodyB = view === "front" || view === "three";
      parts.packB = bodyB ? '<g data-j="pack">' + packState("both", packMarkup(c, view, "both")) + packState("one", grp(view === "front" ? "rotate(-8 " + c.body.sh + " " + (-T + 4) + ")" : "rotate(10 " + -c.body.sh + " " + (-T + 6) + ")", view === "front" ? rect(c.body.sh * 0.1, -T + 13, c.body.sh + 9, 42, 10, "forest-900") : packMarkup(c, view, "one"))) + "</g>" : "";
      parts.straps = '<g data-j="straps">' + packState("both", strapsMarkup(c, view, "both") + (view === "side" ? packMarkup(c, view, "both") : "")) + packState("one", strapsMarkup(c, view, "one") + (view === "side" ? grp("translate(-2,8) rotate(9 " + -c.body.sh * 0.6 + " " + (-T + 6) + ")", packMarkup(c, view, "one")) : "")) + "</g>";
      parts.packT = view === "back" ? '<g data-j="packT">' + packState("both", packMarkup(c, view, "both")) + packState("one", grp("translate(5,9) rotate(9 " + c.body.sh + " " + (-T + 6) + ")", packMarkup(c, view, "one"))) + "</g>" : "";
      parts.packH = '<g data-j="packH"><g data-pk="hand">' + packHangMarkup(view) + "</g></g>";
    } else {
      parts.packB = parts.straps = parts.packT = parts.packH = "";
    }
    parts.accB = bare ? "" : '<g data-j="accB">' + accBehind(cf, view, accP) + "</g>";
    const arm = function(n, far) {
      const ts = side ? -1 : n === "aL" ? -1 : 1;
      return '<g data-j="' + n + '"><g data-j="' + n + '2">' + armForeMarkup(c, far, side) + '</g><g data-j="' + n + '1">' + armUpperMarkup(c, far, side) + '</g><g data-j="' + n + '3">' + handsMarkup(c, far, ts) + "</g></g>";
    };
    const legM = function(n, far) {
      return '<g data-j="' + n + '"><g data-j="' + n + '2">' + shinMarkup(c, far, view) + '</g><g data-j="' + n + '1">' + thighMarkup(c, far, view) + '</g><g data-j="' + n + '3">' + footMarkup(c, far, view) + "</g></g>";
    };
    parts.aL = arm("aL", side);
    parts.aR = arm("aR", false);
    parts.lL = legM("lL", side);
    parts.lR = legM("lR", false);
    parts.neck = '<g data-j="neck">' + rect(-c.body.neckW, -7, 2 * c.body.neckW, 13, 3, c.skin) + (CFG.mono || c.skin === "stranger" || view === "back" ? "" : rect(-c.body.neckW, 1, 2 * c.body.neckW, 5, 2, "shade")) + "</g>";
    parts.torso = '<g data-j="torso">' + torso2(c, view, T, 1) + "</g>";
    parts.acc = bare ? "" : '<g data-j="acc">' + accOver(cf, view, accP) + "</g>";
    parts.lany = !bare && c.acc.indexOf("lanyard") > -1 ? '<g data-j="lany">' + lanyardMarkup(c, view) + "</g>" : "";
    parts.cam2 = !bare && c.acc.indexOf("camera2") > -1 ? '<g data-j="cam2">' + cam2Markup(c, view) + "</g>" : "";
    parts.accN = bare ? "" : '<g data-j="accN">' + accNeck(c, view) + "</g>";
    parts.holdB = '<g data-j="holdB"></g>';
    const heads = o.heads || [view];
    parts.head = '<g data-j="head">' + heads.map(function(hv, i) {
      return headVariantMarkup(c, hv, { bare, hairCol: o.hairCol, face: o.face, down: o.down }).replace('<g data-hv="' + hv + '"', '<g data-hv="' + hv + '"' + (i ? ' style="display:none"' : ""));
    }).join("") + "</g>";
    parts.hold = '<g data-j="hold"></g>';
    return parts;
  }

  // packages/art/src/rig/solve.ts
  function handKind(h) {
    return h === "strap" ? "strap" : h === "pocket" ? "pocket" : h === "point" ? "point" : h === "wave" ? "wave" : "open";
  }
  var VIEW_YAW = { front: 0, three: 0.5, side: 1, back: 2 };
  function rigSolve(c, P, opts) {
    opts = opts || {};
    const view = opts.view || P.view || "front", side = view === "side", three = view === "three", fb = !side && !three, back = view === "back";
    const sitting = !!P.sit && (P.sitT == null || P.sitT >= 1);
    const po = P.noPosture || opts.noPosture ? {} : c.posture || {};
    const B = c.body, Lk = B.leg, T = BASE.torso * B.torso, up = BASE.upper * B.arm, fo = BASE.fore * B.arm;
    const slump = opts.slump != null ? opts.slump : P.slump || 0;
    const knee = sitting ? 0 : po.knee || 0, legK = fb && knee ? Math.cos(rad(knee)) : 1;
    const thigh = BASE.thigh * Lk * legK, shin = BASE.shin * Lk * legK;
    const lean = (P.lean || 0) + (sitting ? 0 : side ? po.lean || 0 : three ? (po.lean || 0) * 0.6 : po.leanF || 0) + slump * (side ? 7 : three ? 4 : 0);
    const hipX = (P.hipShift || 0) + (sitting || side ? 0 : (po.hipShift || 0) * (three ? 0.6 : 1));
    const hipW = side ? 1.5 : three ? B.hip * 0.6 : B.hip * 0.62;
    const hL = side ? [-1.5, 0] : three ? [-hipW + 2, 0] : [-hipW, 0], hR = side ? [1.5, 0] : three ? [hipW + 3, 0] : [hipW, 0];
    let l = (P.l || [[-3, 0], [3, 0]]).map(function(x) {
      return [x[0], x[1]];
    }), a = P.a || [[-10, 6], [10, -6]];
    if (!sitting && !P.ik) {
      if (fb) {
        const st = (po.stance || 0) * (1 - slump), kk = 1 - 0.6 * slump;
        l[0][0] = l[0][0] * kk - st;
        l[1][0] = l[1][0] * kk + st;
        l[0][1] += 5 * slump;
        l[1][1] -= 5 * slump;
      } else {
        const str = P.walk ? 1 - 0.38 * slump : 1, kn = knee * (three ? 0.7 : 1);
        l = l.map(function(x) {
          return [x[0] * str + kn, x[1] * str - kn * 1.7];
        });
      }
    }
    const lk = P.liftK || [0, 0], ls = P.legScale == null ? 1 : P.legScale;
    const fsit = !!P.sit && fb && !back && P.legs !== false, fsK = fsit ? lerp(1, 0.36, P.sitT == null ? 1 : clamp(P.sitT, 0, 1)) : 1;
    function leg(h, ang, lift, k) {
      let tl = thigh * (1 - (k || 0) * 0.35) * ls * fsK, sl = shin * (lift ? 0.8 : 1) * (P.short ? 0.85 : 1) * (1 - (k || 0)) * ls;
      const kp = limbEnd(h, ang[0], tl);
      if (fsit && (P.sitT == null || P.sitT >= 1)) {
        const need = (P.sit || 0) - BASE.ankle - kp[1], ca = Math.cos(rad(ang[0] + ang[1]));
        sl = clamp(need / Math.max(0.35, ca), 12, shin * 1.1);
      }
      const e = limbEnd(kp, ang[0] + ang[1], sl);
      return [h, kp, e];
    }
    let LL = leg([hL[0] + hipX, 0], l[0], P.lift === "L", lk[0]), LR = leg([hR[0] + hipX, 0], l[1], P.lift === "R", lk[1]);
    const standY = Math.max(LL[2][1], LR[2][1]) + BASE.ankle;
    const hipH = P.sit ? P.sitT == null || P.sitT >= 1 ? P.sit : lerp(standY, P.sit, P.sitT) : standY;
    const hipY = -hipH + (P.bounce || 0);
    const off = function(Pt) {
      return [Pt[0], Pt[1] + hipY];
    };
    LL = LL.map(off);
    LR = LR.map(off);
    const H0 = [hipX, hipY];
    const tr = function(p) {
      return add(H0, rot(p, lean));
    };
    const kS = 1 - 0.12 * slump + (po.open || 0);
    const lift2 = (P.breath || 0) + (P.shrug || 0);
    const shY = -T + 5 - slump * (fb ? -1.5 : 1.5) - lift2, tw = P.twist || 0;
    const shL = tr(side ? [-1 - tw, shY] : three ? [(-B.sh * 0.72 + 2.5) * kS - tw * 0.6, shY] : [(-B.sh + 1.5) * kS, shY]);
    const shR = tr(side ? [1.5 + tw, shY] : three ? [(B.sh * 0.7 + 2.5) * kS + tw * 0.6, shY] : [(B.sh - 1.5) * kS, shY]);
    const neck = tr([three ? 2.5 : side ? 2 : 0, -T - 2 - (po.neck || 0) + slump * 4.5 - (P.breath || 0) - (P.shrug || 0) * 0.3]);
    const pHead = sitting ? (po.head || 0) * 0.5 : po.head || 0;
    const headTilt = lean + (P.head || 0) + pHead * (side ? 1 : three ? 0.7 : 0.2) + slump * (side ? 12 : three ? 8 : 0);
    const headOff = (slump * 6 + (po.headFwd || 0)) * (side ? 1 : three ? 0.6 : 0);
    const hands = (P.hands || ["", ""]).map(handKind);
    function arm(sh, ang, hd) {
      const e = limbEnd(sh, ang[0], up);
      return [sh, e, limbEnd(e, ang[0] + ang[1], fo * (hd === "strap" ? 0.55 : hd === "pocket" ? 0.8 : 1))];
    }
    const AL = arm(shL, a[0], hands[0]), AR = arm(shR, a[1], hands[1]);
    let yaw;
    if (P.look != null)
      yaw = VIEW_YAW[view] + P.look;
    else {
      const hv0 = P.headView || view;
      yaw = VIEW_YAW[hv0] * (P.headTurn ? -1 : 1);
      if (P.headTurn && hv0 === "three")
        yaw = -0.5;
    }
    while (yaw > 2)
      yaw -= 4;
    while (yaw <= -2)
      yaw += 4;
    let hv, resid;
    const ay = Math.abs(yaw);
    if (ay < 0.25) {
      hv = "front";
      resid = yaw;
    } else if (ay < 0.75) {
      hv = "three";
      resid = ay - 0.5;
    } else if (ay < 1.45) {
      hv = "side";
      resid = ay - 1;
    } else {
      hv = "back";
      resid = 0;
    }
    const hflip = yaw < 0 && hv !== "front" && hv !== "back";
    if (back && hv === "front") {
      hv = "back";
      resid = 0;
    }
    let pack = opts.pack || (opts.noPack ? "off" : P.pack || "both");
    if (c.acc.indexOf("backpack") < 0)
      pack = "off";
    const hold = opts.bare ? null : opts.hold || P.hold || null;
    const gL = -(LL[2][1] + BASE.ankle), gR = -(LR[2][1] + BASE.ankle);
    return {
      c,
      view,
      side,
      three,
      fb,
      back,
      sitting: !!P.sit && (P.sitT == null || P.sitT > 0.6),
      T,
      lean,
      H0,
      kS,
      slump,
      LL,
      LR,
      thigh0: BASE.thigh * Lk,
      shin0: BASE.shin * Lk,
      AL,
      AR,
      up,
      fo,
      neck,
      po,
      neckH: (13 + slump * 3 + (po.neck || 0)) / 13,
      neckRot: headTilt * 0.5,
      headX: neck[0] + headOff,
      headY: neck[1] - c.head[1] + 3,
      headTilt,
      hv,
      hflip,
      resid,
      face: opts.face || P.face || "neutral",
      down: fb ? slump : 0,
      blink: P.blink || 0,
      fsit,
      hands,
      bh: P.behindHead || null,
      showLegs: P.legs !== false && ls > 0.04,
      pack,
      packHand: opts.packHand || P.packHand || "R",
      packRot: (P.packRot || 0) + (opts.packRot || 0),
      lanyard: P.lanyard || 0,
      hold,
      footTilt: P.foot || null,
      gL,
      gR
    };
  }
  function segXf(p0, p1, L0) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.sqrt(dx * dx + dy * dy) || 0.001, ang = Math.atan2(dx, dy) * 180 / Math.PI;
    const k = len / L0;
    return "translate(" + nf(p0[0]) + "," + nf(p0[1]) + ") rotate(" + nf(-ang) + ")" + (Math.abs(k - 1) > 0.01 ? " scale(1," + Math.round(k * 1000) / 1000 + ")" : "");
  }
  function footXf(S, Lg, i) {
    let e = Lg[2], k = Lg[1], ang = Math.atan2(e[0] - k[0], e[1] - k[1]) * 180 / Math.PI, tilt = S.footTilt ? S.footTilt[i] : Math.max(-35, Math.min(30, -ang * 0.35));
    if (S.fb)
      tilt = 0;
    return "translate(" + nf(e[0]) + "," + nf(e[1] + BASE.ankle - 3) + ")" + (tilt ? " rotate(" + nf(tilt) + ")" : "");
  }
  function rigXf(S) {
    const X = {}, torso = "translate(" + nf(S.H0[0]) + "," + nf(S.H0[1]) + ") rotate(" + nf(S.lean) + ")";
    const legs = [["lL", S.LL, 0], ["lR", S.LR, 1]];
    legs.forEach(function(q) {
      const Lg = q[1];
      X[q[0] + "1"] = segXf(Lg[0], Lg[1], S.thigh0);
      X[q[0] + "2"] = segXf(Lg[1], Lg[2], S.shin0);
      X[q[0] + "3"] = footXf(S, Lg, q[2]);
    });
    [["aL", S.AL], ["aR", S.AR]].forEach(function(q) {
      const A = q[1];
      X[q[0] + "1"] = segXf(A[0], A[1], S.up);
      X[q[0] + "2"] = segXf(A[1], A[2], S.fo);
      X[q[0] + "3"] = segXf(A[2], [A[2][0] + (A[2][0] - A[1][0]), A[2][1] + (A[2][1] - A[1][1])], Math.sqrt(Math.pow(A[2][0] - A[1][0], 2) + Math.pow(A[2][1] - A[1][1], 2)) || 1);
    });
    X.torso = torso + (Math.abs(S.kS - 1) > 0.005 ? " scale(" + Math.round(S.kS * 1000) / 1000 + ",1)" : "");
    X.acc = torso;
    X.pack = torso + (S.packRot ? " rotate(" + nf(S.packRot) + " 0 " + nf(-S.T + 6) + ")" : "");
    X.straps = torso;
    X.lany = torso + (S.lanyard ? " rotate(" + nf(S.lanyard) + " 0 " + nf(-S.T) + ")" : "");
    X.neck = "translate(" + nf(S.neck[0]) + "," + nf(S.neck[1]) + ") rotate(" + nf(S.neckRot) + ")" + (Math.abs(S.neckH - 1) > 0.01 ? " translate(0,-7) scale(1," + Math.round(S.neckH * 1000) / 1000 + ") translate(0,7)" : "");
    X.head = "translate(" + nf(S.headX) + "," + nf(S.headY) + ") rotate(" + nf(S.headTilt) + ") scale(1.05)";
    const hp = S.packHand === "L" ? S.AL[2] : S.AR[2];
    X.packHand = "translate(" + nf(hp[0]) + "," + nf(hp[1]) + ") rotate(" + (S.side ? 6 : -4) + ")";
    return X;
  }
  function setM(out, a, b, c, d, e, f) {
    out[0] = a;
    out[1] = b;
    out[2] = c;
    out[3] = d;
    out[4] = e;
    out[5] = f;
    return out;
  }
  function trs(out, x, y, deg, sx, sy) {
    const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
    return setM(out, cs * sx, sn * sx, -sn * sy, cs * sy, x, y);
  }
  function rotAbout(out, deg, cx, cy) {
    const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
    const tx = cx - (cs * cx - sn * cy), ty = cy - (sn * cx + cs * cy);
    const a = out[0], b = out[1], c = out[2], d = out[3];
    return setM(out, a * cs + c * sn, b * cs + d * sn, -a * sn + c * cs, -b * sn + d * cs, out[4] + a * tx + c * ty, out[5] + b * tx + d * ty);
  }
  function segM(out, p0, p1, L0) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.sqrt(dx * dx + dy * dy) || 0.001, ang = Math.atan2(dx, dy) * 180 / Math.PI;
    const k = len / L0;
    return trs(out, p0[0], p0[1], -ang, 1, Math.abs(k - 1) > 0.01 ? k : 1);
  }
  function footM(out, S, Lg, i) {
    const e = Lg[2], k = Lg[1], ang = Math.atan2(e[0] - k[0], e[1] - k[1]) * 180 / Math.PI;
    let tilt = S.footTilt ? S.footTilt[i] : Math.max(-35, Math.min(30, -ang * 0.35));
    if (S.fb)
      tilt = 0;
    return trs(out, e[0], e[1] + BASE.ankle - 3, tilt || 0, 1, 1);
  }
  var JOINTS = ["lL1", "lL2", "lL3", "lR1", "lR2", "lR3", "aL1", "aL2", "aL3", "aR1", "aR2", "aR3", "torso", "acc", "pack", "straps", "lany", "neck", "head", "packHand", "accN"];
  function newJointMats() {
    const o = {};
    for (const j of JOINTS)
      o[j] = [1, 0, 0, 1, 0, 0];
    return o;
  }
  function rigXfM(S, X) {
    const legs = [["lL", S.LL, 0], ["lR", S.LR, 1]];
    for (const [n, Lg, i] of legs) {
      segM(X[n + "1"], Lg[0], Lg[1], S.thigh0);
      segM(X[n + "2"], Lg[1], Lg[2], S.shin0);
      footM(X[n + "3"], S, Lg, i);
    }
    const arms = [["aL", S.AL], ["aR", S.AR]];
    for (const [n, A] of arms) {
      segM(X[n + "1"], A[0], A[1], S.up);
      segM(X[n + "2"], A[1], A[2], S.fo);
      const hx = A[2][0] - A[1][0], hy = A[2][1] - A[1][1];
      segM(X[n + "3"], A[2], [A[2][0] + hx, A[2][1] + hy], Math.sqrt(hx * hx + hy * hy) || 1);
    }
    const kS = Math.abs(S.kS - 1) > 0.005 ? S.kS : 1;
    trs(X.torso, S.H0[0], S.H0[1], S.lean, kS, 1);
    trs(X.acc, S.H0[0], S.H0[1], S.lean, 1, 1);
    trs(X.straps, S.H0[0], S.H0[1], S.lean, 1, 1);
    trs(X.pack, S.H0[0], S.H0[1], S.lean, 1, 1);
    if (S.packRot)
      rotAbout(X.pack, S.packRot, 0, -S.T + 6);
    trs(X.lany, S.H0[0], S.H0[1], S.lean, 1, 1);
    if (S.lanyard)
      rotAbout(X.lany, S.lanyard, 0, -S.T);
    trs(X.neck, S.neck[0], S.neck[1], S.neckRot, 1, 1);
    if (Math.abs(S.neckH - 1) > 0.01) {
      const n = X.neck, h = S.neckH;
      const ty = -7 + 7 * h;
      setM(n, n[0], n[1], n[2] * h, n[3] * h, n[4] + n[2] * ty, n[5] + n[3] * ty);
    }
    trs(X.head, S.headX, S.headY, S.headTilt, 1.05, 1.05);
    const hp = S.packHand === "L" ? S.AL[2] : S.AR[2];
    trs(X.packHand, hp[0], hp[1], S.side ? 6 : -4, 1, 1);
    setM(X.accN, 1, 0, 0, 1, S.neck[0], S.neck[1]);
    return X;
  }

  // packages/art/src/rig/figure.ts
  function rigStatic(c, S, o) {
    const parts = rigViewParts(c, S.view, { bare: o.bare, hairCol: o.hairCol, heads: [S.hv], shadow: o.shadow, face: S.face, down: S.down }), X = rigXf(S);
    const setT = function(s, name, tr) {
      return s.replace('data-j="' + name + '"', 'data-j="' + name + '" transform="' + tr + '"');
    };
    let order = rigOrder(S.view, S.bh, S.fsit && !S.side), out = "";
    order.forEach(function(n) {
      let s = parts[n] || "";
      if (!s)
        return;
      if (n === "aL" || n === "aR" || n === "lL" || n === "lR") {
        if ((n === "lL" || n === "lR") && !S.showLegs)
          return;
        [1, 2, 3].forEach(function(k) {
          s = setT(s, n + k, X[n + k]);
        });
        if (n === "aL" || n === "aR") {
          const hk = S.hands[n === "aL" ? 0 : 1];
          s = s.replace(/<g data-hd="(\w+)"( style="display:none")?/g, function(m0, name) {
            return '<g data-hd="' + name + '"' + (name === hk ? "" : ' style="display:none"');
          });
        }
      }
      if (n === "packB" || n === "packT") {
        s = setT(s, n === "packB" ? "pack" : "packT", X.pack);
        s = s.replace(/<g data-pk="(\w+)">/g, function(m0, st) {
          return '<g data-pk="' + st + '"' + (st === S.pack ? "" : ' style="display:none"') + ">";
        });
      }
      if (n === "straps") {
        s = setT(s, "straps", X.straps);
        s = s.replace(/<g data-pk="(\w+)">/g, function(m0, st) {
          return '<g data-pk="' + st + '"' + (st === S.pack ? "" : ' style="display:none"') + ">";
        });
      }
      if (n === "packH") {
        if (S.pack !== "hand")
          return;
        s = setT(s, "packH", X.packHand);
      }
      if (n === "torso")
        s = setT(s, "torso", X.torso);
      if (n === "accB" || n === "acc")
        s = setT(s, n, X.acc);
      if (n === "lany")
        s = setT(s, "lany", X.lany);
      if (n === "cam2") {
        if (S.hold === "camera-face" || S.hold === "camera-hands" || S.hold === "camera-up")
          return;
        s = setT(s, "cam2", X.acc);
      }
      if (n === "accN")
        s = setT(s, "accN", "translate(" + nf(S.neck[0]) + "," + nf(S.neck[1]) + ")");
      if (n === "neck")
        s = setT(s, "neck", X.neck);
      if (n === "head") {
        s = setT(s, "head", X.head);
        const fx = S.resid ? ' transform="translate(' + nf(S.resid * c.head[0] * 0.55) + ',0)"' : "";
        if (S.hflip)
          s = s.replace('<g data-hv="' + S.hv + '"', '<g data-hv="' + S.hv + '" transform="scale(-1,1)"');
        if (fx)
          s = s.replace('<g data-face="' + S.hv + '"', '<g data-face="' + S.hv + '"' + fx);
      }
      if (n === "holdB") {
        s = S.hold === "guitar" ? '<g data-j="holdB">' + holdMarkup(S) + "</g>" : "";
      }
      if (n === "hold") {
        s = S.hold && S.hold !== "guitar" ? '<g data-j="hold">' + holdMarkup(S) + "</g>" : "";
      }
      if (n === "shadow")
        s = '<g data-j="shadow">' + shadowMarkup(S) + "</g>";
      out += s;
    });
    return out;
  }
  function figure(char, opts) {
    opts = opts || {};
    const c = typeof char === "string" ? CAST[char] || CAST.stranger : char;
    const P = typeof opts.pose === "object" ? opts.pose : POSES[opts.pose || "stand"] || POSES.stand;
    const prevMono = CFG.mono;
    if (opts.mono)
      CFG.mono = col(opts.mono);
    const S = rigSolve(c, P, opts);
    const inner = rigStatic(c, S, opts);
    CFG.mono = prevMono;
    const s = opts.s || 1, f = opts.facing || 1;
    return grp("translate(" + nf(opts.x || 0) + "," + nf(opts.y || 0) + ") scale(" + nf(s * f * 1000) / 1000 + "," + nf(s * 1000) / 1000 + ")", inner, ' class="rb-fig2 rb-fig2-' + (typeof char === "string" ? char : "x") + '" data-view="' + S.view + '"' + (opts.attrs || ""));
  }

  // packages/art/src/motion/pose.ts
  function poseObj(p) {
    return typeof p === "string" ? POSES[p] || POSES.stand : p || POSES.stand;
  }
  function lookOf(P) {
    if (P.look != null)
      return P.look;
    let hv0 = P.headView || P.view || "front", yaw = VIEW_YAW[hv0] * (P.headTurn ? -1 : 1);
    if (P.headTurn && hv0 === "three")
      yaw = -0.5;
    let d = yaw - VIEW_YAW[P.view || "front"];
    while (d > 2)
      d -= 4;
    while (d <= -2)
      d += 4;
    return d;
  }
  function lerpArr(A, B, t) {
    return [lerp(A[0], B[0], t), lerp(A[1], B[1], t)];
  }
  function lerpPose(A, B, t, ov) {
    A = poseObj(A);
    B = poseObj(B);
    if (t <= 0)
      return A;
    if (t >= 1)
      return B;
    const e = ov === false ? function() {
      return t;
    } : function(d, len) {
      return cl01((t - d) / (len || 1 - d));
    };
    const tS = e(0, 0.82), tE = e(0.14, 0.86), tH = e(0.1, 0.9), tL = e(0, 0.86), tG = e(0, 1);
    const aA = A.a || [[-10, 6], [10, -6]], aB = B.a || [[-10, 6], [10, -6]], lA = A.l || [[-3, 0], [3, 0]], lB = B.l || [[-3, 0], [3, 0]];
    const hB = (t < 0.6 ? A : B).hands;
    const P = {
      view: t < 0.5 ? A.view || "front" : B.view || "front",
      a: [[lerp(aA[0][0], aB[0][0], tS), lerp(aA[0][1], aB[0][1], tE)], [lerp(aA[1][0], aB[1][0], tS), lerp(aA[1][1], aB[1][1], tE)]],
      l: [lerpArr(lA[0], lB[0], tG), lerpArr(lA[1], lB[1], tG)],
      lean: lerp(A.lean || 0, B.lean || 0, tL),
      head: lerp(A.head || 0, B.head || 0, tH),
      hipShift: lerp(A.hipShift || 0, B.hipShift || 0, tG),
      bounce: lerp(A.bounce || 0, B.bounce || 0, tG),
      twist: lerp(A.twist || 0, B.twist || 0, tG),
      shrug: lerp(A.shrug || 0, B.shrug || 0, tG),
      slump: lerp(A.slump || 0, B.slump || 0, tG),
      look: lerp(lookOf(A), lookOf(B), tH),
      packRot: lerp(A.packRot || 0, B.packRot || 0, tG),
      lanyard: lerp(A.lanyard || 0, B.lanyard || 0, tG),
      hands: [hB ? hB[0] : "", hB ? hB[1] : ""],
      face: (t < 0.35 ? A : B).face,
      hold: (t < 0.5 ? A : B).hold,
      pack: (t < 0.5 ? A : B).pack,
      packHand: (t < 0.5 ? A : B).packHand,
      behindHead: (t < 0.5 ? A : B).behindHead,
      ik: A.ik && B.ik,
      walk: false,
      noPosture: (t < 0.5 ? A : B).noPosture
    };
    if (A.foot || B.foot) {
      const fA = A.foot || [0, 0], fB = B.foot || [0, 0];
      P.foot = [lerp(fA[0], fB[0], tG), lerp(fA[1], fB[1], tG)];
    }
    if (A.liftK || B.liftK) {
      const kA = A.liftK || [0, 0], kB = B.liftK || [0, 0];
      P.liftK = [lerp(kA[0], kB[0], tG), lerp(kA[1], kB[1], tG)];
    }
    if (A.sit || B.sit) {
      P.sit = B.sit || A.sit;
      const sitT = A.sit && B.sit ? 1 : B.sit ? tG : 1 - tG;
      P.sitT = sitT;
      if (A.sit && B.sit)
        P.sit = lerp(A.sit, B.sit, tG);
      P.legs = A.legs === false && B.legs === false ? false : undefined;
      P.legScale = (B.legs === false ? 1 - tG : 1) * (A.legs === false ? tG : 1);
      if (sitT >= 1 && (t < 0.5 ? A : B).legs === false)
        P.legs = false;
    }
    if (A.headLift || B.headLift)
      P.shrug = (P.shrug || 0) - lerp(A.headLift || 0, B.headLift || 0, tG);
    return P;
  }
  function withP(P, o) {
    const Q = {};
    let k;
    for (k in P)
      Q[k] = P[k];
    for (k in o)
      if (o[k] !== undefined)
        Q[k] = o[k];
    return Q;
  }
  function mirrorPose(P0) {
    const P = poseObj(P0);
    const Q = withP(P, {}), a = P.a || [[-10, 6], [10, -6]], l = P.l || [[-3, 0], [3, 0]];
    Q.a = [[-a[1][0], -a[1][1]], [-a[0][0], -a[0][1]]];
    Q.l = [[-l[1][0], -l[1][1]], [-l[0][0], -l[0][1]]];
    if (P.hands)
      Q.hands = [P.hands[1], P.hands[0]];
    return Q;
  }
  function cardPose(name) {
    const mi = name.indexOf("|mirror") > 0;
    return mi ? mirrorPose(name.split("|")[0]) : poseObj(name);
  }

  // packages/art/src/rig/puppet-markup.ts
  var PUP_HEADS = { front: ["front", "three", "side"], three: ["three", "front", "side"], side: ["side", "three", "front"], back: ["back", "side", "three"] };
  function puppetSVG(id, ch, o) {
    o = o || {};
    const c = CAST[ch] || CAST.stranger, views = o.views || ["front", "three", "side", "back"];
    const prevMono = CFG.mono;
    if (o.mono)
      CFG.mono = col(o.mono);
    const hv = o.heads || [];
    if (!o.heads)
      views.forEach(function(v) {
        PUP_HEADS[v].forEach(function(h) {
          if (hv.indexOf(h) < 0)
            hv.push(h);
        });
      });
    const rigs = views.map(function(v, i) {
      const parts = rigViewParts(c, v, { bare: o.bare, heads: [], shadow: o.shadow !== false, face: o.face });
      parts.head = i ? '<g data-hph="1"></g>' : '<g data-hph="1"></g>' + rigViewParts(c, v, { bare: o.bare, heads: hv, face: o.face }).head.replace('<g data-j="head">', '<g data-j="head" data-hshare="1">');
      return '<g data-rig="' + v + '"' + (i ? ' style="display:none"' : "") + ">" + rigOrder(v, null).map(function(n) {
        return parts[n] || "";
      }).join("") + "</g>";
    }).join("");
    CFG.mono = prevMono;
    return '<g data-pup="' + id + '" data-ch="' + ch + '"' + (o.mono ? ' data-mono="1"' : "") + ' transform="translate(' + nf(o.x || 0) + "," + nf(o.y || 0) + ") scale(" + nf(o.s || 1) + ')">' + rigs + "</g>";
  }
  function walkerSVG(id, ch, o) {
    o = o || {};
    return puppetSVG(id, ch, Object.assign({ views: [o.back ? "back" : "side"], heads: [o.back ? "back" : "side"] }, o));
  }

  // packages/art/src/events/art.ts
  function partyWorld(w, h, o) {
    o = o || {};
    const gy = h * (o.gy || 0.84), k = o.k || Math.min(w / 520, gy / 384), cx = w * 0.5, S = o.s || 1.32 * k;
    let bg = rect(0, 0, w, h, 0, "forest-900") + haloSVG(cx, gy - 150 * k, 320 * k, "mustard-500", 0.55) + ringsSVG(cx, gy - 150 * k, [150 * k, 215 * k], "mustard-300", 1);
    bg += stringLights(-10, 60 * k, w + 10, 40 * k, 34 * k, Math.max(10, Math.round(w / 44)));
    const beam = function(x, c) {
      return grp("translate(" + nf(x) + "," + nf(-10) + ")", '<g class="rb-sway" data-beam="1">' + path("M-6,0L6,0L" + nf(110 * k) + "," + nf(gy + 10) + "L" + nf(-110 * k) + "," + nf(gy + 10) + "Z", c, "opacity:.16") + rect(-9, -4, 18, 16, 3, "forest-950") + "</g>");
    };
    bg += beam(w * 0.18, "mustard-300") + beam(w * 0.82, "cream-50") + prop("disco", { x: cx, y: 100 * k, s: 0.9 * k });
    bg += rect(0, gy, w, h - gy, 0, "forest-800") + rect(0, gy, w, 10 * k, 0, "terracotta-500");
    bg += star4(w * 0.12, 150 * k, 9 * k, "mustard-300") + star4(w * 0.88, 170 * k, 7 * k, "cream-50") + star4(w * 0.68, 70 * k, 5 * k, "cream-50");
    const cast = o.cast || [["muse", -0.28, "m-play", "m-laugh"], ["fresher", 0, "f-dance", "f-laugh"], ["senior", 0.28, "s-dance", "cheer"]];
    const frame = function(q) {
      return cast.map(function(c) {
        const y = gy + (c[0] === "fresher" ? 14 * k : 4);
        return footShadow(cx + c[1] * w, y, 26 * S) + figure(c[0], { x: cx + c[1] * w, y, s: S * (c[0] === "fresher" ? 1.1 : 1), pose: q ? c[3] : c[2], noPack: true, facing: c[4] || 1 });
      }).join("");
      if (o.live) {
        const lc = cast.map(function(c, i) {
          const y = gy + (c[0] === "fresher" ? 14 * k : 4), x = cx + c[1] * w, sc = S * (c[0] === "fresher" ? 1.1 : 1), A = DANCE[c[0]] || [c[2], c[3]];
          const views = [poseObj(A[0]).view || "front", poseObj(A[1]).view || "front"].filter(function(v, j, a) {
            return a.indexOf(v) === j;
          });
          return '<g data-loop="dance" data-pa="' + A[0] + '" data-pb="' + A[1] + '" data-i="' + i + '" data-x="' + nf(x) + '" data-y="' + nf(y) + '" data-s="' + nf(sc) + '" data-f="' + (c[4] || 1) + '">' + puppetSVG("cp" + uid(), c[0], { views, x, y, s: sc }) + "</g>";
        }).join("");
        return { bg, cast: [lc, lc], fx, gy };
      }
    };
    var fx = pixels(0, 0, w, h * 0.7, { cols: ["mustard-300", "cream-50", "terracotta-300", "mustard-500"], n: Math.round(w * h / 9000), sizes: [8, 12], seed: 33, attrs: ' data-l="conf"' });
    return { bg, cast: [frame(0), frame(1)], fx, gy };
  }
  function garbaWorld(w, h, o) {
    o = o || {};
    const gy = h * (o.gy || 0.6), k = o.k || Math.min(w / 520, gy / 384), cx = w * 0.5, S = o.s || 1.36 * k;
    let bg = rect(0, 0, w, h, 0, "terracotta-500") + ringsSVG(cx, gy - 30 * k, [90 * k, 150 * k, 210 * k, 270 * k], "mustard-300", 2) + haloSVG(cx, gy - 120 * k, 260 * k, "mustard-500", 0.6);
    bg += bunting(-10, 34 * k, w + 10, 34 * k, 22 * k, Math.max(10, Math.round(w / 38)));
    bg += ell(cx, (o.cy || gy) + 6 * k, (o.rx || 220 * k) + 20 * k, (o.ry || 26 * k) + 10 * k, "terracotta-700", "opacity:.5");
    bg += '<g class="rb-twinkle">' + pixels(cx - 160 * k, gy - 260 * k, 320 * k, 160 * k, { cols: ["mustard-300", "mustard-500", "cream-50"], n: 12, sizes: [8, 12], seed: 9 }) + "</g>";
    const cast = o.cast || ["dancer", "fresher", "senior", "muse", "gamer", "lens"];
    const dancers = cast.map(function(c) {
      const pz = (ROLE_POSES[c] || {}).garba || "d-garba";
      return [figure(c, { s: S, pose: pz, noPack: true, hold: "dandiya" }), figure(c, { s: S, pose: pz, noPack: true, hold: "dandiya", facing: -1 })];
    });
    return { bg, dancers, cast, gy, cx };
  }
  function garbaRing(n, t, cx, cy, rx, ry) {
    const out = [];
    for (let i = 0;i < n; i++) {
      const a = t + i * Math.PI * 2 / n, sn = Math.sin(a);
      out.push({ i, x: cx + Math.cos(a) * rx, y: cy + sn * ry, s: 0.8 + 0.2 * (sn + 1) / 2, dir: Math.cos(a + Math.PI / 2) > 0 ? 0 : 1 });
    }
    return out.sort(function(a, b) {
      return a.y - b.y;
    });
  }
  function eventArt(kind, w, h, opt) {
    w = w || 520;
    h = h || 640;
    let gyF = opt && opt.gy || 0.6, k = Math.min(w / 520, h * gyF / 384), out = "", gy = h * gyF;
    const live = !!(opt && opt.live);
    if (kind === "party") {
      const pw = partyWorld(w, h, { gy: Math.max(gyF, 0.6), live });
      out += pw.bg + pw.cast[0] + pw.fx;
    } else if (kind === "garba" && live) {
      const gl = garbaWorld(w, h, { gy: gyF, cast: ["dancer", "fresher", "senior"] }), gS = 1.36 * k;
      out += gl.bg + '<g data-ring="1">' + ["dancer", "fresher", "senior"].map(function(c, i) {
        const pz = (ROLE_POSES[c] || {}).garba || "d-garba";
        return '<g data-loop="garba" data-pa="' + pz + '" data-pb="' + pz + '|mirror" data-i="' + i + '" data-n="3" data-cx="' + nf(gl.cx) + '" data-cy="' + nf(gy + 6) + '" data-rx="' + nf(120 * k) + '" data-ry="' + nf(12 * k) + '" data-s="' + nf(gS) + '">' + puppetSVG("cp" + uid(), c, { views: ["three", "front"], s: gS, bare: false }) + "</g>";
      }).join("") + "</g>";
      out += prop("dandiya", { x: w * 0.88, y: 150 * k, s: 0.55 * k, r: 12 });
    } else if (kind === "garba") {
      const gw = garbaWorld(w, h, { gy: gyF });
      out += gw.bg + garbaRing(3, 0.35, gw.cx, gy + 6, 120 * k, 12 * k).map(function(d) {
        return '<g transform="translate(' + nf(d.x) + "," + nf(d.y) + ") scale(" + nf(d.s) + ')">' + gw.dancers[d.i][d.dir] + "</g>";
      }).join("");
      out += prop("dandiya", { x: w * 0.88, y: 150 * k, s: 0.55 * k, r: 12 });
    } else if (kind === "mystery") {
      out += rect(0, 0, w, h, 0, "forest-700") + ringsSVG(w * 0.5, gy - 130 * k, [80 * k, 140 * k, 200 * k], "forest-400", 1.2);
      out += '<text x="' + w * 0.5 + '" y="' + (gy - 40 * k) + '" text-anchor="middle" style="font-family:var(--font-sans,Arial);font-weight:700;font-size:' + 260 * k + "px;letter-spacing:-.06em;fill:none;stroke:" + col("mustard-300") + ';stroke-width:2">?</text>';
      out += rect(0, gy, w, h - gy, 0, "forest-800");
      out += figure("stranger", { x: w * 0.3, y: gy + 4, s: 1.2 * k, pose: "stand-back", mono: "stranger-dark" }) + figure("stranger2", { x: w * 0.72, y: gy + 4, s: 1.2 * k, pose: "stand-back", mono: "stranger-dark" });
      out += star4(w * 0.2, 120 * k, 8 * k, "mustard-300") + star4(w * 0.8, 90 * k, 6 * k, "cream-50");
    } else if (kind === "jam") {
      out += rect(0, 0, w, h, 0, "forest-800") + prop("light", { x: w * 0.18, y: 90 * k, s: 1.2 * k, r: 18 }) + haloSVG(w * 0.5, gy - 120 * k, 260 * k, "mustard-500", 0.5);
      out += rect(0, gy, w, h - gy, 0, "forest-900") + rect(w * 0.12, gy - 16 * k, w * 0.76, 18 * k, 4, "terracotta-500");
      out += figure("muse", { x: w * 0.42, y: gy - 14 * k, s: 1.36 * k, pose: "m-play" }) + prop("mic", { x: w * 0.74, y: gy - 70 * k, s: 0.9 * k });
    } else if (kind === "esports") {
      out += rect(0, 0, w, h, 0, "forest-900") + rect(w * 0.14, 70 * k, w * 0.72, 190 * k, 14 * k, "forest-600") + rect(w * 0.17, 82 * k, w * 0.66, 166 * k, 10 * k, "cloth-sage") + star4(w * 0.5, 165 * k, 30 * k, "mustard-300") + rect(w * 0.46, 260 * k, w * 0.08, 30 * k, 0, "forest-600");
      out += rect(0, gy, w, h - gy, 0, "forest-800");
      out += figure("gamer", { x: w * 0.36, y: gy + 4, s: 1.36 * k, pose: "g-phone" }) + figure("fresher", { x: w * 0.66, y: gy + 4, s: 1.32 * k, pose: "cheer", noPack: true });
    } else if (kind === "culture") {
      out += rect(0, 0, w, h, 0, "mustard-500") + haloSVG(w * 0.5, gy - 140 * k, 240 * k, "cream-50", 0.7) + rect(0, gy, w, h - gy, 0, "terracotta-500");
      out += figure("dancer", { x: w * 0.5, y: gy + 4, s: 1.5 * k, pose: "d-twirl" });
    } else if (kind === "connect") {
      out += rect(0, 0, w, h, 0, "forest-800") + haloSVG(w * 0.5, gy - 130 * k, 240 * k, "mustard-500", 0.55) + rect(0, gy, w, h - gy, 0, "forest-900");
      out += figure("fresher", { x: w * 0.36, y: gy + 4, s: 1.36 * k, pose: "f-arc-3" }) + figure("muse", { x: w * 0.66, y: gy + 4, s: 1.36 * k, pose: "m-laugh", facing: -1 });
    } else if (kind === "gang") {
      out += rect(0, 0, w, h, 0, "cream-100") + haloSVG(w * 0.5, gy - 130 * k, 240 * k, "terracotta-300", 0.6) + rect(0, gy, w, h - gy, 0, "cream-200");
      out += figure("senior", { x: w * 0.3, y: gy + 4, s: 1.36 * k, pose: "s-arm-around" }) + figure("fresher", { x: w * 0.44, y: gy + 4, s: 1.36 * k, pose: "f-pose", noPack: true }) + figure("lens", { x: w * 0.76, y: gy + 4, s: 1.3 * k, pose: "p-shoot", facing: -1 });
    }
    return svgDoc("0 0 " + w + " " + h, out, ' preserveAspectRatio="xMidYMid slice" class="rb-ecard-svg"');
  }
  function selfieArt(w, h) {
    let out = rect(0, 0, w, h, 0, "mustard-300") + haloSVG(w * 0.5, h * 0.42, w * 0.6, "cream-50", 0.8);
    out += figure("senior", { x: w * 0.22, y: h + 120, s: 2.1, pose: "s-arm-around", face: "grin" }) + figure("muse", { x: w * 0.8, y: h + 130, s: 2.1, pose: "m-laugh", facing: -1 }) + figure("fresher", { x: w * 0.5, y: h + 96, s: 2.2, pose: "f-pose", noPack: true });
    return svgDoc("0 0 " + w + " " + h, out, ' preserveAspectRatio="xMidYMid slice" class="rb-media-svg"');
  }
  // packages/art/src/motion/clock.ts
  var STAGE = { rest: false, clock: null, poseMs: 125, ambient: false, now: 0, resting: false };
  // packages/art/src/motion/life.ts
  var LIFE = { settleAt: -1e9, restSince: -1e9, busySince: -1e9, ampAtBusy: 0 };
  function bumpT(t, d) {
    return t <= 0 || t >= d ? 0 : Math.sin(Math.PI * t / d);
  }
  function lifeAmp() {
    const now = STAGE.now;
    if (STAGE.resting)
      return EASES.soft(cl01((now - LIFE.restSince) / 800));
    return LIFE.ampAtBusy * (1 - EASES.soft(cl01((now - LIFE.busySince) / 250)));
  }
  function lifeRest(now) {
    STAGE.resting = true;
    LIFE.restSince = now;
    LIFE.settleAt = now;
  }
  function lifeBusy(now) {
    LIFE.ampAtBusy = STAGE.resting ? lifeAmp() : 0;
    STAGE.resting = false;
    LIFE.busySince = now;
  }
  function lifeOffsets(pp, P) {
    const now = STAGE.now, { seed: sd, ch } = pp, Q = withP(P, {});
    const bp = ch === "senior" ? 4300 : ch === "gamer" ? 3300 : 3700;
    Q.breath = (P.breath || 0) + 0.75 * Math.sin(2 * Math.PI * now / bp + sd * 6.3);
    const bi = 2600 + sd * 2800, ph = (now + sd * 9973) % bi, bl = ph < 120 ? 1 - Math.abs(ph - 60) / 60 : sd > 0.6 && ph > 260 && ph < 380 ? 1 - Math.abs(ph - 320) / 60 : 0;
    if (!pp.mono)
      Q.blink = Math.max(P.blink || 0, bl);
    const k = P.walk ? 0 : lifeAmp();
    if (k > 0.001) {
      Q.hipShift = (P.hipShift || 0) + k * 1.4 * Math.sin(2 * Math.PI * now / (6800 + sd * 2000) + sd * 4);
      Q.lean = (P.lean || 0) + k * 0.7 * Math.sin(2 * Math.PI * now / (5900 + sd * 1500) + sd * 2);
      const gi = 5200 + sd * 3400, gp = (now + sd * 7919) % gi, gb = bumpT(gp, 1600);
      if (gb > 0 && !pp.mono) {
        const l0 = lookOf(P), tgt = pp.glanceTo != null ? pp.glanceTo : l0 + (sd > 0.5 ? 0.35 : -0.35);
        Q.look = l0 + (tgt - l0) * k * EASES.soft(Math.min(1, gb * 1.7));
      }
      const ts = now - LIFE.settleAt;
      if (ts >= 0 && ts < 1800) {
        const dmp = Math.exp(-ts / 420) * Math.sin(ts / 105 + sd);
        Q.packRot = (P.packRot || 0) + 6 * dmp;
        Q.lanyard = (P.lanyard || 0) + 8 * dmp;
        Q.head = (P.head || 0) + 1.4 * Math.exp(-ts / 260) * Math.sin(ts / 120);
      }
      if (ch === "fresher" && (P.slump || 0) > 0.5) {
        const ap = (now + 1800 + sd * 900) % 7400, ab = bumpT(ap, 900) * k;
        if (ab) {
          Q.shrug = (P.shrug || 0) + 3 * ab;
          Q.packRot = (Q.packRot || 0) - 3.5 * ab;
        }
      }
      const idl = pp.idle || {};
      if (idl.groove)
        Q.head = (Q.head || P.head || 0) + k * 2.4 * Math.sin(2 * Math.PI * now / 620);
      if (ch === "senior")
        Q.lanyard = (Q.lanyard || P.lanyard || 0) + k * 1.4 * Math.sin(2 * Math.PI * now / 2900);
      if (idl.talk && k > 0.5 && now - LIFE.restSince < idl.talk) {
        Q.face = Math.floor(now / 150) % 3 === 1 ? "grin" : "talk";
      }
      if (idl.laugh && k > 0.5 && Math.floor((now + sd * 3000) / 3600) % 3 === 0) {
        const lp = (now + sd * 3000) % 3600;
        if (lp < 900) {
          Q.face = "laugh";
          Q.head = (Q.head || P.head || 0) - 4 * bumpT(lp, 900);
          Q.lean = (Q.lean || 0) - 2 * bumpT(lp, 900);
        }
      }
    }
    return Q;
  }
  // packages/art/src/rig/walk.ts
  var WALK_BETA = 0.6;
  function walkGeom(ch, sl) {
    const c = CAST[ch] || CAST.stranger, w = WALK[ch] || WALK.fresher, Lk = c.body.leg, th = BASE.thigh * Lk, sh = BASE.shin * Lk, L = th + sh;
    const deg = w.stride * (ch === "fresher" ? 1 - 0.38 * (sl || 0) : 1), a = L * Math.sin(rad(deg)) * 0.95;
    return { c, w, th, sh, L, a };
  }
  function walkCycle(ch, sl) {
    const g = walkGeom(ch, sl);
    return 2 * g.a / WALK_BETA;
  }
  function ik2(th, sh, x, y) {
    let d = Math.sqrt(x * x + y * y), mx = (th + sh) * 0.998;
    if (d > mx) {
      x *= mx / d;
      y *= mx / d;
      d = mx;
    }
    const ad = Math.atan2(x, y) * 180 / Math.PI, al = Math.acos(Math.max(-1, Math.min(1, (th * th + d * d - sh * sh) / (2 * th * d)))) * 180 / Math.PI;
    const ta = ad + al, k = limbEnd([0, 0], ta, th), sa = Math.atan2(x - k[0], y - k[1]) * 180 / Math.PI;
    return [ta, sa - ta];
  }
  function walkAt(ch, phase, o) {
    o = o || {};
    const sl = o.slump || 0, g = walkGeom(ch, sl), { w, a, L } = g, ph = phase - Math.floor(phase);
    const lift = L * (ch === "dancer" ? 0.11 : ch === "gamer" ? 0.1 : 0.13) * (1 - 0.35 * sl);
    const foot = function(u) {
      u = u - Math.floor(u);
      if (u < WALK_BETA) {
        const t = u / WALK_BETA;
        return { x: a - 2 * a * t, y: 0, ang: lerp(-14, t > 0.75 ? 28 : 6, t > 0.75 ? (t - 0.75) / 0.25 : t / 0.75 * 0.4) };
      }
      const s = (u - WALK_BETA) / (1 - WALK_BETA), e = s * s * (3 - 2 * s);
      return { x: -a + 2 * a * e, y: -lift * Math.sin(Math.PI * Math.min(1, s * 1.1)), ang: lerp(w.toe ? 40 : 30, -14, e) };
    };
    const hHigh = L * 0.975, hLow = Math.sqrt(Math.pow(L * 0.99, 2) - a * a), bob = Math.min(hHigh - hLow, L * 0.08) * Math.max(0.5, (w.bounce || 3) / 3);
    const hh = hHigh - bob * (0.5 + 0.5 * Math.cos(4 * Math.PI * ph));
    const fN = foot(ph), fF = foot(ph + 0.5);
    const lN = ik2(g.th, g.sh, fN.x, hh + fN.y), lF = ik2(g.th, g.sh, fF.x, hh + fF.y);
    const ar = w.arm * (ch === "fresher" ? 1 - 0.5 * sl : 1), e = w.elbow, lag = 0.05;
    const sw = Math.cos(2 * Math.PI * (ph - lag)), nearSh = -ar * sw, farSh = ar * sw;
    let A = [[farSh, e + Math.max(0, farSh) * 0.45], [nearSh, e + Math.max(0, nearSh) * 0.45]];
    let hands = (w.hands || ["", ""]).slice();
    if (ch === "senior")
      A[1] = [-20, 18];
    if (ch === "fresher" && sl >= 0.55) {
      A = [[2, 160], [-2, 158]];
      hands = ["strap", "strap"];
    } else if (ch === "fresher" && sl >= 0.3) {
      A[0] = [2, 160];
      hands = ["strap", hands[1]];
    }
    if (w.fixedArms)
      A = w.fixedArms.map(function(x) {
        return [x[0], x[1]];
      });
    const osc = Math.cos(4 * Math.PI * ph);
    const P = {
      view: "side",
      ik: true,
      walk: true,
      lean: (w.lean || 0) + 1.2 * osc,
      a: A,
      l: [lF, lN],
      foot: [fF.ang, fN.ang],
      hands,
      hold: w.hold,
      twist: 2.4 * Math.cos(2 * Math.PI * ph),
      head: -1 * osc + (w.headBob ? Math.cos(4 * Math.PI * ph) * w.headBob * 0.6 : 0),
      packRot: 3.2 * Math.sin(4 * Math.PI * ph - 0.9),
      lanyard: 3 * Math.sin(4 * Math.PI * ph - 1.1),
      face: o.face || (ch === "fresher" && sl > 0.5 ? "unsure" : "easy"),
      slump: sl || 0
    };
    if (o.look != null)
      P.look = o.look;
    return P;
  }
  function backWalkAt(ch, phase, o) {
    o = o || {};
    const ph = phase - Math.floor(phase), s1 = Math.sin(2 * Math.PI * ph), c1 = Math.cos(2 * Math.PI * ph);
    const kL = Math.max(0, Math.sin(2 * Math.PI * ph)) * 0.24, kR = Math.max(0, -Math.sin(2 * Math.PI * ph)) * 0.24, sw = (WALK[ch] || WALK.fresher).arm * 0.3;
    const sl = o.slump || 0, strap = ch === "fresher" && sl >= 0.55;
    return {
      view: "back",
      ik: true,
      l: [[-3, 0], [3, 0]],
      liftK: [kL, kR],
      hipShift: 2.6 * s1,
      lean: 1.6 * s1,
      bounce: -1.4 * Math.abs(c1),
      a: strap ? [[-5, 163], [5, -163]] : [[-8 - sw * s1, 6], [8 - sw * s1, -6]],
      hands: strap ? ["strap", "strap"] : ["", ""],
      packRot: 2.6 * Math.sin(2 * Math.PI * ph - 0.8),
      slump: sl
    };
  }
  function frontWalkAt(ch, phase, o) {
    o = o || {};
    const P = backWalkAt(ch, phase, o), ph = phase - Math.floor(phase), s1 = Math.sin(2 * Math.PI * ph), sw = (WALK[ch] || WALK.fresher).arm * 0.35;
    P.view = "front";
    P.face = o.face || "easy";
    if (!(ch === "fresher" && (o.slump || 0) >= 0.55))
      P.a = [[-9 + sw * s1, 8 + Math.max(0, sw * s1) * 0.4], [9 + sw * s1, -8 + Math.min(0, sw * s1) * 0.4]];
    if (ch === "senior" && P.a) {
      P.a[1] = [12, -4];
      P.hands = ["", "pocket"];
    }
    if (WALK[ch] && WALK[ch].fixedArms) {
      P.a = [[-12, 128], [12, -128]];
      P.hold = WALK[ch].hold;
    }
    return P;
  }
  function walkPose(ch, k, o) {
    return walkAt(ch, [0, 0.12, 0.27, 0.5][(k % 4 + 4) % 4], o);
  }

  // packages/art/src/motion/tracks.ts
  function resolveTrack(tr) {
    if (tr.__r)
      return tr.__r;
    const out = [];
    let prev = {};
    tr.forEach(function(k) {
      const r = {};
      let n;
      for (n in prev)
        r[n] = prev[n];
      for (n in k)
        r[n] = k[n];
      ["walk", "ease", "act", "fAt", "faceAt", "lookAt", "head"].forEach(function(q) {
        if (!(q in k))
          r[q] = null;
      });
      out.push(r);
      prev = r;
    });
    tr.__r = out;
    return out;
  }
  function standFor(view) {
    return view === "side" ? "stand-side" : view === "back" ? "stand-back" : view === "three" ? "stand-three" : "stand";
  }
  function walkSeg(ch, a, b, p, t, te) {
    const W = a.walk === true ? {} : a.walk || {}, view = W.back ? "back" : W.front ? "front" : "side";
    const gr = W.ground || function() {
      return 0;
    }, sAvg = Math.max(0.05, ((a.s || 1) + (b.s == null ? a.s || 1 : b.s)) / 2);
    const bx = b.x == null ? a.x || 0 : b.x, G = bx - (a.x || 0) + gr(b.p) - gr(a.p), x = (a.x || 0) + G * te - (gr(p) - gr(a.p));
    const D = W.dist != null ? W.dist : Math.abs(G) / sAvg;
    const d = D * te;
    let P0 = poseObj(a.pose || standFor(view)), P1 = poseObj(b.pose || standFor(view));
    if ((P0.view || "front") !== view)
      P0 = poseObj(standFor(view));
    if ((P1.view || "front") !== view)
      P1 = poseObj(standFor(view));
    const sl = W.slump != null ? W.slump : lerp(P0.slump || 0, P1.slump || 0, D ? d / D : 0);
    const cyc = W.back || W.front ? W.cycle || 92 : walkCycle(ch, sl), nh = Math.max(1, Math.round(2 * D / cyc)), cy2 = 2 * D / nh;
    const ph = (W.phase == null ? 0.25 : W.phase) + d / cy2;
    const WP = W.back ? backWalkAt(ch, ph, { slump: sl }) : W.front ? frontWalkAt(ch, ph, { slump: sl }) : walkAt(ch, ph, { slump: sl });
    if (W.pack)
      WP.pack = W.pack;
    const ramp = Math.min(0.32 * D, 0.5 * cy2) || 1;
    const wIn = W.enter ? 1 : EASES.soft(cl01(d / ramp)), wOut = W.exit ? 1 : EASES.soft(cl01((D - d) / ramp));
    const P = lerpPose(d < D / 2 ? P0 : P1, WP, wIn * wOut, false);
    P.view = view;
    P.slump = sl;
    P.walk = wIn * wOut > 0.5;
    if (W.hands)
      P.hands = W.hands;
    if (W.looks)
      P.look = curveAt(W.looks, p);
    if (W.faces) {
      let fc = null;
      W.faces.forEach(function(q) {
        if (p >= q[0])
          fc = q[1];
      });
      if (fc)
        P.face = fc;
    }
    if (W.head)
      P.head = (P.head || 0) + curveAt(W.head, p);
    P.__x = x;
    return P;
  }
  function curveAt(pts, p) {
    if (p <= pts[0][0])
      return pts[0][1];
    for (let i = 1;i < pts.length; i++)
      if (p < pts[i][0])
        return lerp(pts[i - 1][1], pts[i][1], EASES.inOut((p - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
    return pts[pts.length - 1][1];
  }
  function act(ch, tr, p) {
    const K = resolveTrack(tr), n = K.length;
    if (p <= K[0].p)
      return actKey(ch, K[0]);
    if (p >= K[n - 1].p)
      return actKey(ch, K[n - 1]);
    let i = 0;
    while (i < n - 2 && p >= K[i + 1].p)
      i++;
    const a = K[i], b = K[i + 1], t = cl01((p - a.p) / (b.p - a.p || 1)), te = (EASES[b.ease || "inOut"] || EASES.inOut)(t);
    const nv = function(k, d) {
      return b[k] == null ? a[k] == null ? d : a[k] : b[k];
    };
    let x = lerp(a.x || 0, nv("x", 0), te), y = lerp(a.y || 0, nv("y", 0), te), s = lerp(a.s || 1, nv("s", 1), te);
    const f = t < (b.fAt == null ? 0.5 : b.fAt) ? a.f || 1 : b.f || a.f || 1, o = lerp(a.o == null ? 1 : a.o, nv("o", 1), te);
    const P = a.walk ? walkSeg(ch, a, b, p, t, te) : lerpPose(a.pose || standFor("front"), b.pose || a.pose || standFor("front"), te, b.overlap !== false);
    if (a.walk)
      x = P.__x;
    const over = {};
    if (a.look != null || b.look != null) {
      const la = b.lookAt || 0;
      over.look = lerp(a.look == null ? lookOf(poseObj(a.pose || "stand")) : a.look, b.look == null ? a.look || 0 : b.look, EASES.inOut(cl01((t - la) / (1 - la || 1))));
    }
    if (a.face != null || b.face != null)
      over.face = t < (b.faceAt == null ? 0.4 : b.faceAt) ? a.face || P.face : b.face || P.face;
    if (a.sl != null || b.sl != null)
      over.slump = lerp(a.sl == null ? P.slump || 0 : a.sl, nv("sl", 0), te);
    if (a.pack != null || b.pack != null)
      over.pack = (t < 0.5 ? a.pack : b.pack) ?? undefined;
    if (a.hold !== undefined || b.hold !== undefined)
      over.hold = t < 0.5 ? a.hold : b.hold;
    if (a.head != null || b.head != null)
      over.head = (P.head || 0) + lerp(a.head || 0, b.head || 0, EASES.inOut(t));
    return { x, y, s, f, o, P: withP(P, over), act: t < 0.5 ? a.act : b.act, glance: t < 0.5 ? a.glance : b.glance, idle: t < 0.5 ? a.idle : b.idle };
  }
  function actKey(ch, k) {
    const P = poseObj(k.pose || standFor("front")), over = {};
    if (k.look != null)
      over.look = k.look;
    if (k.face != null)
      over.face = k.face;
    if (k.sl != null)
      over.slump = k.sl;
    if (k.pack != null)
      over.pack = k.pack;
    if (k.hold !== undefined)
      over.hold = k.hold;
    if (k.head != null)
      over.head = (P.head || 0) + k.head;
    return { x: k.x || 0, y: k.y || 0, s: k.s || 1, f: k.f || 1, o: k.o == null ? 1 : k.o, P: withP(P, over), act: k.act, glance: k.glance, idle: k.idle };
  }
  // packages/art/src/world/scenery.ts
  function campus(m, o) {
    o = o || {};
    const W = m ? 390 : 1440, H = m ? 844 : 900, hz = o.hz || (m ? 628 : 640), cx = o.cx || (m ? 196 : 905), k = (m ? 0.62 : 1) * (o.k || 1), gw = 400 * k, gh = 300 * k;
    const gold = !!o.gold;
    let far = rect(0, hz, W + 400, H - hz + 200, 0, gold ? "cream-300" : "cream-200");
    far += path("M" + (cx - 64 * k) + "," + hz + "L" + (cx + 64 * k) + "," + hz + "L" + (m ? 420 : 1500) + "," + H + "L" + (m ? 40 : 560) + "," + H + "Z", gold ? "cream-200" : "cream-50");
    far += pline([[cx, hz + 8], [m ? 230 : 1030, H]], "mustard-500", 3 * k, "stroke-dasharray:" + 18 * k + " " + 22 * k);
    far += pline([[0, hz], [W + 400, hz]], "forest-950", 1, "opacity:.25");
    let bk = "";
    bk += building(cx - 230 * k, hz, 150 * k, 150 * k, { face: "forest-200", side: "forest-400", win: gold ? "mustard-300" : "cream-50", depth: 18 * k, sunX: cx });
    bk += building(cx - 70 * k, hz, 250 * k, 236 * k, { face: "cream-50", side: "cream-300", win: gold ? "mustard-300" : "forest-200", depth: 24 * k, band: 26 * k, bandCol: "terracotta-500", sunX: cx });
    bk += building(cx + 200 * k, hz, 170 * k, 170 * k, { face: "forest-100", side: "forest-200", win: gold ? "mustard-300" : "cream-50", depth: 18 * k, sunX: cx });
    bk += tree(cx - 270 * k, hz, 0.9 * k, { leaf: "forest-400", leaf2: "forest-200", px: 5 }) + tree(cx + 150 * k, hz + 2, 0.75 * k, { leaf: "forest-400", leaf2: "forest-200" }) + tree(cx + 380 * k, hz, 1.05 * k, { leaf: "forest-600", leaf2: "forest-400", px: 9 });
    bk += bush(cx - 160 * k, hz + 4, 0.8 * k, "forest-400") + bush(cx + 120 * k, hz + 4, 0.7 * k, "forest-400");
    let people = "";
    if (!o.empty) {
      [[cx - 40, 0.4, 1, 1], [cx + 30, 0.38, -1, "stand-back"], [cx + 70, 0.37, 3, -1], [cx - 110, 0.36, -1, "stand-back"], [cx + 150, 0.39, 2, -1]].forEach(function(s, i) {
        const pose = typeof s[3] === "string" ? s[3] : walkPose("fresher", s[2]);
        people += '<g data-stranger="' + i + '">' + figure(i % 2 ? "stranger2" : "stranger", { x: m ? cx + (s[0] - cx) * k : s[0], y: hz + 10 + i % 2 * 6, s: s[1] * k, pose: typeof s[3] === "string" ? s[3] : POSES["walk-" + "abcd".charAt(s[2])], facing: typeof s[3] === "string" ? 1 : s[3], mono: "stranger" }) + "</g>";
      });
      if (o.senior !== false)
        people += figure("senior", { x: cx + 105 * k, y: hz + 14, s: 0.4 * k, pose: "s-pocket-front" });
    }
    const g = gateParts(cx, hz + 8, gw, gh, { pillar: 44 * k, beam: 40 * k, labelSize: 15 * k });
    const id = uid("gc");
    const clipL = '<clipPath id="' + id + 'l"><rect x="-200" y="0" width="' + (cx + 200) + '" height="1200"/></clipPath>';
    const clipR = '<clipPath id="' + id + 'r"><rect x="' + cx + '" y="0" width="2000" height="1200"/></clipPath>';
    return {
      far,
      back: bk,
      people,
      gateL: "<defs>" + clipL + "</defs>" + g.left + '<g clip-path="url(#' + id + 'l)">' + g.sign + "</g>",
      gateR: "<defs>" + clipR + "</defs>" + g.right + '<g clip-path="url(#' + id + 'r)">' + g.sign + "</g>",
      gate: g.left + g.right + g.sign,
      cx,
      hz
    };
  }
  function foliage(x, base, s, o) {
    o = o || {};
    const a = o.c || "forest-600", b = o.c2 || "forest-400";
    let out = ell(-40, -30, 70, 46, a) + ell(30, -46, 64, 54, b) + ell(90, -24, 60, 38, a) + ell(-10, -70, 46, 40, b) + ell(60, -90, 38, 34, a);
    out += pixelEdge(20, -70, 80, { cols: [a, b], n: 10, from: -120, to: 20, sizes: [8, 12, 16], spread: 26, seed: o.seed || 41 });
    return grp("translate(" + nf(x) + "," + nf(base) + ") scale(" + nf(s || 1) + ")", out, ' class="rb-foliage"');
  }
  function stepsBand(x, y, w, h) {
    return rect(x, y, w, h, 0, "cream-200") + rect(x, y, w, 10, 0, "cream-50") + rect(x, y + 10, w, 6, 0, "shade") + rect(x, y + h * 0.42, w, h, 0, "cream-100") + rect(x, y + h * 0.42, w, 6, 0, "cream-50") + rect(x, y + h * 0.42 + 6, w, 5, 0, "shade");
  }
  function pxCloud(cx, cy, r, cols, seed, n) {
    return pixels(cx - r, cy - r, 2 * r, 2 * r, { cols, n: n || 26, sizes: [8, 12, 16, 24], seed: seed || 5 });
  }
  function lampLit(x, base, h) {
    const m = CFG.mono;
    return '<g class="rb-lamp" data-lx="' + nf(x) + '">' + (m ? "" : ell(x + 3, base + 1, 16, 3, "shade", "opacity:.7")) + '<g data-glow="1" style="opacity:0">' + haloSVG(x, base - h - 2, 70, "mustard-300", 0.9) + ell(x, base + 2, 64, 9, "mustard-300", "opacity:.35") + ell(x, base + 2, 30, 4.5, "mustard-300", "opacity:.45") + "</g>" + rect(x - 2.5, base - h, 5, h, 2, "forest-900") + (m ? "" : rect(x + 0.2, base - h, 2.3, h, 1.2, "shade")) + rect(x - 5, base - 8, 10, 8, 2, "forest-900") + rect(x - 11, base - h - 7, 22, 9, 4, "forest-900") + (m ? "" : rect(x - 11, base - h - 7, 22, 2.6, 1.3, "cream-50", "opacity:.18")) + rect(x - 8, base - h + 1, 16, 3.5, 1.5, "mustard-300") + "</g>";
  }
  function nightSky(m) {
    const W = m ? 390 : 1440, H = m ? 844 : 900, hz = m ? 560 : 600, mx = m ? 280 : 1040, my = 300;
    return rect(0, 0, W, H, 0, "forest-800") + rect(0, hz, W, H - hz, 0, "forest-900") + '<g data-l="moon">' + haloSVG(mx, my, m ? 200 : 360, "mustard-500", 0.55) + ringsSVG(mx, my, m ? [110, 160] : [200, 270, 350], "mustard-300", 1) + "</g>" + pixels(0, 0, W, m ? 200 : 260, { cols: ["forest-600", "forest-700"], n: m ? 8 : 16, sizes: [8, 12], seed: 77 });
  }
  // packages/ui/src/data.ts
  var ASSETS = {
    badge: "/_blob/766b6492b77c0f8338148ae787554405",
    badgeSm: "/_blob/8b53e302cde81ab14a4b33e7c51b39ff",
    badgeFull: "/_blob/23d250fc0053388f630be0960d458f92",
    badgeOriginal: "/_blob/650e19830f75635b69f3139c1d6998e2"
  };
  var EVENTS = [
    { slug: "freshers-party", title: "Freshers Party", lines: ["Freshers", "Party"], status: "open", date: "Sat, 18 Oct", time: "6:00 PM onwards", venue: "Main Auditorium", deadline: "Thu, 16 Oct · 11:59 PM", cta: "Register", art: "party", form: "https://forms.gle/your-form-id", blurb: "The first night the whole batch is in one room. Music, games, and a lot of seniors who were exactly where you are a year ago." },
    { slug: "garba-night", title: "Garba Night", lines: ["Garba", "Night"], status: "next", date: "Fri, 24 Oct", time: "7:00 PM", venue: "Central Lawn", deadline: "Opens soon", cta: "Discover", art: "garba", blurb: "Dandiya, colour and one very big circle. No experience needed: someone will teach you the steps." },
    { slug: "next", title: "Next Experience", lines: ["Next", "Experience"], status: "soon", date: "????", time: "????", venue: "????", cta: "Notify me", art: "mystery", blurb: "Something is being planned. You will hear it here first." }
  ];
  var ARCHIVE = [
    { slug: "jamming-session", title: "Jamming Session", lines: ["Jamming", "Session"], status: "memories", date: "Sep", art: "jam" },
    { slug: "esports", title: "Esports Night", lines: ["Esports", "Night"], status: "ended", date: "Sep", art: "esports" }
  ];
  var MEDIA = [
    { title: "Freshers Party", meta: "34 photos", kind: "party", ratio: "4/5", r: -2 },
    { title: "Week one", meta: "The gang", kind: "selfie", ratio: "1/1", r: 3 },
    { title: "Jamming Session", meta: "Video · 2:14", kind: "jam", ratio: "16/10", r: -1.5, video: true },
    { title: "Garba Night", meta: "Coming soon", kind: "garba", ratio: "3/4", r: 2, soon: true },
    { title: "Esports Night", meta: "Highlights", kind: "esports", ratio: "16/10", r: -3 },
    { title: "Cultural Night", meta: "21 photos", kind: "culture", ratio: "4/5", r: 1.5 }
  ];

  // packages/ui/src/components.ts
  var BRAND_LINE = ["Connect", "Explore", "Belong"];
  function Logo(o) {
    o = o || {};
    const s = o.size || 48;
    return '<img class="rb-logo" src="' + (s > 120 ? ASSETS.badge : ASSETS.badgeSm) + '" width="' + s + '" height="' + s + '" alt="Rubaru, IIIT Kalyani">';
  }
  function BrandLine(o) {
    o = o || {};
    return '<p class="rb-brandline' + (o.size === "lg" ? " rb-brandline--lg" : "") + (o.className ? " " + o.className : "") + '">' + BRAND_LINE.map(function(w) {
      return "<span>" + w + "</span>";
    }).join('<i aria-hidden="true"></i>') + "</p>";
  }
  function Button(o) {
    o = o || {};
    const v = o.variant || "primary", ic = o.icon === undefined ? v === "outline" || v === "link" ? "arrow-ne" : "arrow" : o.icon;
    const tag = o.href ? "a" : "button";
    return "<" + tag + ' class="rb-btn rb-btn--' + v + (o.size === "sm" ? " rb-btn--sm" : "") + (o.block ? " rb-btn--block" : "") + (o.className ? " " + o.className : "") + '"' + (o.href ? ' href="' + esc(o.href) + '"' : ' type="button"') + (o.attrs || "") + ">" + "<span>" + esc(o.label || "Join Rubaru") + "</span>" + (ic ? '<span class="rb-btn-ic">' + icon(ic, o.size === "sm" ? 15 : 18) + "</span>" : "") + "</" + tag + ">";
  }
  function IconButton(o) {
    o = o || {};
    return '<button type="button" class="rb-iconbtn' + (o.tone === "solid" ? " rb-iconbtn--solid" : "") + (o.className ? " " + o.className : "") + '" aria-label="' + esc(o.label || "") + '"' + (o.attrs || "") + ">" + icon(o.icon || "arrow", 20) + "</button>";
  }
  var STATUS = {
    soon: "Coming soon",
    next: "Up next",
    open: "Registration open",
    closing: "Registration closing",
    live: "Happening today",
    ended: "Ended",
    memories: "View memories"
  };
  function StatusPill(o) {
    o = typeof o === "string" ? { status: o } : o || {};
    const s = o.status || "soon";
    return '<span class="rb-pill rb-pill--' + s + '">' + (s === "open" || s === "live" || s === "closing" ? '<i class="rb-pill-dot"></i>' : "") + "<span>" + esc(o.label || STATUS[s]) + "</span>" + (s === "memories" ? icon("arrow-ne", 13) : "") + "</span>";
  }
  function GlassCard(o) {
    o = o || {};
    return '<div class="rb-gcard rb-glass' + (o.strong ? " rb-glass--strong" : "") + (o.className ? " " + o.className : "") + '"' + (o.theme ? ' data-theme="' + o.theme + '"' : "") + (o.attrs || "") + ">" + '<div class="rb-gcard-top meta"><span>' + esc(o.index || "01") + '</span><span class="rb-rule"></span><span>' + esc(o.label || "Connect") + "</span></div>" + '<p class="rb-gcard-title heading-md">' + (o.lines || ["Meet people.", "Ask questions.", "Find your circle."]).map(esc).join("<br>") + "</p>" + (o.foot ? '<div class="rb-gcard-foot">' + o.foot + "</div>" : "") + "</div>";
  }
  function Chip(o) {
    o = o || {};
    return '<span class="rb-chip rb-glass' + (o.className ? " " + o.className : "") + '"' + (o.attrs || "") + ">" + (o.icon ? icon(o.icon, 14) : "") + '<span class="meta">' + esc(o.label || "") + "</span>" + (o.value ? '<span class="body-sm">' + esc(o.value) + "</span>" : "") + "</span>";
  }
  function SectionHeader(o) {
    o = o || {};
    return '<div class="rb-sechead meta' + (o.className ? " " + o.className : "") + '"><span class="rb-sechead-n">(' + esc(o.index || "01") + ")</span><span>" + esc(o.label || "Arrival") + '</span><span class="rb-rule"></span><span>' + esc(o.index || "01") + " / " + esc(o.total || "09") + "</span></div>";
  }
  function Navbar(o) {
    o = o || {};
    const links = o.links || ["About", "Events", "Media", "Community"];
    return '<nav class="rb-nav rb-glass' + (o.compact ? " is-compact" : "") + (o.mobile ? " rb-nav--m" : "") + (o.className ? " " + o.className : "") + '" data-theme="light"' + (o.attrs || "") + ">" + '<a class="rb-nav-brand" href="#top"><img class="rb-logo" src="' + ASSETS.badgeSm + '" alt="Rubaru, IIIT Kalyani"><span class="rb-nav-word"><b>Rubaru</b><small>IIIT Kalyani</small></span></a>' + (o.mobile ? "" : '<div class="rb-nav-links">' + links.map(function(l) {
      return '<a href="#' + l.toLowerCase() + '"' + (o.active === l ? ' aria-current="page"' : "") + ">" + esc(l) + "</a>";
    }).join("") + "</div>") + '<div class="rb-nav-end">' + Button({ label: o.mobile ? "Join" : "Join Rubaru", size: "sm", href: "#join" }) + (o.mobile ? '<button type="button" class="rb-nav-menu" aria-label="Menu">' + icon(o.open ? "close" : "menu", 20) + "</button>" : "") + "</div></nav>";
  }
  function Footer(o) {
    o = o || {};
    const m = o.size === "m";
    return '<footer class="rb-footer' + (m ? " rb-footer--m" : "") + '" data-theme="dark">' + '<div class="rb-footer-big">' + BrandLine({ size: "lg" }) + "</div>" + '<div class="rb-footer-grid">' + '<div class="rb-footer-brand">' + Logo({ size: m ? 88 : 112 }) + '<p class="body-sm">Rubaru is the freshers community of IIIT Kalyani: seniors, events and a lot of first conversations.</p></div>' + '<div><p class="meta">Rubaru</p><a href="#about">About</a><a href="#events">Events</a><a href="#media">Media</a><a href="#community">Community</a></div>' + '<div><p class="meta">Events</p><a href="/events/freshers-party">Freshers Party</a><a href="/events/garba-night">Garba Night</a><a href="/events/archive">Archive</a></div>' + '<div><p class="meta">Say hello</p><a href="#">' + icon("instagram", 16) + ' Instagram</a><a href="#">' + icon("whatsapp", 16) + ' WhatsApp community</a><a href="#">' + icon("mail", 16) + " Email</a></div>" + '</div><div class="rb-footer-base meta"><span>Rubaru · IIIT Kalyani</span><span>Made by students, for the ones who just arrived</span><span>2026</span></div></footer>';
  }

  // packages/ui/src/cards.ts
  function EventCard(o) {
    o = o || {};
    const e = o.event || EVENTS[0], m = o.size === "m";
    const ctaVariant = e.status === "open" || e.status === "live" || e.status === "closing" ? "accent" : e.status === "soon" ? "outline" : "glass";
    const meta = e.status === "memories" || e.status === "ended" ? "" : '<dl class="rb-ecard-meta">' + [["Date", e.date], ["Time", e.time], ["Venue", e.venue]].map(function(r) {
      return '<div><dt class="meta">' + r[0] + '</dt><dd class="body-sm">' + esc(r[1]) + "</dd></div>";
    }).join("") + "</dl>";
    return '<article class="rb-ecard' + (m ? " rb-ecard--m" : "") + (o.className ? " " + o.className : "") + '" data-status="' + e.status + '"' + (o.attrs || "") + ">" + '<div class="rb-ecard-art">' + eventArt(e.art, 520, 640, { live: o.live }) + "</div>" + '<svg class="rb-ecard-px" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">' + pixels(0, 0, 64, 64, { cols: ["mustard-300", "cream-50", "mustard-500"], n: 9, sizes: [8, 12, 16], seed: 17 }) + "</svg>" + '<div class="rb-ecard-top">' + StatusPill(e.status) + '<span class="rb-ecard-n meta">' + esc(o.index || "01") + "</span></div>" + '<div class="rb-ecard-body rb-glass rb-glass--strong" data-theme="light">' + '<h3 class="rb-ecard-title ' + (m ? "display-md-m" : "display-sm") + '">' + e.lines.map(esc).join("<br>") + "</h3>" + meta + '<div class="rb-ecard-cta">' + (e.status === "ended" ? '<p class="body-sm rb-body" style="margin:0">Thanks for coming. Photos are on the way.</p>' : Button({ label: e.cta || "Discover", variant: e.status === "open" || e.status === "closing" ? "accent" : e.status === "soon" ? "outline" : "primary", size: "sm", href: "/events/" + e.slug })) + (e.status === "open" || e.status === "closing" ? '<span class="meta rb-ecard-deadline">Closes ' + esc(e.deadline) + "</span>" : "") + "</div></div></article>";
  }
  function EventCarousel(o) {
    o = o || {};
    const evs = o.events || EVENTS, m = o.size === "m";
    return '<div class="rb-carousel' + (m ? " rb-carousel--m" : "") + '" data-rb-carousel>' + '<div class="rb-carousel-track" tabindex="0" aria-label="Events">' + evs.map(function(e, i) {
      return EventCard({ event: e, size: o.size, live: o.live, index: "0" + (i + 1) + " / 0" + evs.length });
    }).join("") + '<div class="rb-carousel-end" aria-hidden="true"></div></div>' + '<div class="rb-carousel-ui"><div class="rb-carousel-progress"><span class="meta" data-rb-count>01 / 0' + evs.length + '</span><div class="rb-carousel-bar"><i data-rb-bar style="width:' + 100 / evs.length + '%"></i></div><span class="meta rb-carousel-hint">Drag</span></div>' + '<div class="rb-carousel-arrows">' + IconButton({ icon: "arrow-left", label: "Previous event", attrs: " data-rb-prev" }) + IconButton({ icon: "arrow", label: "Next event", tone: "solid", attrs: " data-rb-next" }) + "</div></div></div>";
  }
  function MediaCard(o) {
    o = o || {};
    const it = o.item || MEDIA[0];
    const rr = String(it.ratio).split("/"), ah = Math.round(520 * +rr[1] / +rr[0]);
    const art = it.kind === "selfie" ? selfieArt(400, 400) : eventArt(it.kind, 520, ah, { gy: 0.84 });
    return '<figure class="rb-media' + (it.soon ? " is-soon" : "") + (o.className ? " " + o.className : "") + '" style="--rot:' + (o.rot == null ? it.r : o.rot) + "deg;--ratio:" + it.ratio + (o.style ? ";" + o.style : "") + '"' + (o.attrs || "") + ">" + '<div class="rb-media-img">' + art + (it.video ? '<span class="rb-media-play">' + icon("play", 22) + "</span>" : "") + (it.soon ? '<span class="rb-media-soon meta">Coming soon</span>' : "") + "</div>" + '<figcaption><span class="rb-media-title">' + esc(it.title) + '</span><span class="meta">' + esc(it.meta) + "</span></figcaption></figure>";
  }
  // packages/stage/src/render/matrix.ts
  function mat() {
    return [1, 0, 0, 1, 0, 0];
  }
  function mul(out, A, B) {
    const a = A[0] * B[0] + A[2] * B[1], b = A[1] * B[0] + A[3] * B[1];
    const c = A[0] * B[2] + A[2] * B[3], d = A[1] * B[2] + A[3] * B[3];
    const e = A[0] * B[4] + A[2] * B[5] + A[4], f = A[1] * B[4] + A[3] * B[5] + A[5];
    out[0] = a;
    out[1] = b;
    out[2] = c;
    out[3] = d;
    out[4] = e;
    out[5] = f;
    return out;
  }
  function translate(out, x, y) {
    out[4] += out[0] * x + out[2] * y;
    out[5] += out[1] * x + out[3] * y;
    return out;
  }
  function scale(out, sx, sy = sx) {
    out[0] *= sx;
    out[1] *= sx;
    out[2] *= sy;
    out[3] *= sy;
    return out;
  }
  function rotate(out, deg) {
    const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
    const a = out[0] * cs + out[2] * sn, b = out[1] * cs + out[3] * sn;
    const c = -out[0] * sn + out[2] * cs, d = -out[1] * sn + out[3] * cs;
    out[0] = a;
    out[1] = b;
    out[2] = c;
    out[3] = d;
    return out;
  }
  var NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
  var FN = /(matrix|translate3d|translateX|translateY|translate|scale3d|scaleX|scaleY|scale|rotateZ|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  function parseTransform(s, out = mat()) {
    if (!s || s === "none")
      return null;
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    out[4] = 0;
    out[5] = 0;
    let any = false;
    FN.lastIndex = 0;
    for (let m = FN.exec(s);m; m = FN.exec(s)) {
      const v = (m[2].match(NUM) || []).map(Number);
      any = true;
      switch (m[1]) {
        case "translate":
        case "translate3d":
          translate(out, v[0] || 0, v[1] || 0);
          break;
        case "scale":
        case "scale3d":
          scale(out, v[0] ?? 1, v.length > 1 ? v[1] : v[0] ?? 1);
          break;
        case "translateX":
          translate(out, v[0] || 0, 0);
          break;
        case "translateY":
          translate(out, 0, v[0] || 0);
          break;
        case "scaleX":
          scale(out, v[0] ?? 1, 1);
          break;
        case "scaleY":
          scale(out, 1, v[0] ?? 1);
          break;
        case "rotateZ":
        case "rotate":
          if (v.length >= 3) {
            translate(out, v[1], v[2]);
            rotate(out, v[0]);
            translate(out, -v[1], -v[2]);
          } else
            rotate(out, v[0] || 0);
          break;
        case "matrix":
          mul(out, out, [v[0], v[1], v[2], v[3], v[4], v[5]]);
          break;
        case "skewX":
          mul(out, out, [1, 0, Math.tan(v[0] * Math.PI / 180), 1, 0, 0]);
          break;
        case "skewY":
          mul(out, out, [1, Math.tan(v[0] * Math.PI / 180), 0, 1, 0, 0]);
          break;
      }
    }
    return any ? out : null;
  }

  // packages/stage/src/render/node.ts
  function live() {
    return { m: null, op: 1, hidden: false, kids: null, post: null };
  }
  var NUM2 = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
  var nums = (s) => s ? (s.match(NUM2) || []).map(Number) : [];
  var num = (e, a, d = 0) => {
    const v = e.getAttribute(a);
    if (v == null || v === "")
      return d;
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : d;
  };
  function styleOf(e) {
    const out = {};
    for (const a of ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "display", "clip-path", "visibility"]) {
      const v = e.getAttribute(a);
      if (v != null)
        out[a] = v.trim();
    }
    const st = e.getAttribute("style");
    if (st) {
      for (const decl of st.split(";")) {
        const i = decl.indexOf(":");
        if (i > 0)
          out[decl.slice(0, i).trim().toLowerCase()] = decl.slice(i + 1).trim();
      }
    }
    return out;
  }
  function dataOf(e) {
    let d = null;
    for (const a of Array.from(e.attributes))
      if (a.name.startsWith("data-"))
        (d ||= {})[a.name.slice(5)] = a.value;
    return d;
  }
  function shapePath(e) {
    const p = new Path2D;
    switch (e.localName) {
      case "path": {
        const d = e.getAttribute("d");
        if (!d)
          return null;
        const q = new Path2D(d);
        const ns = nums(d);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0;i + 1 < ns.length; i += 2) {
          x0 = Math.min(x0, ns[i]);
          x1 = Math.max(x1, ns[i]);
          y0 = Math.min(y0, ns[i + 1]);
          y1 = Math.max(y1, ns[i + 1]);
        }
        return { p: q, box: [x0, y0, x1 - x0 || 1, y1 - y0 || 1] };
      }
      case "circle": {
        const cx = num(e, "cx"), cy = num(e, "cy"), r = num(e, "r");
        if (r <= 0)
          return null;
        p.arc(cx, cy, r, 0, Math.PI * 2);
        return { p, box: [cx - r, cy - r, 2 * r, 2 * r] };
      }
      case "ellipse": {
        const cx = num(e, "cx"), cy = num(e, "cy"), rx = num(e, "rx"), ry = num(e, "ry");
        if (rx <= 0 || ry <= 0)
          return null;
        p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        return { p, box: [cx - rx, cy - ry, 2 * rx, 2 * ry] };
      }
      case "rect": {
        const x = num(e, "x"), y = num(e, "y"), w = num(e, "width"), h = num(e, "height");
        if (w <= 0 || h <= 0)
          return null;
        let rx = e.hasAttribute("rx") ? num(e, "rx") : num(e, "ry"), ry = e.hasAttribute("ry") ? num(e, "ry") : rx;
        rx = Math.min(rx, w / 2);
        ry = Math.min(ry, h / 2);
        if (rx > 0 || ry > 0) {
          p.moveTo(x + rx, y);
          p.lineTo(x + w - rx, y);
          p.ellipse(x + w - rx, y + ry, rx, ry, 0, -Math.PI / 2, 0);
          p.lineTo(x + w, y + h - ry);
          p.ellipse(x + w - rx, y + h - ry, rx, ry, 0, 0, Math.PI / 2);
          p.lineTo(x + rx, y + h);
          p.ellipse(x + rx, y + h - ry, rx, ry, 0, Math.PI / 2, Math.PI);
          p.lineTo(x, y + ry);
          p.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, Math.PI * 1.5);
          p.closePath();
        } else
          p.rect(x, y, w, h);
        return { p, box: [x, y, w, h] };
      }
      case "line": {
        const x1 = num(e, "x1"), y1 = num(e, "y1"), x2 = num(e, "x2"), y2 = num(e, "y2");
        p.moveTo(x1, y1);
        p.lineTo(x2, y2);
        return { p, box: [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) || 1, Math.abs(y2 - y1) || 1] };
      }
      case "polyline":
      case "polygon": {
        const v = nums(e.getAttribute("points"));
        if (v.length < 4)
          return null;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0;i + 1 < v.length; i += 2) {
          if (i)
            p.lineTo(v[i], v[i + 1]);
          else
            p.moveTo(v[i], v[i + 1]);
          x0 = Math.min(x0, v[i]);
          x1 = Math.max(x1, v[i]);
          y0 = Math.min(y0, v[i + 1]);
          y1 = Math.max(y1, v[i + 1]);
        }
        if (e.localName === "polygon")
          p.closePath();
        return { p, box: [x0, y0, x1 - x0 || 1, y1 - y0 || 1] };
      }
    }
    return null;
  }
  function refId(v) {
    if (!v)
      return null;
    const m = /url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/.exec(v);
    return m ? m[1] : null;
  }
  function gradient(id, c) {
    if (c.grads.has(id))
      return c.grads.get(id) ?? null;
    const e = c.defs.get(id);
    let g = null;
    if (e && (e.localName === "linearGradient" || e.localName === "radialGradient")) {
      const pct = (a, d) => {
        const v = e.getAttribute(a);
        if (v == null)
          return d;
        return v.trim().endsWith("%") ? parseFloat(v) / 100 : parseFloat(v);
      };
      const radial = e.localName === "radialGradient";
      const cx = pct("cx", 0.5), cy = pct("cy", 0.5);
      g = {
        kind: radial ? "radial" : "linear",
        user: e.getAttribute("gradientUnits") === "userSpaceOnUse",
        x1: pct("x1", 0),
        y1: pct("y1", 0),
        x2: pct("x2", 1),
        y2: pct("y2", 0),
        cx,
        cy,
        r: pct("r", 0.5),
        fx: pct("fx", cx),
        fy: pct("fy", cy),
        stops: Array.from(e.querySelectorAll("stop")).map((s) => {
          const st = styleOf(s);
          const off = s.getAttribute("offset") || "0";
          return {
            offset: Math.min(1, Math.max(0, off.endsWith("%") ? parseFloat(off) / 100 : parseFloat(off))),
            color: st["stop-color"] || s.getAttribute("stop-color") || "#000",
            opacity: parseFloat(st["stop-opacity"] ?? s.getAttribute("stop-opacity") ?? "1")
          };
        }),
        m: parseTransform(e.getAttribute("gradientTransform"))
      };
    }
    c.grads.set(id, g);
    return g;
  }
  function clipPath(id, c) {
    if (c.clips.has(id))
      return c.clips.get(id) ?? null;
    const e = c.defs.get(id);
    let out = null;
    if (e && e.localName === "clipPath") {
      out = new Path2D;
      const add = (el, m) => {
        for (const k of Array.from(el.children)) {
          const km = parseTransform(k.getAttribute("transform"));
          const mm = m && km ? mul(mat(), m, km) : km || m;
          if (k.localName === "g") {
            add(k, mm);
            continue;
          }
          const sp = shapePath(k);
          if (sp)
            out.addPath(sp.p, mm ? new DOMMatrix(mm) : undefined);
        }
      };
      add(e, null);
    }
    c.clips.set(id, out);
    return out;
  }
  function paint(v, c, dflt) {
    if (v == null)
      return dflt;
    if (v === "none" || v === "transparent")
      return null;
    const id = refId(v);
    if (id) {
      const g = gradient(id, c);
      return g ? { grad: g } : null;
    }
    return { color: v };
  }
  function compileEl(e, c, inherited) {
    const name = e.localName;
    if (c.hooks?.replace) {
      const r = c.hooks.replace(e);
      if (r !== undefined) {
        if (r && c.hooks.map)
          c.hooks.map.set(e, r);
        return r;
      }
    }
    const n = compileEl0(e, c, inherited);
    if (n && c.hooks?.map)
      c.hooks.map.set(e, n);
    return n;
  }
  function inheritedStyle(e, stop) {
    const chain = [];
    for (let p = e.parentElement;p && p !== stop; p = p.parentElement)
      chain.unshift(p);
    const st = {};
    for (const a of chain) {
      const own = styleOf(a);
      for (const k of INHERIT)
        if (own[k] != null)
          st[k] = own[k];
    }
    return st;
  }
  var INHERIT = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "fill-opacity", "stroke-opacity", "visibility"];
  function compileEl0(e, c, inherited) {
    const name = e.localName;
    if (name === "defs" || name === "clipPath" || name === "linearGradient" || name === "radialGradient" || name === "title" || name === "desc" || name === "style")
      return null;
    const own = styleOf(e);
    const st = { ...inherited };
    for (const k of INHERIT)
      if (own[k] != null)
        st[k] = own[k];
    const hidden = own.display === "none" || st.visibility === "hidden";
    const op = own.opacity != null ? parseFloat(own.opacity) : 1;
    const m = parseTransform(e.getAttribute("transform"));
    const data = dataOf(e);
    if (name === "g" || name === "svg" || name === "a") {
      const kids = [];
      for (const k of Array.from(e.children)) {
        const n = compileEl(k, c, st);
        if (n)
          kids.push(n);
      }
      const cid = refId(own["clip-path"]);
      return { t: 0, kids, m, op: Number.isFinite(op) ? op : 1, hidden, clip: cid ? clipPath(cid, c) : null, clipM: null, data, live: null };
    }
    const sp = shapePath(e);
    if (!sp) {
      if (!["path", "circle", "ellipse", "rect", "line", "polyline", "polygon"].includes(name) && !c.warn.has(name))
        c.warn.add(name);
      return null;
    }
    const dash = st["stroke-dasharray"] && st["stroke-dasharray"] !== "none" ? nums(st["stroke-dasharray"]) : null;
    return {
      t: 1,
      path: sp.p,
      box: sp.box,
      fill: paint(st.fill, c, { color: "#000" }),
      stroke: paint(st.stroke, c, null),
      sw: st["stroke-width"] != null ? parseFloat(st["stroke-width"]) : 1,
      cap: st["stroke-linecap"] || "butt",
      join: st["stroke-linejoin"] || "miter",
      dash: dash && dash.length ? dash : null,
      op: Number.isFinite(op) ? op : 1,
      fop: st["fill-opacity"] != null ? parseFloat(st["fill-opacity"]) : 1,
      sop: st["stroke-opacity"] != null ? parseFloat(st["stroke-opacity"]) : 1,
      m,
      hidden,
      data
    };
  }
  function compileElements(els, defsRoot, hooks, inherited = {}) {
    const defs = new Map;
    const scan = (root) => root.querySelectorAll("[id]").forEach((d) => {
      defs.set(d.id, d);
    });
    els.forEach(scan);
    if (defsRoot)
      scan(defsRoot);
    const c = { defs, grads: new Map, clips: new Map, warn: new Set, hooks: hooks || null };
    const kids = [];
    for (const e of els) {
      const n = compileEl(e, c, inherited);
      if (n)
        kids.push(n);
    }
    if (c.warn.size && globalThis.__RUBARU_DEV__)
      console.warn("[stage] unsupported SVG elements skipped:", [...c.warn].join(", "));
    return { t: 0, kids, m: null, op: 1, hidden: false, clip: null, clipM: null, data: null, live: null };
  }
  function liteEl(name, attrs, parent) {
    const e = {
      localName: name,
      attributes: attrs,
      children: [],
      parentElement: parent,
      getAttribute(n) {
        for (const a of attrs)
          if (a.name === n)
            return a.value;
        return null;
      },
      hasAttribute(n) {
        return attrs.some((a) => a.name === n);
      },
      querySelectorAll() {
        return [];
      }
    };
    return e;
  }
  var TAG = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+\s*=\s*"[^"]*")*)\s*(\/?)>/g;
  var ATTR = /([\w:-]+)\s*=\s*"([^"]*)"/g;
  function liteParse(markup) {
    if (/<(?:defs|clipPath|linearGradient|radialGradient|mask|pattern|use|text|!--)|url\(|&/.test(markup))
      return null;
    const root = liteEl("svg", [], null);
    let cur = root, last = 0;
    TAG.lastIndex = 0;
    for (let m = TAG.exec(markup);m; m = TAG.exec(markup)) {
      if (markup.slice(last, m.index).trim())
        return null;
      last = TAG.lastIndex;
      if (m[1]) {
        if (cur.localName !== m[2] || !cur.parentElement)
          return null;
        cur = cur.parentElement;
        continue;
      }
      const attrs = [];
      ATTR.lastIndex = 0;
      for (let a = ATTR.exec(m[3]);a; a = ATTR.exec(m[3]))
        attrs.push({ name: a[1], value: a[2] });
      const el = liteEl(m[2], attrs, cur);
      cur.children.push(el);
      if (!m[4])
        cur = el;
    }
    if (cur !== root || markup.slice(last).trim())
      return null;
    return root.children;
  }
  var tpl = null;
  var LRU_MAX = 600;
  var lru = new Map;
  function compileMarkup(markup, fresh = false) {
    const hit = fresh ? undefined : lru.get(markup);
    if (hit) {
      lru.delete(markup);
      lru.set(markup, hit);
      return hit;
    }
    let node;
    const lite = liteParse(markup);
    if (lite)
      node = compileElements(lite);
    else {
      tpl ||= document.createElement("template");
      tpl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg">' + markup + "</svg>";
      const svg = tpl.content.firstElementChild;
      node = compileElements(Array.from(svg.children), svg);
      tpl.innerHTML = "";
    }
    if (fresh)
      return node;
    lru.set(markup, node);
    if (lru.size > LRU_MAX)
      lru.delete(lru.keys().next().value);
    return node;
  }
  function findAll(root, attr, out = new Map) {
    if (root.t === 0) {
      const v = root.data?.[attr];
      if (v != null && !out.has(v))
        out.set(v, root);
      for (const k of root.kids)
        findAll(k, attr, out);
    }
    return out;
  }

  // packages/stage/src/render/canvas-puppet.ts
  var NEAREST = { front: ["three", "side"], three: ["front", "side"], side: ["three", "back", "front"], back: ["side", "three"] };
  function nearestHead(heads, hv) {
    const pref = NEAREST[hv] || [];
    for (const p of pref)
      if (heads[p])
        return p;
    return Object.keys(heads)[0];
  }
  function L(n) {
    if (!n)
      return null;
    return n.live ||= live();
  }
  var xfCache = new Map;
  function xf(s) {
    let m = xfCache.get(s);
    if (m === undefined) {
      m = parseTransform(s, mat());
      if (xfCache.size > 4000)
        xfCache.clear();
      xfCache.set(s, m);
    }
    return m;
  }
  function kidsOf(markup) {
    return markup ? compileMarkup(markup).kids : [];
  }
  function groupsUnder(n, attr) {
    const out = {};
    if (n)
      findAll(n, attr).forEach((g, k) => {
        if (g !== n)
          out[k] = g;
      });
    return out;
  }
  function append(arr, node) {
    const i = arr.indexOf(node);
    if (i >= 0)
      arr.splice(i, 1);
    arr.push(node);
  }

  class CanvasPuppet {
    root;
    id;
    ch;
    c;
    mono;
    seed;
    base = null;
    baseO;
    glanceTo = null;
    idle = null;
    actName = null;
    S = null;
    _o;
    _t;
    dirty = true;
    rigs = {};
    view = null;
    head;
    heads = {};
    hst = {};
    X = newJointMats();
    shadows = [shadowNode(), shadowNode(), shadowNode()];
    constructor(el) {
      this.root = compileElements([el]).kids[0];
      this.id = el.getAttribute("data-pup") || "";
      this.ch = el.getAttribute("data-ch") || "stranger";
      this.c = CAST[this.ch] || CAST.stranger;
      this.mono = el.getAttribute("data-mono") === "1";
      this.seed = hashStr(this.id || this.ch);
      const shared = [...findAll(this.root, "hshare").values()][0] || null;
      this.head = shared;
      if (shared)
        for (const [hv, g] of Object.entries(groupsUnder(shared, "hv")))
          this.heads[hv] = { node: g, face: [...findAll(g, "face").values()][0] || null };
      for (const k of this.root.kids) {
        if (k.t !== 0 || !k.data?.rig)
          continue;
        const v = k.data.rig;
        const J = {};
        const collect = (n) => {
          if (n.t !== 0)
            return;
          if (n.data?.j && !n.data.hshare)
            J[n.data.j] = n;
          if (n.data?.hshare)
            return;
          n.kids.forEach(collect);
        };
        k.kids.forEach(collect);
        J.head = shared || undefined;
        const hands = {};
        for (const n of ["aL", "aR"])
          hands[n] = groupsUnder(J[n + "3"], "hd");
        this.rigs[v] = {
          node: k,
          J,
          ph: k.kids.find((n) => n.t === 0 && n.data?.hph != null) || null,
          hands,
          pack: groupsUnder(J.pack, "pk"),
          straps: groupsUnder(J.straps, "pk"),
          packT: groupsUnder(J.packT, "pk"),
          st: {}
        };
      }
    }
    faces = new Map;
    faceKids(key, make) {
      let k = this.faces.get(key);
      if (!k) {
        k = compileMarkup(make(), true).kids;
        this.faces.set(key, k);
      }
      return k;
    }
    attr(st, key, n, val) {
      if (!n || st[key] === val)
        return;
      st[key] = val;
      L(n).m = xf(val);
      this.dirty = true;
    }
    disp(st, key, n, on) {
      if (!n)
        return;
      const v = on ? "" : "none";
      if (st[key] === v)
        return;
      st[key] = v;
      L(n).hidden = !on;
      this.dirty = true;
    }
    contactShadows(host, S) {
      const l = L(host), sh = this.shadows;
      if (l.kids !== sh)
        l.kids = sh;
      if (S.sitting) {
        ellipse(sh[0], S.H0[0], S.H0[1] + 6, 26, 4.5, 1);
        sh[1].hidden = sh[2].hidden = true;
        return;
      }
      const len = this.c.shoes.len;
      ellipse(sh[0], S.H0[0], 1.5, 24, 4, 0.55);
      const feet = [[S.LL, S.gL], [S.LR, S.gR]];
      feet.forEach(([Lg, g], i) => {
        const h = Math.max(0, g), k = 1 - Math.min(1, h / 34), x = Lg[2][0] + (S.side ? len * 0.3 : S.three ? len * 0.22 : 0);
        ellipse(sh[i + 1], x, 1.5, len * 0.72 * (0.6 + 0.4 * k), 3.2 * (0.6 + 0.4 * k), 0.35 + 0.65 * k);
      });
    }
    place(x, y, s, f, o) {
      const t = "translate(" + nf(x) + "," + nf(y) + ") scale(" + Math.round(s * (f || 1) * 1000) / 1000 + "," + Math.round(s * 1000) / 1000 + ")";
      if (this._t !== t) {
        this._t = t;
        L(this.root).m = xf(t);
        this.dirty = true;
      }
      const op = o == null ? 1 : Math.round(o * 1000) / 1000;
      if (this._o !== op) {
        this._o = op;
        const l = L(this.root);
        l.op = op;
        l.hidden = op <= 0;
        this.dirty = true;
      }
    }
    pose(P, o) {
      this.base = P;
      this.baseO = o;
      this.render(STAGE.ambient ? lifeOffsets(this, P) : P, o);
    }
    render(P, o) {
      o = o || {};
      const c = this.c, S = rigSolve(c, P, o), rig = this.rigs[S.view] || this.rigs[Object.keys(this.rigs)[0]];
      if (!rig)
        return;
      if (this.view !== S.view) {
        for (const v of Object.keys(this.rigs)) {
          const r = this.rigs[v];
          L(r.node).hidden = r !== rig;
        }
        this.view = S.view;
        if (this.head && rig.ph && !rig.node.kids.includes(this.head)) {
          for (const v of Object.keys(this.rigs)) {
            const a = this.rigs[v].node.kids, i = a.indexOf(this.head);
            if (i >= 0)
              a.splice(i, 1);
          }
          rig.node.kids.splice(rig.node.kids.indexOf(rig.ph), 0, this.head);
          rig.st.bh = null;
        }
        this.dirty = true;
      }
      const J = rig.J, X = rigXfM(S, this.X);
      let st = rig.st;
      this.dirty = true;
      const joint = (n, m) => {
        if (n)
          L(n).m = m;
      };
      for (const n of ["lL", "lR", "aL", "aR"])
        for (let k = 1;k <= 3; k++)
          joint(J[n + k], X[n + k]);
      this.disp(st, "legsL", J.lL, S.showLegs);
      this.disp(st, "legsR", J.lR, S.showLegs);
      ["aL", "aR"].forEach((n, i) => {
        const hk = S.hands[i], H = rig.hands[n];
        for (const k of Object.keys(H))
          this.disp(st, n + "h" + k, H[k], k === hk);
      });
      joint(J.torso, X.torso);
      joint(J.acc, X.acc);
      joint(J.accB, X.acc);
      joint(J.lany, X.lany);
      if (J.cam2) {
        joint(J.cam2, X.acc);
        this.disp(st, "cam2d", J.cam2, !(S.hold === "camera-face" || S.hold === "camera-hands" || S.hold === "camera-up"));
      }
      joint(J.accN, X.accN);
      joint(J.neck, X.neck);
      joint(J.pack, X.pack);
      joint(J.packT, X.pack);
      joint(J.straps, X.straps);
      for (const [name, m] of [["pack", rig.pack], ["straps", rig.straps], ["packT", rig.packT]])
        for (const k of Object.keys(m))
          this.disp(st, name + k, m[k], k === S.pack);
      if (J.packH) {
        this.disp(st, "packH", J.packH, S.pack === "hand");
        if (S.pack === "hand")
          joint(J.packH, X.packHand);
      }
      st = this.hst;
      joint(J.head, X.head);
      const hv = this.heads[S.hv] ? S.hv : Object.keys(this.heads).length ? nearestHead(this.heads, S.hv) : null;
      for (const k of Object.keys(this.heads))
        this.disp(st, "hv" + k, this.heads[k].node, k === hv);
      const HV = hv ? this.heads[hv] : null;
      if (HV) {
        this.attr(st, "hvf" + hv, HV.node, S.hflip ? "scale(-1,1)" : "scale(1,1)");
        if (HV.face && !this.mono) {
          const fk = S.face + "|" + Math.round(S.down * 4);
          if (st["face" + hv] !== fk) {
            st["face" + hv] = fk;
            L(HV.face).kids = this.faceKids(fk + "|" + hv, () => face2(c, hv, S.face, S.down));
            st["eyesN" + hv] = findEyes(L(HV.face).kids);
            st["eyes" + hv] = null;
            this.dirty = true;
          }
          this.attr(st, "fx" + hv, HV.face, "translate(" + nf(S.resid * c.head[0] * 0.55) + ",0)");
          const eyes = st["eyesN" + hv];
          if (eyes) {
            const ey = +(eyes.data?.eyes || 0), k = 1 - 0.92 * (S.blink || 0);
            this.attr(st, "eyes" + hv, eyes, k > 0.99 ? "translate(0,0)" : "translate(0," + nf(ey) + ") scale(1," + Math.round(k * 100) / 100 + ") translate(0," + nf(-ey) + ")");
          }
        }
      }
      st = rig.st;
      const bh = (S.bh || "") + (S.fsit ? "s" : "");
      if (st.bh !== bh && S.view !== "back") {
        st.bh = bh;
        const kids = rig.node.kids;
        for (const n of rigOrder(S.view, S.bh || null, S.fsit)) {
          const e = n === "packB" ? J.pack : n === "packT" ? J.packT : n === "packH" ? J.packH : J[n];
          if (e && kids.includes(e))
            append(kids, e);
        }
        this.dirty = true;
      }
      if (J.holdB) {
        const hb = S.hold === "guitar" ? holdMarkup(S) : "";
        if (st.holdB !== hb) {
          st.holdB = hb;
          L(J.holdB).kids = kidsOf(hb);
          this.dirty = true;
        }
      }
      if (J.hold) {
        const hm = S.hold && S.hold !== "guitar" ? holdMarkup(S) : "";
        if (st.hold !== hm) {
          st.hold = hm;
          L(J.hold).kids = kidsOf(hm);
          this.dirty = true;
        }
      }
      if (J.shadow)
        this.contactShadows(J.shadow, S);
      this.S = S;
    }
  }
  var UNIT = null;
  function shadowNode() {
    UNIT ||= (() => {
      const p = new Path2D;
      p.arc(0, 0, 1, 0, Math.PI * 2);
      return p;
    })();
    return { t: 1, path: UNIT, box: [-1, -1, 2, 2], fill: { color: col("shade") }, stroke: null, sw: 0, cap: "butt", join: "miter", dash: null, op: 1, fop: 1, sop: 1, m: [1, 0, 0, 1, 0, 0], hidden: false, data: null };
  }
  function ellipse(n, cx, cy, rx, ry, op) {
    const m = n.m;
    m[0] = rx;
    m[1] = 0;
    m[2] = 0;
    m[3] = ry;
    m[4] = cx;
    m[5] = cy;
    n.op = op;
    n.hidden = false;
  }
  function findEyes(kids) {
    for (const k of kids) {
      if (k.t !== 0)
        continue;
      if (k.data?.eyes != null)
        return k;
      const f = findEyes(k.kids);
      if (f)
        return f;
    }
    return null;
  }

  // packages/tokens/src/generated.ts
  var COLORS = {
    light: {
      "forest-950": "#061d18",
      "forest-900": "#082a22",
      "forest-800": "#0b352b",
      "forest-700": "#134236",
      "forest-600": "#2c6353",
      "forest-400": "#6a9486",
      "forest-200": "#b5cbc2",
      "forest-100": "#dbe6df",
      "cream-50": "#fbf7ee",
      "cream-100": "#f4e8cf",
      "cream-200": "#eadab8",
      "cream-300": "#d9c29b",
      "terracotta-700": "#8e3a26",
      "terracotta-500": "#b84f37",
      "terracotta-300": "#e2987f",
      "terracotta-100": "#f4d0c0",
      "mustard-700": "#7f560a",
      "mustard-500": "#d79a22",
      "mustard-300": "#eec46e",
      "mustard-100": "#f8e6b8",
      "skin-1": "#e5b690",
      "skin-2": "#c98d63",
      "skin-3": "#a2663f",
      "skin-4": "#74462b",
      "hair-ink": "#1e1612",
      "hair-sheen": "#4a352b",
      "cloth-oat": "#e7cfa4",
      "cloth-oat-shade": "#cdb083",
      "cloth-charcoal": "#26302b",
      "cloth-sage": "#7e9c88",
      "cloth-blush": "#e3a68a",
      shade: "#061d1829",
      stranger: "#cbcbb3",
      "stranger-dark": "#245446",
      canvas: "#f4e8cf",
      "canvas-raised": "#fbf7ee",
      "canvas-sunk": "#eadab8",
      ink: "#061d18",
      "ink-muted": "#465950",
      line: "#061d1821",
      "line-strong": "#061d1894",
      accent: "#b84f37",
      "on-accent": "#fbf7ee",
      "accent-ink": "#8e3a26",
      highlight: "#d79a22",
      "on-highlight": "#061d18",
      primary: "#0b352b",
      "on-primary": "#fbf7ee",
      glass: "#fbf7eea6",
      "glass-strong": "#fbf7eed9",
      "glass-edge": "#ffffff59",
      focus: "#0b352b",
      "status-open": "#d79a22",
      "status-live": "#b84f37",
      "status-closing": "#f4d0c0"
    },
    dark: {
      "forest-950": "#061d18",
      "forest-900": "#082a22",
      "forest-800": "#0b352b",
      "forest-700": "#134236",
      "forest-600": "#2c6353",
      "forest-400": "#6a9486",
      "forest-200": "#b5cbc2",
      "forest-100": "#dbe6df",
      "cream-50": "#fbf7ee",
      "cream-100": "#f4e8cf",
      "cream-200": "#eadab8",
      "cream-300": "#d9c29b",
      "terracotta-700": "#8e3a26",
      "terracotta-500": "#b84f37",
      "terracotta-300": "#e2987f",
      "terracotta-100": "#f4d0c0",
      "mustard-700": "#7f560a",
      "mustard-500": "#d79a22",
      "mustard-300": "#eec46e",
      "mustard-100": "#f8e6b8",
      "skin-1": "#e5b690",
      "skin-2": "#c98d63",
      "skin-3": "#a2663f",
      "skin-4": "#74462b",
      "hair-ink": "#1e1612",
      "hair-sheen": "#4a352b",
      "cloth-oat": "#e7cfa4",
      "cloth-oat-shade": "#cdb083",
      "cloth-charcoal": "#26302b",
      "cloth-sage": "#7e9c88",
      "cloth-blush": "#e3a68a",
      shade: "#061d1829",
      stranger: "#cbcbb3",
      "stranger-dark": "#245446",
      canvas: "#0b352b",
      "canvas-raised": "#134236",
      "canvas-sunk": "#082a22",
      ink: "#fbf7ee",
      "ink-muted": "#b5cbc2",
      line: "#f4e8cf26",
      "line-strong": "#f4e8cf8c",
      accent: "#b84f37",
      "on-accent": "#fbf7ee",
      "accent-ink": "#e2987f",
      highlight: "#d79a22",
      "on-highlight": "#061d18",
      primary: "#f4e8cf",
      "on-primary": "#061d18",
      glass: "#061d18ad",
      "glass-strong": "#061d18d9",
      "glass-edge": "#ffffff1a",
      focus: "#eec46e",
      "status-open": "#d79a22",
      "status-live": "#b84f37",
      "status-closing": "#f4d0c0"
    }
  };

  // packages/tokens/src/index.ts
  function resolveColor(css, theme) {
    let v = css.trim();
    for (let guard = 0;guard < 6 && v.startsWith("var("); guard++) {
      const m = /^var\(\s*--([\w-]+)\s*(?:,\s*([\s\S]*))?\)$/.exec(v);
      if (!m)
        break;
      v = COLORS[theme][m[1]] ?? (m[2] ?? "").trim();
    }
    if (COLORS[theme][v])
      return COLORS[theme][v];
    return v || "#000";
  }

  // packages/stage/src/render/draw.ts
  class ColorResolver {
    cache = new Map;
    theme = "light";
    setTheme(t) {
      const th = t === "dark" ? "dark" : "light";
      if (th !== this.theme) {
        this.theme = th;
        this.cache.clear();
      }
    }
    get(css) {
      let v = this.cache.get(css);
      if (v === undefined) {
        v = resolveColor(css, this.theme);
        this.cache.set(css, v);
      }
      return v;
    }
  }
  var tmp = mat();
  var gradCache = new WeakMap;
  function gradientStyle(ctx, g, s, col) {
    const [bx, by, bw, bh] = s.box;
    const key = g.user ? "u" : bx + "," + by + "," + bw + "," + bh;
    let per = gradCache.get(g);
    if (!per)
      gradCache.set(g, per = new Map);
    let cg = per.get(key);
    if (cg)
      return cg;
    const X = (u) => g.user ? u : bx + u * bw, Y = (v) => g.user ? v : by + v * bh;
    if (g.kind === "linear")
      cg = ctx.createLinearGradient(X(g.x1), Y(g.y1), X(g.x2), Y(g.y2));
    else {
      const r = g.user ? g.r : g.r * Math.max(bw, bh);
      cg = ctx.createRadialGradient(X(g.fx), Y(g.fy), 0, X(g.cx), Y(g.cy), r);
    }
    for (const st of g.stops)
      cg.addColorStop(st.offset, withAlpha(col.get(st.color), st.opacity));
    per.set(key, cg);
    return cg;
  }
  var alphaCache = new Map;
  var probe = null;
  function withAlpha(color, a) {
    if (a >= 1)
      return color;
    const k = color + "|" + a;
    let v = alphaCache.get(k);
    if (v)
      return v;
    probe ||= document.createElement("canvas").getContext("2d");
    if (!probe)
      return color;
    probe.fillStyle = "#000";
    probe.fillStyle = color;
    const norm = String(probe.fillStyle);
    let r = 0, g = 0, b = 0, a0 = 1;
    if (norm.startsWith("#")) {
      r = parseInt(norm.slice(1, 3), 16);
      g = parseInt(norm.slice(3, 5), 16);
      b = parseInt(norm.slice(5, 7), 16);
    } else {
      const m = norm.match(/[\d.]+/g) || [];
      r = +(m[0] ?? 0);
      g = +(m[1] ?? 0);
      b = +(m[2] ?? 0);
      if (m[3] != null)
        a0 = +m[3];
    }
    v = `rgba(${r},${g},${b},${Math.round(a0 * a * 1000) / 1000})`;
    alphaCache.set(k, v);
    return v;
  }
  function style(ctx, p, s, col) {
    return p.grad ? gradientStyle(ctx, p.grad, s, col) : col.get(p.color);
  }
  var POOL = Array.from({ length: 48 }, () => mat());
  var CUR = [NaN, NaN, NaN, NaN, NaN, NaN];
  function applyT(ctx, m) {
    if (m[0] !== CUR[0] || m[1] !== CUR[1] || m[2] !== CUR[2] || m[3] !== CUR[3] || m[4] !== CUR[4] || m[5] !== CUR[5]) {
      ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
      CUR[0] = m[0];
      CUR[1] = m[1];
      CUR[2] = m[2];
      CUR[3] = m[3];
      CUR[4] = m[4];
      CUR[5] = m[5];
    }
  }
  function resetTransformCache() {
    CUR[0] = NaN;
  }
  function drawNode(ctx, node, M, A, col, stats, depth = 0) {
    if (node.t === 0) {
      drawGroup(ctx, node, M, A, col, stats, depth);
      return;
    }
    if (node.hidden)
      return;
    const a = A * node.op;
    if (a <= 0.001)
      return;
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
      if (node.dash)
        ctx.setLineDash(node.dash);
      ctx.stroke(node.path);
      if (node.dash)
        ctx.setLineDash([]);
    }
    if (stats)
      stats.shapes++;
  }
  function drawGroup(ctx, g, M, A, col, stats, depth) {
    const L = g.live;
    if (L ? L.hidden : g.hidden)
      return;
    const a = A * (L ? L.op * g.op : g.op);
    if (a <= 0.001)
      return;
    const own = L && L.m ? L.m : g.m;
    let m = M;
    const slot = POOL[depth] || (POOL[depth] = mat());
    if (own)
      m = mul(slot, M, own);
    if (L && L.post)
      m = mul(slot, m, L.post);
    const kids = L && L.kids ? L.kids : g.kids;
    if (g.clip) {
      ctx.save();
      ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
      ctx.clip(g.clip);
      resetTransformCache();
      for (let i = 0;i < kids.length; i++)
        drawNode(ctx, kids[i], m, a, col, stats, depth + 1);
      ctx.restore();
      resetTransformCache();
      return;
    }
    for (let i = 0;i < kids.length; i++)
      drawNode(ctx, kids[i], m, a, col, stats, depth + 1);
  }
  var BPOOL = Array.from({ length: 48 }, () => mat());
  var btmp = mat();
  function addBox(out, m, x, y, w, h, pad) {
    const x0 = x - pad, y0 = y - pad, x1 = x + w + pad, y1 = y + h + pad;
    for (let i = 0;i < 4; i++) {
      const px = i & 1 ? x1 : x0, py = i & 2 ? y1 : y0;
      const X = m[0] * px + m[2] * py + m[4], Y = m[1] * px + m[3] * py + m[5];
      if (X < out[0])
        out[0] = X;
      if (Y < out[1])
        out[1] = Y;
      if (X > out[2])
        out[2] = X;
      if (Y > out[3])
        out[3] = Y;
    }
  }
  function nodeBounds(node, M, out, depth = 0) {
    if (node.t === 1) {
      if (node.hidden || node.op <= 0.001)
        return;
      const m = node.m ? mul(btmp, M, node.m) : M;
      addBox(out, m, node.box[0], node.box[1], node.box[2], node.box[3], node.stroke ? node.sw / 2 + 1 : 1);
      return;
    }
    const L = node.live;
    if (L ? L.hidden : node.hidden)
      return;
    if ((L ? L.op * node.op : node.op) <= 0.001)
      return;
    const own = L && L.m ? L.m : node.m;
    let m = M;
    const slot = BPOOL[depth] || (BPOOL[depth] = mat());
    if (own)
      m = mul(slot, M, own);
    if (L && L.post)
      m = mul(slot, m, L.post);
    const kids = L && L.kids ? L.kids : node.kids;
    for (let i = 0;i < kids.length; i++)
      nodeBounds(kids[i], m, out, depth + 1);
  }

  // packages/stage/src/render/scene.ts
  var LIVE_SEL = "[data-pup],[data-loop],[data-ring],[data-a],[data-bush],[data-lx],[data-ob],[data-pc],[data-l]";
  var DEF_TAGS = new Set(["defs", "clipPath", "linearGradient", "radialGradient", "mask", "pattern", "filter", "symbol", "style"]);
  var GEOM_ATTRS = new Set(["d", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "points", "x1", "y1", "x2", "y2"]);
  var PUPPETS = new WeakMap;
  function puppetFor(el) {
    return PUPPETS.get(el);
  }
  function stripHooks(root) {
    for (const e of [root, ...Array.from(root.querySelectorAll("*"))]) {
      for (const a of Array.from(e.attributes))
        if (a.name.startsWith("data-"))
          e.removeAttribute(a.name);
    }
  }
  function usedDefs(el, defs) {
    const byId = new Map;
    for (const d of defs) {
      if (d.id)
        byId.set(d.id, d);
      d.querySelectorAll("[id]").forEach((x) => byId.set(x.id, x));
    }
    const out = new Set;
    const scan = (root) => {
      const all = [root, ...Array.from(root.querySelectorAll("*"))];
      for (const e of all)
        for (const a of Array.from(e.attributes)) {
          for (const m of a.value.matchAll(/url\(\s*['"]?#([^'")\s]+)/g)) {
            const d = byId.get(m[1]);
            if (d && !out.has(d)) {
              out.add(d);
              scan(d);
            }
          }
        }
    };
    scan(el);
    return [...out];
  }
  function viewMap(svg, bw, bh) {
    const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || !vb.every(Number.isFinite) || !vb[2] || !vb[3])
      return [1, 0, 0, 1, 0, 0];
    const [vx, vy, vw, vh] = vb;
    const par = (svg.getAttribute("preserveAspectRatio") || "xMidYMid meet").trim();
    const sx = bw / vw, sy = bh / vh;
    if (par.startsWith("none"))
      return [sx, 0, 0, sy, -vx * sx, -vy * sy];
    const s = par.includes("slice") ? Math.max(sx, sy) : Math.min(sx, sy);
    const ax = par.includes("xMin") ? 0 : par.includes("xMax") ? 1 : 0.5;
    const ay = par.includes("YMin") ? 0 : par.includes("YMax") ? 1 : 0.5;
    return [s, 0, 0, s, (bw - vw * s) * ax - vx * s, (bh - vh * s) * ay - vy * s];
  }
  var ORIGIN_KW = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
  function originOf(el, W, H) {
    const s = (el.style.transformOrigin || "").trim();
    if (!s)
      return [W / 2, H / 2];
    const p = s.split(/\s+/);
    const one = (v, size) => {
      if (v == null)
        return size / 2;
      if (v in ORIGIN_KW)
        return ORIGIN_KW[v] * size;
      if (v.endsWith("%"))
        return parseFloat(v) / 100 * size;
      return parseFloat(v) || 0;
    };
    return [one(p[0], W), one(p[1], H)];
  }
  function layerMatrix(el, W, H, out) {
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    out[4] = 0;
    out[5] = 0;
    const t = parseTransform(el.style.transform);
    if (!t)
      return out;
    const [ox, oy] = originOf(el, W, H);
    out[0] = t[0];
    out[1] = t[1];
    out[2] = t[2];
    out[3] = t[3];
    out[4] = t[4] + ox - (t[0] * ox + t[2] * oy);
    out[5] = t[5] + oy - (t[1] * ox + t[3] * oy);
    return out;
  }
  var TRACK_BUDGET = 1.6;
  var TRACK_PAD = 0.06;
  var SNAP = 64;

  class Plane {
    svg;
    col;
    track;
    canvas;
    ctx = null;
    items = [];
    puppets = [];
    dirty = true;
    wash = null;
    w = 0;
    h = 0;
    res = 0;
    box = null;
    region = null;
    kpx = 1;
    zoom = 1;
    shown = true;
    content = null;
    lm = mat();
    constructor(svg, col, track) {
      this.svg = svg;
      this.col = col;
      this.track = track;
      this.canvas = document.createElement("canvas");
      this.canvas.className = "rb-plane";
      this.canvas.setAttribute("aria-hidden", "true");
      const cls = svg.getAttribute("class");
      if (cls)
        this.canvas.className += " " + cls;
      const s = this.canvas.style;
      s.position = "absolute";
      s.left = s.top = "0";
      s.pointerEvents = "none";
      if (track)
        s.transformOrigin = "0 0";
      else {
        s.width = "100%";
        s.height = "100%";
      }
    }
    setResolution(res) {
      if (res !== this.res) {
        this.res = res;
        this.w = 0;
        this.region = null;
        this.dirty = true;
      }
    }
    show(on) {
      if (on === this.shown)
        return;
      this.shown = on;
      this.canvas.style.display = on ? "" : "none";
    }
    bounds() {
      if (this.wash) {
        if (this.wash.k <= 0)
          return null;
        return [0, 0, this.track ? this.track.W : 0, this.track ? this.track.H : 0];
      }
      const out = [Infinity, Infinity, -Infinity, -Infinity];
      const vm = this.track ? viewMap(this.svg, this.track.W, this.track.H) : null;
      const M = mat();
      for (const it of this.items) {
        if (it.hidden || it.alpha <= 0.001)
          continue;
        const base = vm ? it.M ? mul(M, vm, it.M) : vm : it.M || [1, 0, 0, 1, 0, 0];
        nodeBounds(it.node, base, out);
      }
      return out[0] <= out[2] ? out : null;
    }
    fit() {
      if (!this.res)
        return;
      if (!this.track) {
        if (!this.box) {
          const b = [this.canvas.clientWidth, this.canvas.clientHeight];
          if (!(b[0] > 0 && b[1] > 0))
            return;
          this.box = [b[0], b[1]];
        }
        const w = Math.max(1, Math.round(this.box[0] * this.res)), h = Math.max(1, Math.round(this.box[1] * this.res));
        if (w !== this.w || h !== this.h) {
          this.w = w;
          this.h = h;
          this.canvas.width = w;
          this.canvas.height = h;
          this.ctx = null;
          this.dirty = true;
        }
        return;
      }
      const T = this.track, M = layerMatrix(T.layer, T.W, T.H, this.lm);
      const det = M[0] * M[3] - M[1] * M[2];
      if (!det)
        return;
      const [vx, vy, vw, vh] = T.view();
      const ia = M[3] / det, ib = -M[1] / det, ic = -M[2] / det, id = M[0] / det;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0;i < 4; i++) {
        const px = i & 1 ? vx + vw : vx, py = i & 2 ? vy + vh : vy;
        const dx = px - M[4], dy = py - M[5], lx = ia * dx + ic * dy, ly = ib * dx + id * dy;
        if (lx < x0)
          x0 = lx;
        if (lx > x1)
          x1 = lx;
        if (ly < y0)
          y0 = ly;
        if (ly > y1)
          y1 = ly;
      }
      const pad = TRACK_PAD * Math.max(x1 - x0, y1 - y0);
      x0 -= pad;
      y0 -= pad;
      x1 += pad;
      y1 += pad;
      if (this.needsDraw() || !this.content)
        this.content = this.bounds() || [0, 0, -1, -1];
      const C = this.content;
      const n0 = Math.max(x0, C[0]), n1 = Math.max(y0, C[1]), n2 = Math.min(x1, C[2]), n3 = Math.min(y1, C[3]);
      if (n0 >= n2 || n1 >= n3) {
        this.show(false);
        return;
      }
      this.show(true);
      const zoom = Math.min(2.5, Math.max(0.75, Math.sqrt(Math.abs(det))));
      const R = this.region;
      const fits = R && n0 >= R[0] && n1 >= R[1] && n2 <= R[2] && n3 <= R[3];
      const tight = R && (R[2] - R[0]) * (R[3] - R[1]) <= 2.5 * (n2 - n0 + SNAP) * (n3 - n1 + SNAP);
      if (fits && tight && this.w && Math.abs(zoom / this.zoom - 1) < 0.18)
        return;
      const reg = [
        Math.floor((n0 - SNAP / 2) / SNAP) * SNAP,
        Math.floor((n1 - SNAP / 2) / SNAP) * SNAP,
        Math.ceil((n2 + SNAP / 2) / SNAP) * SNAP,
        Math.ceil((n3 + SNAP / 2) / SNAP) * SNAP
      ];
      let k = this.res * zoom;
      const budget = TRACK_BUDGET * vw * vh * this.res * this.res;
      const px = (reg[2] - reg[0]) * (reg[3] - reg[1]) * k * k;
      if (px > budget)
        k *= Math.sqrt(budget / px);
      const w = Math.max(1, Math.round((reg[2] - reg[0]) * k)), h = Math.max(1, Math.round((reg[3] - reg[1]) * k));
      const s = this.canvas.style;
      s.width = reg[2] - reg[0] + "px";
      s.height = reg[3] - reg[1] + "px";
      s.transform = "translate(" + reg[0] + "px," + reg[1] + "px)";
      if (w !== this.w || h !== this.h) {
        this.canvas.width = w;
        this.canvas.height = h;
        this.ctx = null;
      }
      this.w = w;
      this.h = h;
      this.region = reg;
      this.zoom = zoom;
      this.kpx = k;
      this.dirty = true;
    }
    get pixels() {
      return this.shown ? this.w * this.h : 0;
    }
    release() {
      this.canvas.width = this.canvas.height = 0;
      this.w = this.h = this.res = 0;
      this.region = null;
      this.content = null;
      this.ctx = null;
      this.dirty = true;
    }
    remeasure() {
      if (!this.track) {
        this.box = null;
        this.w = 0;
      } else
        this.region = null;
    }
    needsDraw() {
      if (this.dirty)
        return true;
      for (const p of this.puppets)
        if (p.dirty)
          return true;
      return false;
    }
    draw(stats) {
      if (!this.res || !this.w || !this.shown)
        return;
      const ctx = this.ctx ||= this.canvas.getContext("2d");
      if (!ctx)
        return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, this.w, this.h);
      resetTransformCache();
      let base;
      if (this.track && this.region) {
        const k = this.kpx, R = this.region;
        base = mul(mat(), [k, 0, 0, k, -R[0] * k, -R[1] * k], viewMap(this.svg, this.track.W, this.track.H));
      } else {
        const box = this.box;
        base = mul(mat(), [this.res, 0, 0, this.res, 0, 0], viewMap(this.svg, box[0], box[1]));
      }
      if (this.wash) {
        const W = this.wash;
        if (W.k > 0) {
          ctx.setTransform(base[0], base[1], base[2], base[3], base[4], base[5]);
          resetTransformCache();
          const p = new Path2D;
          for (const r of W.rects)
            if (r[4] < W.k)
              p.rect(r[0], r[1], r[2], r[3]);
          ctx.fillStyle = this.col.get(W.color);
          ctx.fill(p);
        }
      }
      const M = mat();
      for (const it of this.items) {
        if (it.hidden)
          continue;
        drawNode(ctx, it.node, it.M ? mul(M, base, it.M) : base, it.alpha, this.col, stats);
      }
      this.dirty = false;
      for (const p of this.puppets)
        p.dirty = false;
    }
  }
  function shallow(el) {
    return el.cloneNode(false);
  }
  var cloneSeq = 0;
  var URL_REF = /url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g;
  function fixValue(name, v, ids) {
    if (v.includes("url("))
      return v.replace(URL_REF, (m, _q, id) => ids.has(id) ? "url(#" + ids.get(id) + ")" : m);
    if ((name === "href" || name === "xlink:href") && v.startsWith("#") && ids.has(v.slice(1)))
      return "#" + ids.get(v.slice(1));
    return v;
  }
  function retag(root, idm) {
    const all = [root, ...Array.from(root.querySelectorAll("*"))];
    for (const e of all) {
      if (!e.id)
        continue;
      const n = e.id + idm.tag;
      idm.ids.set(e.id, n);
      e.id = n;
    }
    if (!idm.ids.size)
      return;
    for (const e of all)
      for (const a of Array.from(e.attributes)) {
        if (a.name === "id")
          continue;
        const v = fixValue(a.name, a.value, idm.ids);
        if (v !== a.value)
          e.setAttribute(a.name, v);
      }
  }
  function uniquifyIds(root) {
    const idm = { tag: "-r" + ++cloneSeq, ids: new Map };
    const seen = new Set;
    for (const e of Array.from(root.querySelectorAll("[id]"))) {
      if (seen.has(e.id)) {
        e.removeAttribute("id");
        continue;
      }
      seen.add(e.id);
      const n = e.id + idm.tag;
      idm.ids.set(e.id, n);
      e.id = n;
    }
    if (idm.ids.size)
      for (const e of Array.from(root.querySelectorAll("*")))
        for (const a of Array.from(e.attributes)) {
          if (a.name === "id")
            continue;
          const v = fixValue(a.name, a.value, idm.ids);
          if (v !== a.value)
            e.setAttribute(a.name, v);
        }
    return idm;
  }

  class WorldScene {
    root;
    opts;
    planes = [];
    models = [];
    pups = {};
    modelRoots = new Set;
    nodeOf = new Map;
    planeOf = new WeakMap;
    itemOf = new Map;
    washOf = new Map;
    rigidOf = new WeakMap;
    rigids = [];
    observer;
    domObserver;
    qCache = new Map;
    qaCache = new Map;
    col;
    res = 0;
    strays = new Set;
    stats = { shapes: 0 };
    constructor(root, opts) {
      this.root = root;
      this.opts = opts;
      this.view = [0, 0, opts.width, opts.height];
      this.col = new ColorResolver;
      this.col.setTheme(root.getAttribute("data-theme"));
      this.observer = new MutationObserver((recs) => this.apply(recs));
      this.domObserver = new MutationObserver(() => this.invalidate());
      const svgs = Array.from(root.querySelectorAll("svg")).filter((s) => !s.parentElement?.closest("svg"));
      for (const svg of svgs)
        this.prepare(svg);
      this.domObserver.observe(root, { childList: true, subtree: true });
      root.__scene = this;
      root.__pups = this.pups;
    }
    live(el) {
      return !!el && (el.isConnected || this.modelRoots.has(el.getRootNode()));
    }
    q(sel) {
      const hit = this.qCache.get(sel);
      if (hit && this.live(hit))
        return hit;
      let el = this.root.querySelector(sel);
      if (!el)
        for (const m of this.models) {
          el = m.matches(sel) ? m : m.querySelector(sel);
          if (el)
            break;
        }
      if (el)
        this.qCache.set(sel, el);
      return el;
    }
    qa(sel) {
      const hit = this.qaCache.get(sel);
      if (hit)
        return hit;
      const out = Array.from(this.root.querySelectorAll(sel));
      for (const m of this.models)
        out.push(...Array.from(m.querySelectorAll(sel)));
      this.qaCache.set(sel, out);
      return out;
    }
    invalidate() {
      this.qCache.clear();
      this.qaCache.clear();
    }
    prepare(svg) {
      const rects = svg.querySelectorAll(":scope > rect[data-t]");
      if (rects.length && rects.length === svg.children.length) {
        this.prepareWash(svg, Array.from(rects));
        return;
      }
      const all = Array.from(svg.querySelectorAll(LIVE_SEL));
      const stat = this.opts.staticHooks?.length ? this.opts.staticHooks.join(",") : null;
      const liveSet = new Set;
      for (const e of all) {
        if (stat && e.matches(stat))
          continue;
        let outer = true;
        for (let p = e.parentElement;p && p !== svg; p = p.parentElement)
          if (liveSet.has(p)) {
            outer = false;
            break;
          }
        if (outer)
          liveSet.add(e);
      }
      if (!liveSet.size)
        return;
      const hasLive = (e) => {
        for (const l of liveSet)
          if (e.contains(l))
            return true;
        return false;
      };
      const toks = [];
      const walk = (parent) => {
        for (const c of Array.from(parent.children)) {
          if (DEF_TAGS.has(c.localName))
            continue;
          if (liveSet.has(c))
            toks.push({ kind: c.matches("[data-pup]") || c.querySelector("[data-pup]") ? "P" : "R", el: c });
          else if (c.children.length && hasLive(c))
            walk(c);
          else
            toks.push({ kind: "S", el: c });
        }
      };
      walk(svg);
      const defs = Array.from(svg.querySelectorAll(Array.from(DEF_TAGS).join(","))).filter((d) => !d.parentElement?.closest(Array.from(DEF_TAGS).join(",")));
      const parent = svg.parentNode;
      const anchor = svg.nextSibling;
      const track = this.trackFor(svg);
      const out = [];
      let i = 0;
      while (i < toks.length) {
        const kind = toks[i].kind;
        let j = i + 1;
        if (kind !== "R")
          while (j < toks.length && toks[j].kind === kind)
            j++;
        const run = toks.slice(i, j).map((t) => t.el);
        out.push(kind === "S" ? this.staticRun(svg, run, defs) : kind === "P" ? this.livePlane(svg, run, track).canvas : this.rigid(svg, run[0], defs, track));
        i = j;
      }
      svg.remove();
      for (const e of out)
        parent.insertBefore(e, anchor);
      this.models.push(svg);
      this.modelRoots.add(svg);
      this.observer.observe(svg, { subtree: true, attributes: true, childList: true });
    }
    staticRun(svg, run, defs) {
      const copy = shallow(svg);
      const hoist = defs.filter((d) => !run.some((e) => e === d || e.contains(d)));
      if (hoist.length) {
        const d = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        for (const x of hoist)
          d.appendChild(x.cloneNode(true));
        copy.appendChild(d);
      }
      const made = new Map([[svg, copy]]);
      const ensure = (e) => {
        let c = made.get(e);
        if (c)
          return c;
        c = shallow(e);
        ensure(e.parentElement).appendChild(c);
        made.set(e, c);
        return c;
      };
      for (const e of run)
        ensure(e.parentElement).appendChild(e.cloneNode(true));
      uniquifyIds(copy);
      return copy;
    }
    rigid(svg, el, defs, track) {
      const wrap = shallow(svg);
      wrap.setAttribute("data-rigid", el.getAttribute("data-l") || el.getAttribute("data-ob") || el.getAttribute("data-bush") || el.getAttribute("data-lx") || "1");
      const used = usedDefs(el, defs).filter((d) => !el.contains(d));
      if (used.length) {
        const d = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        for (const x of used)
          d.appendChild(x.cloneNode(true));
        wrap.appendChild(d);
      }
      let parent = wrap;
      const chain = [];
      for (let p = el.parentElement;p && p !== svg; p = p.parentElement)
        chain.unshift(p);
      for (const a of chain) {
        const c = shallow(a);
        parent.appendChild(c);
        parent = c;
      }
      const clone = el.cloneNode(true);
      parent.appendChild(clone);
      const map = new Map;
      const pair = (m, c) => {
        map.set(m, c);
        for (let i = 0;i < m.children.length; i++)
          pair(m.children[i], c.children[i]);
      };
      pair(el, clone);
      stripHooks(clone);
      const idm = uniquifyIds(wrap);
      const M = this.ancestorMatrix(el, svg) || mat();
      let P;
      if (track) {
        const content = compileElements([clone], svg, undefined, inheritedStyle(el, svg)).kids[0];
        const b = [Infinity, Infinity, -Infinity, -Infinity];
        if (content) {
          const n = { ...content, m: null };
          nodeBounds(n, M, b);
        }
        if (!(b[0] <= b[2])) {
          b[0] = 0;
          b[1] = 0;
          b[2] = track.W;
          b[3] = track.H;
        }
        const pad = 24, x = Math.floor(b[0] - pad), y = Math.floor(b[1] - pad), w = Math.ceil(b[2] - b[0] + 2 * pad), h = Math.ceil(b[3] - b[1] + 2 * pad);
        wrap.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
        wrap.setAttribute("width", String(w));
        wrap.setAttribute("height", String(h));
        const st = wrap.style;
        st.left = x + "px";
        st.top = y + "px";
        st.width = w + "px";
        st.height = h + "px";
        P = mul(mat(), [1, 0, 0, 1, -x, -y], M);
      } else {
        P = M;
      }
      wrap.style.transformOrigin = "0 0";
      const rig = { el, clone, wrap, map, P, promoted: false, world: !!track, idm };
      clone.removeAttribute("transform");
      this.syncRootStyle(rig);
      this.applyOwn(rig, !!track);
      for (const m of map.keys())
        this.rigidOf.set(m, rig);
      this.rigids.push(rig);
      return wrap;
    }
    syncRootStyle(rig) {
      const st = rig.el.getAttribute("style");
      const kept = (st || "").split(";").filter((d) => d.trim() && !/^\s*(transform|opacity|display)\s*:/i.test(d)).join(";");
      if (kept)
        rig.clone.setAttribute("style", kept);
      else
        rig.clone.removeAttribute("style");
      rig.clone.removeAttribute("opacity");
    }
    applyOwn(rig, world) {
      const el = rig.el, st = styleOf(el);
      const css = el.style?.transform;
      const m = css && css !== "none" ? parseTransform(css) : parseTransform(el.getAttribute("transform"));
      const ws = rig.wrap.style;
      if (m) {
        let P = rig.P;
        if (!world) {
          const bw = rig.wrap.clientWidth, bh = rig.wrap.clientHeight;
          if (bw && bh)
            P = mul(mat(), viewMap(rig.wrap, bw, bh), P);
        }
        const det = P[0] * P[3] - P[1] * P[2] || 1;
        const inv = [P[3] / det, -P[1] / det, -P[2] / det, P[0] / det, (P[2] * P[5] - P[3] * P[4]) / det, (P[1] * P[4] - P[0] * P[5]) / det];
        const X = mul(mat(), mul(mat(), P, m), inv);
        ws.transform = "matrix(" + X.map((v) => Math.round(v * 1e4) / 1e4).join(",") + ")";
      } else if (ws.transform)
        ws.transform = "";
      const op = st.opacity != null ? parseFloat(st.opacity) : 1;
      ws.opacity = Number.isFinite(op) && op < 1 ? String(op) : "";
      ws.display = st.display === "none" ? "none" : "";
    }
    mirrorRigid(rig, el, r) {
      if (!rig.promoted) {
        rig.promoted = true;
        rig.wrap.style.willChange = "transform, opacity";
      }
      const world = rig.world;
      if (el === rig.el && r.type === "attributes") {
        if (r.attributeName === "transform" || r.attributeName === "style" || r.attributeName === "opacity" || r.attributeName === "display") {
          if (r.attributeName === "style")
            this.syncRootStyle(rig);
          this.applyOwn(rig, world);
          return;
        }
      }
      const c = rig.map.get(el);
      if (!c)
        return;
      if (r.type === "attributes" && r.attributeName) {
        if (r.attributeName.startsWith("data-"))
          return;
        const n = r.attributeName, v = el.getAttribute(n);
        if (v == null)
          c.removeAttribute(n);
        else
          c.setAttribute(n, n === "id" ? v + rig.idm.tag : fixValue(n, v, rig.idm.ids));
        return;
      }
      if (r.type === "childList") {
        for (const k of Array.from(c.children))
          rig.map.forEach((cv, mk) => {
            if (cv === k || k.contains(cv))
              rig.map.delete(mk);
          });
        c.replaceChildren(...Array.from(el.children).map((k) => {
          const n = k.cloneNode(true);
          stripHooks(n);
          retag(n, rig.idm);
          return n;
        }));
        const pair = (m, cc) => {
          rig.map.set(m, cc);
          this.rigidOf.set(m, rig);
          for (let i = 0;i < m.children.length; i++)
            pair(m.children[i], cc.children[i]);
        };
        for (let i = 0;i < el.children.length; i++)
          pair(el.children[i], c.children[i]);
        this.invalidate();
      }
    }
    trackFor(svg) {
      const parent = svg.parentElement;
      if (!parent || !parent.classList.contains("rb-layer") || svg.getAttribute("width") !== String(this.opts.width))
        return null;
      return { layer: parent, W: this.opts.width, H: this.opts.height, view: () => this.view };
    }
    livePlane(svg, run, track) {
      const plane = new Plane(svg, this.col, track);
      for (const el of run) {
        const M = this.ancestorMatrix(el, svg);
        let alpha = 1, hidden = false;
        for (let p = el.parentElement;p && p !== svg; p = p.parentElement) {
          const st = styleOf(p);
          if (st.opacity != null)
            alpha *= parseFloat(st.opacity);
          if (st.display === "none")
            hidden = true;
        }
        const node = compileElements([el], svg, {
          map: this.nodeOf,
          replace: (e) => {
            if (e.hasAttribute("data-pup")) {
              const pup = new CanvasPuppet(e);
              PUPPETS.set(e, pup);
              plane.puppets.push(pup);
              if (!e.parentElement?.closest("[data-loop]") && pup.id)
                this.pups[pup.id] = pup;
              return pup.root;
            }
            return;
          }
        }, inheritedStyle(el, svg)).kids[0];
        if (!node)
          continue;
        const item = { el, node, M, alpha, hidden };
        plane.items.push(item);
        this.itemOf.set(el, item);
        el.querySelectorAll("*").forEach((d) => this.planeOf.set(d, plane));
        this.planeOf.set(el, plane);
      }
      this.planes.push(plane);
      return plane;
    }
    prepareWash(svg, rects) {
      const plane = new Plane(svg, this.col, this.trackFor(svg));
      plane.wash = {
        rects: rects.map((r) => [+(r.getAttribute("x") || 0), +(r.getAttribute("y") || 0), +(r.getAttribute("width") || 0), +(r.getAttribute("height") || 0), +(r.getAttribute("data-t") || 0)]),
        color: styleOf(rects[0]).fill || "#000",
        k: 0
      };
      const host = svg.parentNode;
      host.replaceChild(plane.canvas, svg);
      this.washOf.set(host, plane);
      this.models.push(svg);
      this.modelRoots.add(svg);
      this.planes.push(plane);
    }
    dissolve(host, k) {
      const p = this.washOf.get(host);
      if (!p || !p.wash)
        return false;
      const kk = Math.max(0, k);
      if (p.wash.k !== kk) {
        p.wash.k = kk;
        p.dirty = true;
      }
      return true;
    }
    ancestorMatrix(el, svg) {
      let M = null;
      const chain = [];
      for (let p = el.parentElement;p && p !== svg; p = p.parentElement)
        chain.unshift(p);
      for (const p of chain) {
        const m = parseTransform(p.getAttribute("transform"));
        if (m)
          M = M ? mul(M, M, m) : m;
      }
      return M;
    }
    apply(recs) {
      for (const r of recs) {
        const el = r.target;
        const rig = this.rigidOf.get(el);
        if (rig) {
          this.mirrorRigid(rig, el, r);
          continue;
        }
        const plane = this.planeOf.get(el);
        if (!plane) {
          if (globalThis.__RUBARU_DEV__) {
            const k = el.localName + (el.getAttribute("data-l") ? "[data-l=" + el.getAttribute("data-l") + "]" : "") + " " + r.type + ":" + (r.attributeName || "");
            if (!this.strays.has(k)) {
              this.strays.add(k);
              console.warn("[stage] a static element was animated (add a hook attribute):", k, el);
            }
          }
          continue;
        }
        plane.dirty = true;
        if (r.type === "childList") {
          this.reconcile(el, plane);
          continue;
        }
        const node = this.nodeOf.get(el);
        if (!node)
          continue;
        this.refresh(el, node, r.attributeName);
      }
    }
    refresh(el, node, attr) {
      if (attr === "transform" || attr === "style") {
        const css = el.style?.transform;
        node.m = css && css !== "none" ? parseTransform(css) : parseTransform(el.getAttribute("transform"));
      }
      if (attr === "style" || attr === "opacity" || attr === "display" || attr === "fill" || attr === "stroke") {
        const st = styleOf(el);
        const op = st.opacity != null ? parseFloat(st.opacity) : 1;
        node.op = Number.isFinite(op) ? op : 1;
        node.hidden = st.display === "none";
        if (node.t === 1) {
          const s = node;
          if (st.fill != null)
            s.fill = st.fill === "none" ? null : { color: st.fill };
          if (st.stroke != null)
            s.stroke = st.stroke === "none" ? null : { color: st.stroke };
        }
      }
      if (attr && GEOM_ATTRS.has(attr) && node.t === 1) {
        const fresh = compileElements([el]).kids[0];
        if (fresh && fresh.t === 1) {
          node.path = fresh.path;
          node.box = fresh.box;
        }
      }
    }
    reconcile(el, plane) {
      const g = this.nodeOf.get(el);
      if (!g || g.t !== 0)
        return;
      const kids = [];
      for (const c of Array.from(el.children)) {
        let n = this.nodeOf.get(c);
        if (!n) {
          n = compileElements([c], this.models.find((m) => m.contains(el)) || null, { map: this.nodeOf }, inheritedStyle(c, null)).kids[0];
          c.querySelectorAll("*").forEach((d) => this.planeOf.set(d, plane));
          this.planeOf.set(c, plane);
        }
        if (n)
          kids.push(n);
      }
      g.kids = kids;
      this.invalidate();
    }
    setResolution(res) {
      this.res = res;
      for (const p of this.planes)
        p.setResolution(res);
    }
    view = [0, 0, 0, 0];
    setView(x, y, w, h) {
      this.view = [x, y, w, h];
      for (const p of this.planes)
        p.remeasure();
    }
    release() {
      this.res = 0;
      for (const p of this.planes)
        p.release();
    }
    remeasure() {
      for (const p of this.planes)
        p.remeasure();
    }
    flush() {
      this.apply(this.observer.takeRecords());
      if (!this.res)
        return 0;
      let n = 0;
      for (const p of this.planes) {
        p.fit();
        if (!p.needsDraw())
          continue;
        p.draw(this.stats);
        n++;
      }
      return n;
    }
    themeChanged() {
      this.col.setTheme(this.root.getAttribute("data-theme"));
      for (const p of this.planes)
        p.dirty = true;
    }
    get pixels() {
      return this.planes.reduce((a, p) => a + p.pixels, 0);
    }
    destroy() {
      this.observer.disconnect();
      this.domObserver.disconnect();
    }
  }
  function sceneOf(root) {
    return root?.__scene;
  }

  // packages/stage/src/dom/refs.ts
  function $q(root, sel) {
    const s = sceneOf(root);
    return s ? s.q(sel) : root.querySelector(sel);
  }
  function $qa(root, sel) {
    const s = sceneOf(root);
    return s ? s.qa(sel) : Array.prototype.slice.call(root.querySelectorAll(sel));
  }
  function $l(root, n) {
    return $q(root, '[data-l="' + n + '"]');
  }
  function $all(root, sel) {
    return $qa(root, sel);
  }
  function setT(el, o) {
    if (!el)
      return;
    let t = "";
    if (o.x || o.y)
      t += "translate3d(" + nf(o.x || 0) + "px," + nf(o.y || 0) + "px,0) ";
    if (o.s != null && o.s !== 1)
      t += "scale(" + Math.round(o.s * 1000) / 1000 + ") ";
    if (o.r)
      t += "rotate(" + nf(o.r) + "deg) ";
    el.style.transform = t || "none";
    if (o.o != null)
      el.style.opacity = Math.round(o.o * 1000) / 1000;
    if (o.clip != null)
      el.style.clipPath = o.clip;
  }
  function boxWidth(el, fallback) {
    const fontsReady = typeof document === "undefined" || !document.fonts || document.fonts.status === "loaded";
    if (el.__bw && (el.__bwFonts || !fontsReady))
      return el.__bw;
    const w = el.offsetWidth;
    if (w) {
      el.__bw = w;
      el.__bwFonts = fontsReady;
    }
    return w || fallback;
  }
  var layoutEpoch = 0;
  function bumpLayout() {
    layoutEpoch++;
  }

  // packages/stage/src/director/stops.ts
  var CHAPTERS = [
    { n: "01", id: "arrival", label: "Arrival" },
    { n: "02", id: "new-people", label: "New people" },
    { n: "03", id: "senior", label: "The senior" },
    { n: "04", id: "connect", label: "Connect" },
    { n: "05", id: "explore", label: "Explore" },
    { n: "06", id: "events", label: "Events" },
    { n: "07", id: "belong", label: "Belong" },
    { n: "08", id: "memories", label: "Memories" },
    { n: "09", id: "stories", label: "Stories" }
  ];
  var STOPS = [
    { id: "hero", ch: 0, w: "gate", p: 0, beat: "01", label: "New here?" },
    { id: "campus", ch: 0, w: "quad", p: 0.04, beat: "02", label: "Inside the gate" },
    { id: "new-people", ch: 1, w: "quad", p: 0.282, beat: "03", label: "New people. New place. New everything." },
    { id: "senior", ch: 2, w: "quad", p: 0.47, beat: "04", label: "Someone has to break the ice." },
    { id: "welcome", ch: 2, w: "quad", p: 0.578, beat: "04", label: "A senior shows him the way." },
    { id: "connect", ch: 3, w: "quad", p: 0.86, beat: "05", label: "Connect." },
    { id: "explore", ch: 4, w: "fest", p: 0.12, beat: "06", label: "Explore." },
    { id: "events", ch: 5, w: "fest", p: 0.5, beat: "07–08", label: "What's happening?" },
    { id: "belong", ch: 6, w: "steps", p: 0.245, beat: "09", label: "Belong." },
    { id: "memories", ch: 7, w: "steps", p: 0.44, beat: "10", label: "Moments don't disappear." },
    { id: "community", ch: 7, w: "steps", p: 0.61, beat: "11", label: "One community." },
    { id: "strangers", ch: 8, w: "steps", p: 0.8, beat: "12", label: "You came as strangers." },
    { id: "stories", ch: 8, w: "steps", p: 1, beat: "13", label: "You leave with stories. Someone saves you a seat." }
  ];
  var TRANSITIONS = [
    { kind: "performance", lead: "Character", seg: [["gate", 0, 1, 2900, "linear"], ["quad", 0, 0.04, 320, "out"]] },
    { kind: "character", lead: "Type", seg: [["quad", 0.04, 0.282, 2000, "linear"]] },
    { kind: "performance", lead: "Character", seg: [["quad", 0.282, 0.33, 420, "out"], ["hold", 160], ["quad", 0.33, 0.47, 3100, "linear"]] },
    { kind: "performance", lead: "Character", seg: [["quad", 0.47, 0.578, 2600, "linear"]] },
    { kind: "performance", lead: "Character", seg: [["quad", 0.578, 0.86, 3000, "linear"]] },
    { kind: "cinematic", lead: "Environment", seg: [["quad", 0.86, 1, 760, "in"], ["fest", 0, 0.12, 1300, "out"]] },
    { kind: "cinematic", lead: "Graphic", seg: [["fest", 0.12, 0.5, 2200, "inOut"]] },
    { kind: "performance", lead: "Character", seg: [["fest", 0.5, 1, 700, "in"], ["steps", 0, 0.245, 2800, "linear"]] },
    { kind: "performance", lead: "Character", seg: [["steps", 0.245, 0.44, 2400, "linear"]] },
    { kind: "character", lead: "Character", seg: [["steps", 0.44, 0.61, 2000, "linear"]] },
    { kind: "performance", lead: "Character", seg: [["steps", 0.61, 0.8, 2800, "linear"]] },
    { kind: "finale", lead: "Character", seg: [["steps", 0.8, 0.945, 2400, "linear"], ["steps", 0.945, 1, 900, "out"]] }
  ];
  var INPUT = { wheelThreshold: 36, burstGap: 200, settleQuiet: 220, minSettle: 160, risingAfter: 380, risingRatio: 2.2, risingMin: 24, swipe: 48, flickDist: 24, flickSpeed: 0.45, reverseSpeed: 0.6, cutOut: 300, cutIn: 380, fadeOut: 160, fadeIn: 220, carouselQuiet: 320 };
  var ANCHORS = { top: "hero", about: "senior", events: "events", media: "memories", community: "community", join: "stories" };
  function stopIndex(id) {
    for (let i = 0;i < STOPS.length; i++)
      if (STOPS[i].id === id)
        return i;
    return -1;
  }
  function chapterStop(ch) {
    for (let i = 0;i < STOPS.length; i++)
      if (STOPS[i].ch === ch)
        return i;
    return 0;
  }
  function transitionSegs(from, to) {
    const fwd = to > from, tr = TRANSITIONS[Math.min(from, to)], out = [];
    let last = null;
    tr.seg.forEach(function(s) {
      if (s[0] === "hold") {
        if (last)
          out.push({ w: last.w, a: last.b, b: last.b, d: s[1], e: "linear", hold: true });
        return;
      }
      const sg = { w: s[0], a: s[1], b: s[2], d: s[3], e: s[4] };
      last = sg;
      out.push(sg);
    });
    if (fwd)
      return out;
    const mirror = { in: "out", out: "in", inOut: "inOut", linear: "linear" };
    return out.filter(function(s) {
      return !s.hold;
    }).reverse().map(function(s) {
      return { w: s.w, a: s.b, b: s.a, d: Math.round(s.d * INPUT.reverseSpeed), e: mirror[s.e] || "inOut" };
    });
  }

  // packages/stage/src/runtime/ticker.ts
  var subs = [];
  var raf = 0;
  var requested = false;
  var running = false;
  var lastNow = 0;
  function loop(now) {
    raf = 0;
    requested = false;
    lastNow = now;
    running = true;
    let keep = false;
    for (const s of subs.slice()) {
      if (!s.on)
        continue;
      try {
        if (s.fn(now) !== false)
          keep = true;
      } catch (e) {
        console.error("[stage] frame job failed", e);
      }
    }
    running = false;
    if (keep || requested)
      schedule();
  }
  function schedule() {
    if (!raf)
      raf = requestAnimationFrame(loop);
  }
  var ticker = {
    add(fn, prio = 0) {
      const s = { fn, prio, on: true };
      subs.push(s);
      subs.sort((a, b) => a.prio - b.prio);
      schedule();
      return () => {
        s.on = false;
        const i = subs.indexOf(s);
        if (i >= 0)
          subs.splice(i, 1);
      };
    },
    request() {
      requested = true;
      if (!running)
        schedule();
    },
    get now() {
      return lastNow || performance.now();
    }
  };
  var PRIO = { timeline: 0, cut: 1, life: 5, cards: 6, render: 10, governor: 20 };

  // packages/stage/src/director/timeline.ts
  var EASE = {
    linear: function(t) {
      return t;
    },
    in: function(t) {
      return 1 - Math.cos(t * Math.PI / 2);
    },
    out: function(t) {
      return 1 - Math.pow(1 - t, 3);
    },
    inOut: function(t) {
      return (1 - Math.cos(t * Math.PI)) / 2;
    }
  };
  function Timeline(segs, draw, done) {
    let total = 0;
    segs.forEach(function(s) {
      total += s.d;
    });
    let t0 = 0, over = false, off = null;
    function frame(now) {
      if (over)
        return false;
      if (!t0)
        t0 = now;
      const t = now - t0;
      if (t >= total) {
        finish();
        return false;
      }
      for (let i = 0, acc = 0;i < segs.length; i++) {
        const s = segs[i];
        if (t < acc + s.d) {
          draw(s.w, lerp(s.a, s.b, (EASE[s.e] || EASE.inOut)(clamp((t - acc) / s.d, 0, 1))), t);
          break;
        }
        acc += s.d;
      }
      return true;
    }
    function stop() {
      if (off) {
        off();
        off = null;
      }
    }
    function finish() {
      if (over)
        return;
      over = true;
      stop();
      const z = segs[segs.length - 1];
      draw(z.w, z.b, total);
      if (done)
        done();
    }
    const self = {
      duration: total,
      play: function() {
        off = ticker.add(frame, PRIO.timeline);
        return self;
      },
      complete: finish,
      kill: function() {
        over = true;
        stop();
      }
    };
    return self;
  }

  // packages/stage/src/scene/markup.ts
  function L2(name, depth, inner, style) {
    return '<div class="rb-layer rb-l-' + depth + '" data-l="' + name + '"' + (style ? ' style="' + style + '"' : "") + ">" + inner + "</div>";
  }
  function svgL(w, h, inner) {
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + inner + "</svg>";
  }
  function gridLines(w, m) {
    let margin = m ? 20 : 80, cols = m ? 4 : 12, gut = m ? 16 : 24, cw = (w - margin * 2 - gut * (cols - 1)) / cols, out = "";
    for (let i = 0;i <= cols; i++)
      out += '<i style="left:' + nf(margin + i * (cw + gut) - (i === cols ? gut : 0)) + 'px"></i>';
    return '<div class="rb-grid" aria-hidden="true">' + out + "</div>";
  }
  function typeBlock(lines, cls, style, attrs) {
    return '<h2 class="rb-type ' + cls + '"' + (style ? ' style="' + style + '"' : "") + (attrs || "") + ">" + lines.map(function(l, i) {
      return '<span class="rb-line"><span data-line="' + i + '">' + l + "</span></span>";
    }).join("") + "</h2>";
  }
  function abs(x, y, inner, extra) {
    return '<div class="rb-abs" style="left:' + x + "px;top:" + y + "px;" + (extra || "") + '">' + inner + "</div>";
  }
  function blob(x, y, r, c, op) {
    return '<div class="rb-blob" style="left:' + (x - r) + "px;top:" + (y - r) + "px;width:" + 2 * r + "px;height:" + 2 * r + "px;background:" + col(c) + ";opacity:" + (op == null ? 0.5 : op) + '"></div>';
  }
  function actor(name, x, y, inner, extra) {
    return '<g data-a="' + name + '" transform="translate(' + nf(x) + "," + nf(y) + ')"' + (extra || "") + ">" + inner + "</g>";
  }
  function place(root, name, x, y, s, o) {
    const g = $q(root, '[data-a="' + name + '"]');
    if (!g)
      return;
    g.setAttribute("transform", "translate(" + nf(x) + "," + nf(y) + ")" + (s != null && s !== 1 ? " scale(" + Math.round(s * 1000) / 1000 + ")" : ""));
    if (o != null)
      g.style.opacity = Math.round(o * 1000) / 1000;
  }

  // packages/stage/src/worlds/lengths.ts
  var WORLD_LEN = { gate: 2.4, quad: 4.2, fest: 5.8, steps: 6.6 };
  var WORLD_THEME = { gate: "light", quad: "light", fest: "dark", steps: "light" };

  // packages/stage/src/puppets/dance.ts
  function cardPerformers(root) {
    const list = [];
    $all(root, "[data-loop]").forEach(function(g) {
      const pe = g.querySelector("[data-pup]");
      if (!pe || !puppetFor(pe))
        return;
      const d = function(k, def) {
        const v = g.getAttribute("data-" + k);
        return v == null ? def : +v;
      };
      list.push({
        g,
        pup: puppetFor(pe),
        kind: g.getAttribute("data-loop"),
        A: cardPose(g.getAttribute("data-pa") || "stand"),
        B: cardPose(g.getAttribute("data-pb") || "stand"),
        i: d("i", 0),
        x: d("x", 0),
        y: d("y", 0),
        s: d("s", 1),
        f: d("f", 1),
        n: d("n", 3),
        cx: d("cx", 0),
        cy: d("cy", 0),
        rx: d("rx", 0),
        ry: d("ry", 0),
        ring: g.parentNode
      });
    });
    return function(now) {
      const beat = 540;
      list.forEach(function(q) {
        const ph = now / beat + q.i * 0.33, t = ph % 2, e = EASES.inOut(t < 1 ? t : 2 - t), hop = Math.abs(Math.sin(Math.PI * now / beat + q.i));
        let P = lerpPose(q.A, q.B, e, false);
        if (q.kind === "garba") {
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
      const rings = [];
      list.forEach(function(q) {
        if (q.kind === "garba" && rings.indexOf(q.ring) < 0)
          rings.push(q.ring);
      });
      rings.forEach(function(rg) {
        list.filter(function(q) {
          return q.ring === rg;
        }).sort(function(a, b) {
          return a.depth - b.depth;
        }).forEach(function(q) {
          rg.appendChild(q.g);
        });
      });
    };
  }

  // packages/stage/src/puppets/puppet.ts
  function pups(root) {
    return root.__pups || {};
  }

  // packages/stage/src/puppets/perform.ts
  function perform(root, id, ch, tr, p, o) {
    o = o || {};
    const pp = pups(root)[id];
    if (!pp)
      return null;
    const A = act(ch, tr, p), Lg = act(ch, tr, p - (o.lag || 0.008));
    let P = A.P, a0 = P.a || [[0, 0], [0, 0]], a1 = Lg.P.a || [[0, 0], [0, 0]];
    const dl = (Lg.P.lean || 0) - (P.lean || 0), da = a1[1][0] - a0[1][0], dx = (A.x - Lg.x) * A.f / Math.max(0.1, A.s), dy = (Lg.P.shrug || 0) - (P.shrug || 0);
    P = withP(P, { packRot: (P.packRot || 0) + clamp(dl * 1.6 - dx * 0.06 + dy * 0.8, -10, 10), lanyard: (P.lanyard || 0) + clamp(dl * 1.4 + da * 0.07 - dx * 0.05, -12, 12) });
    pp.place(A.x + (o.dx || 0), A.y + (o.dy || 0), A.s * (o.sMul || 1), A.f, A.o * (o.oMul == null ? 1 : o.oMul));
    pp.glanceTo = A.glance == null ? null : A.glance;
    pp.idle = A.idle || null;
    pp.pose(P, o.ro);
    pp.actName = A.act || null;
    return A;
  }
  function walkerAt(root, id, ch, x, y, s, f, o, dist, wo) {
    const pp = pups(root)[id];
    if (!pp)
      return;
    pp.place(x, y, s, f, o);
    if (o <= 0)
      return;
    wo = wo || {};
    const cy = wo.back ? 92 : walkCycle(ch, wo.slump || 0), P = (wo.back ? backWalkAt : walkAt)(ch, (wo.phase || 0) + dist / cy, { slump: wo.slump || 0 });
    if (wo.look != null)
      P.look = wo.look;
    pp.pose(P, wo.ro);
  }

  // packages/stage/src/fx/environment.ts
  function revealLines(root, sel, p, a, b, stagger) {
    const els = $all(root, sel + " [data-line]");
    els.forEach(function(el, i) {
      const t = eo(seg(p, a + i * (stagger || 0.06), b + i * (stagger || 0.06)));
      el.style.transform = "translate3d(0," + nf((1 - t) * 110) + "%,0)";
    });
  }
  function rustle(root, sel, walkers, shift, p) {
    const bs = root.__bushes || (root.__bushes = $all(root, sel || "[data-bush]").map(function(e) {
      return { el: e, x: +(e.getAttribute("data-bush") || 0), t: "" };
    }));
    bs.forEach(function(b) {
      let sx = b.x - (shift || 0), k = 0;
      walkers.forEach(function(w) {
        if (w && w.walk)
          k += Math.exp(-Math.abs(w.x - sx) / 60);
      });
      const r = k > 0.02 ? 5 * Math.min(1, k) * Math.sin(p * 900 + b.x * 0.05) : 0, t = r ? "rotate(" + nf(r) + ") skewX(" + nf(r * 0.6) + ")" : "";
      if (t !== b.t) {
        b.t = t;
        b.el.setAttribute("transform", t);
      }
    });
  }
  function lampsOn(root, p, t0, span, shift, W) {
    $all(root, "[data-lx]").forEach(function(l) {
      const g = l.querySelector("[data-glow]");
      if (!g)
        return;
      const sx = clamp((+(l.getAttribute("data-lx") || 0) - (shift || 0)) / W, 0, 1), a = seg(p, t0 + sx * span, t0 + sx * span + 0.014);
      g.style.opacity = String(a >= 1 ? 1 : a <= 0 ? 0 : [0.15, 0.7, 0.25, 0.9, 1][Math.floor(a * 5)]);
    });
  }

  // packages/stage/src/dom/dissolve.ts
  function setDissolve(root, sel, p) {
    const host = $q(root, sel);
    if (!host)
      return;
    if (host.__p === p)
      return;
    host.__p = p;
    const sc = sceneOf(root);
    if (sc && sc.dissolve(host, p))
      return;
    const rs = host.querySelectorAll("rect[data-t]");
    for (let i = 0;i < rs.length; i++) {
      const r = rs[i];
      r.style.opacity = +(r.getAttribute("data-t") || 0) < p ? "1" : "0";
    }
  }

  // packages/stage/src/worlds/fest.ts
  function worldFest(m) {
    const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, hz = m ? 560 : 600, S = m ? 1.22 : 2.1;
    const PX = m ? { fr: 120, sn: 250 } : { fr: 700, sn: 840 };
    const OB = m ? [272, 330] : [1080, 380];
    let far = "";
    for (let i = 0;i < 7; i++) {
      const tx = (m ? 40 : 120) + i * (m ? 260 : 520), th = (m ? 90 : 150) * [1, 0.8, 1.15, 0.9, 1.05, 0.85, 1][i];
      far += path("M" + tx + "," + hz + "L" + (tx + th * 0.8) + "," + (hz - th) + "L" + (tx + th * 1.6) + "," + hz + "Z", i % 2 ? "forest-700" : "forest-600") + star4(tx + th * 0.8, hz - th - 8, m ? 5 : 8, "mustard-500") + rect(tx + th * 0.6, hz - th * 0.45, th * 0.4, th * 0.45, 0, "forest-950", "opacity:.5");
    }
    far += rect(m ? 520 : 1700, hz - (m ? 150 : 240), m ? 220 : 420, m ? 150 : 240, 0, "forest-600") + rect((m ? 520 : 1700) + 10, hz - (m ? 140 : 226), m ? 200 : 400, m ? 110 : 180, 0, "forest-700") + rect(m ? 510 : 1690, hz - (m ? 30 : 46), m ? 240 : 440, m ? 10 : 16, 2, "terracotta-500") + stringLights(m ? 520 : 1700, hz - (m ? 150 : 240), m ? 740 : 2120, hz - (m ? 150 : 240), m ? 12 : 20, m ? 8 : 12);
    far += stringLights(-20, m ? 120 : 150, m ? 700 : 2600, m ? 110 : 130, m ? 30 : 50, m ? 14 : 40);
    const path0 = '<g data-l="dash"><path d="M-80,' + (gy + 8) + "L" + (W + 80) + "," + (gy + 8) + '"' + ST("mustard-500", m ? 2.4 : 3.4, "stroke-dasharray:" + (m ? "12 14" : "18 22")) + "/></g>";
    const SY = gy - (m ? 6 : 12), SS = S * 0.96;
    const fr = puppetSVG("fr", "fresher", { views: ["side", "three", "front"], x: PX.fr, y: gy, s: S });
    const sn = puppetSVG("sn", "senior", { views: ["side", "three", "front"], x: PX.sn, y: SY, s: SS });
    const GM = [m ? 330 : 1240, gy - (m ? 30 : 50), S * 0.72];
    const gamer = puppetSVG("gm", "gamer", { views: ["three", "front"], x: GM[0], y: GM[1], s: GM[2] });
    const MUS = m ? 2.2 : 3.6, muse = walkerSVG("mu", "muse", { s: MUS, y: H + (m ? 90 : 190) });
    const CA = m ? 260 : 520, CB = m ? 160 : 300;
    function camF(p) {
      return CA * EASES.cruiseOut(seg(p, 0, 0.1)) + CB * ease(seg(p, 0.13, 0.38));
    }
    function walkG(p) {
      return CA * EASES.cruiseOut(seg(p, 0, 0.1));
    }
    const FR = [
      { p: 0, x: PX.fr, y: gy, s: S, f: 1, pose: "f-walk-open", walk: { enter: true, ground: walkG, phase: 0.6, looks: [[0, 0], [0.05, 0], [0.075, -0.15]], head: [[0, 0], [0.06, 0], [0.085, -8]] } },
      { p: 0.1, x: PX.fr, pose: "f-look-up", face: "curious", ease: "cruiseOut" },
      { p: 0.12, pose: "f-look-up", head: -2, glance: 0.2 },
      { p: 0.16, pose: "f-look-up", face: "grin" },
      { p: 0.185, pose: "f-startle", f: 1, face: "unsure", ease: "antic" },
      { p: 0.215, pose: "f-laugh", face: "laugh", ease: "back" },
      { p: 0.26, pose: "f-laugh", look: 0.1 },
      { p: 0.285, pose: "f-wave-shy", look: 0, face: "grin", ease: "out" },
      { p: 0.33, pose: "f-arc-4", ease: "inOut" }
    ];
    const SN = [
      { p: 0, x: PX.sn, y: SY, s: SS, f: 1, pose: "s-walk-on", walk: { enter: true, ground: walkG, phase: 0.1, looks: [[0, -0.5], [0.04, -0.5], [0.07, 0]] } },
      { p: 0.1, x: PX.sn, pose: "s-stop", face: "easy", ease: "cruiseOut" },
      { p: 0.112, pose: "s-hey-antic", ease: "inOut" },
      { p: 0.12, pose: "s-point-up", face: "talk", glance: -0.3 },
      { p: 0.165, pose: "s-weight", face: "grin", ease: "inOut" },
      { p: 0.2, pose: "s-weight", face: "laugh" },
      { p: 0.27, pose: "s-weight", face: "grin" },
      { p: 0.29, pose: "s-hey", ease: "back" },
      { p: 0.33, pose: "s-you-new", ease: "inOut" }
    ];
    const GMK = [
      { p: 0, s: GM[2], f: -1, pose: "g-phone" },
      { p: 0.275, pose: "g-phone" },
      { p: 0.29, pose: "g-wave-far", face: "grin", ease: "back" },
      { p: 0.34, pose: "g-cheer", ease: "inOut" }
    ];
    const mic = '<g data-ob="mic"><g data-l="swing">' + pline([[0, -OB[1] - 40], [0, -40]], "forest-950", m ? 2 : 3) + prop("mic", { x: 0, y: 0, s: m ? 1.4 : 2.6 }) + "</g></g>";
    const tik = '<g data-ob="ticket" style="opacity:0">' + prop("ticket", { x: 0, y: 0, s: m ? 1.6 : 3 }) + "</g>";
    const ctl = '<g data-ob="ctl" style="opacity:0">' + prop("controller", { x: 0, y: 0, s: m ? 1.6 : 3 }) + "</g>";
    const cam = '<g data-ob="cam" style="opacity:0">' + prop("camera", { x: 0, y: 0, s: m ? 1.6 : 3 }) + "</g>";
    const clouds = [0, 1, 2, 3].map(function(q) {
      return '<g data-pc="' + q + '" style="opacity:0">' + pxCloud(0, 0, m ? 60 : 110, [["mustard-500", "cream-50", "mustard-300"], ["terracotta-300", "cream-50", "mustard-300"], ["forest-400", "cloth-sage", "mustard-300"], ["cream-50", "mustard-500", "terracotta-300"]][q], 50 + q, m ? 18 : 30) + "</g>";
    }).join("");
    const morph = actor("ob", OB[0], OB[1], mic + tik + ctl + cam + clouds);
    const sticks = '<g data-l="dandiya" style="opacity:0"><g data-l="dl">' + grp("scale(" + (m ? 5 : 11) + ")", dandiyaStick()) + '</g><g data-l="dr">' + grp("scale(" + (m ? 5 : 11) + ")", dandiyaStick()) + "</g></g>";
    const ck = m ? 1 : 0.84;
    const carousel = '<div data-l="car" style="position:absolute;left:0;top:' + (m ? 214 : 236) + "px;width:" + nf(W / ck) + "px;transform:scale(" + ck + ');transform-origin:0 0">' + EventCarousel({ size: m ? "m" : "d", events: EVENTS.concat(ARCHIVE), live: true }) + "</div>";
    const chead = m ? abs(20, 100, typeBlock(["WHAT'S", "HAPPENING?"], "display-lg-m", "font-size:46px", ' data-l="ch"')) : abs(80, 118, SectionHeader({ index: "06", label: "What's happening", total: "09" }), 'width:1280px" data-l="chh') + abs(76, 146, typeBlock(["WHAT'S HAPPENING?"], "display-md", "", ' data-l="ch"')) + abs(1010, 150, '<p class="body-lg rb-body" data-l="cb" style="width:350px">Pick a night. Registration is one Google Form away.</p><p class="rb-serif serif-aside" style="margin-top:8px;color:var(--mustard-300)">Bring a friend. Or make one there.</p>');
    const head = m ? "" : abs(80, 118, SectionHeader({ index: "05", label: "Explore", total: "09" }), 'width:1280px" data-l="h6');
    const etype = abs(m ? 16 : 66, m ? 330 : 446, typeBlock(["EXPLORE."], m ? "display-xl-m" : "display-xl", m ? "font-size:68px" : "font-size:236px", ' data-l="tw"'));
    const copy = m ? abs(20, 226, '<p class="body-sm rb-body" data-l="ec" style="width:250px">Music, games, garba, stages, late-night jams. Rubaru puts them on your path.</p>') : abs(1110, 176, '<p class="body-lg rb-body" data-l="ec" style="width:250px">Music, games, garba, stages, late-night jams. Rubaru puts them on your path.</p>');
    const out = puppetSVG("out", "fresher", { views: ["side"], s: S });
    const html = L2("sky", "sky", svgL(W, H, nightSky(m))) + L2("far", "world", svgL(W, H, far)) + L2("path", "world", svgL(W, H, path0), "z-index:12") + L2("crowd", "crowd", svgL(W, H, gamer)) + L2("hero", "hero", svgL(W, H, sn + fr)) + L2("fgw", "fg", svgL(W, H, muse), "z-index:39") + L2("type", "fg", etype + head + copy, "z-index:28") + L2("obj", "fg", svgL(W, H, morph + sticks), "z-index:38") + L2("ui", "ui", chead + carousel) + L2("wash", "top", svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, "cream-100", 8)), "z-index:58;pointer-events:none") + L2("out", "top", svgL(W, H, out), "z-index:60");
    const geo = { key: "", rects: [], vc: -1 };
    function geoFresh(r) {
      const tr = $q(r, ".rb-carousel-track");
      if (tr && !tr.__rbGeo) {
        tr.__rbGeo = 1;
        tr.addEventListener("scroll", function() {
          geo.key = "";
        }, { passive: true });
      }
      if (geo.key !== "k" + layoutEpoch) {
        geo.key = "k" + layoutEpoch;
        geo.rects = [];
        geo.vc = -1;
      }
    }
    function cardRect(r, i) {
      geoFresh(r);
      return geo.rects[i] || (geo.rects[i] = measureCard(r, i));
    }
    function viewCard(r) {
      geoFresh(r);
      if (geo.vc < 0)
        geo.vc = measureView(r);
      return geo.vc;
    }
    function measureCard(r, i) {
      const cards = $qa(r, ".rb-ecard"), c = cards[i];
      if (!c)
        return [0, 0, W, H];
      const rr = r.getBoundingClientRect(), k = rr.width / W || 1, b = c.getBoundingClientRect();
      return [(b.left - rr.left) / k, (b.top - rr.top) / k, b.width / k, b.height / k];
    }
    function measureView(r) {
      const tr = $q(r, ".rb-carousel-track");
      if (!tr)
        return 0;
      const c0 = tr.querySelector(".rb-ecard"), stepW = (c0 ? c0.offsetWidth : 520) + (m ? 14 : 24);
      return clamp(Math.round(tr.scrollLeft / stepW), 0, tr.querySelectorAll(".rb-ecard").length - 1);
    }
    return {
      name: "fest",
      theme: "dark",
      len: WORLD_LEN.fest * (m ? 0.85 : 1),
      w: W,
      h: H,
      html,
      beats: [["06", "Explore", 0, 0.4], ["07", "Events", 0.4, 0.52], ["08", "Out of the card", 0.52, 1]],
      update: function(r, p) {
        const camx = camF(p);
        if (!r.__liveCards) {
          r.__liveCards = cardPerformers(r);
          r.__liveCards(0);
        }
        setT($l(r, "far"), { x: -0.35 * camx, o: seg(p, 0.005, 0.07) * (1 - 0.5 * seg(p, 0.36, 0.42)) });
        const dash = $q(r, '[data-l="dash"]');
        if (dash)
          dash.setAttribute("transform", "translate(" + nf(-(camx % (m ? 26 : 40))) + ",0)");
        setT($l(r, "path"), { o: 1 - seg(p, 0.36, 0.42) });
        perform(r, "fr", "fresher", FR, p);
        perform(r, "sn", "senior", SN, p);
        setT($l(r, "hero"), { o: 1 - seg(p, 0.33, 0.37) });
        const mt = seg(p, 0.135, 0.255), mx = lerp(m ? -120 : -260, m ? 520 : 1720, mt);
        walkerAt(r, "mu", "muse", mx, H + (m ? 90 : 190), MUS, 1, mt > 0 && mt < 1 ? 1 : 0, (mx + 260) / MUS * 0.5, { phase: 0.3, look: -0.4 });
        revealLines(r, '[data-l="tw"]', p, 0.03, 0.1, 0);
        setT($l(r, "type"), { x: -(m ? 80 : 240) * seg(p, 0.1, 0.36), o: 1 - seg(p, 0.3, 0.36) });
        const ob = function(n) {
          return $q(r, '[data-ob="' + n + '"]');
        }, pc = function(q) {
          return $q(r, '[data-pc="' + q + '"]');
        };
        const vis = function(el, on) {
          if (el)
            el.style.opacity = on ? 1 : 0;
        };
        const micT = seg(p, 0.04, 0.13), sw = $q(r, '[data-l="swing"]');
        if (sw) {
          sw.setAttribute("transform", "translate(0," + nf(-(m ? 400 : 520) * (1 - eo(seg(p, 0.04, 0.08)))) + ") rotate(" + nf(Math.sin(micT * 9) * 18 * (1 - micT * 0.7)) + " 0 " + nf(-OB[1] - 40) + ")");
        }
        vis(ob("mic"), p >= 0.04 && p < 0.13);
        [[0.13, 0.16], [0.23, 0.26], [0.31, 0.33], [0.345, 0.39]].forEach(function(w, q) {
          const t = seg(p, w[0], w[1]), e = pc(q);
          if (!e)
            return;
          const on = p >= w[0] && p < w[1], tq = stepQ(t, 6), sc = q === 3 ? lerp(1.3, 2.2, tq) : 1 + 0.5 * Math.sin(tq * Math.PI);
          e.style.opacity = on ? 1 - 0.4 * Math.abs(tq - 0.5) : 0;
          if (q === 3) {
            const c0 = cardRect(r, 0);
            e.setAttribute("transform", "translate(" + nf((c0[0] + c0[2] / 2 - OB[0]) * ease(t)) + "," + nf((c0[1] + c0[3] / 2 - OB[1]) * ease(t)) + ") scale(" + nf(sc) + ")");
          } else
            e.setAttribute("transform", "scale(" + nf(sc) + ")");
        });
        const tkT = seg(p, 0.16, 0.23);
        vis(ob("ticket"), p >= 0.16 && p < 0.23);
        const tke = ob("ticket");
        if (tke)
          tke.setAttribute("transform", "translate(" + nf((m ? 60 : 160) - (m ? 120 : 340) * tkT) + "," + nf(-30 * Math.sin(tkT * 3)) + ") rotate(" + nf(-30 + 420 * tkT) + ")");
        const ctT = seg(p, 0.26, 0.31);
        vis(ob("ctl"), p >= 0.26 && p < 0.31);
        const cte = ob("ctl");
        if (cte)
          cte.setAttribute("transform", "translate(" + nf(lerp(0, m ? 20 : 90, ctT)) + "," + nf(lerp(0, m ? 160 : 220, ctT)) + ") scale(" + nf(lerp(1, 0.25, ease(ctT))) + ") rotate(" + nf(12 * ctT) + ")");
        vis(ob("cam"), p >= 0.33 && p < 0.345);
        place(r, "ob", OB[0], OB[1], 1, p < 0.39 ? 1 : 0);
        const dT = seg(p, 0.19, 0.235), dg = $q(r, '[data-l="dandiya"]');
        if (dg) {
          dg.style.opacity = dT > 0 && dT < 1 ? 1 : 0;
          const dl = $q(r, '[data-l="dl"]'), dr = $q(r, '[data-l="dr"]');
          if (dl)
            dl.setAttribute("transform", "translate(" + nf(lerp(-W * 0.3, W * 1.2, dT)) + "," + nf(H * 0.62) + ") rotate(" + nf(lerp(-70, 50, dT)) + ")");
          if (dr)
            dr.setAttribute("transform", "translate(" + nf(lerp(W * 1.3, -W * 0.2, dT)) + "," + nf(H * 0.55) + ") rotate(" + nf(lerp(70, -50, dT)) + ")");
        }
        perform(r, "gm", "gamer", GMK, p, { dx: GM[0], dy: GM[1] });
        const gmL = pups(r).gm;
        if (gmL)
          gmL.place(GM[0], GM[1], GM[2], -1, seg(p, 0.25, 0.28) * (1 - seg(p, 0.34, 0.38)));
        setT($l(r, "ec"), {});
        const ec = $q(r, '[data-l="ec"]');
        if (ec)
          ec.style.opacity = seg(p, 0.06, 0.1) * (1 - seg(p, 0.3, 0.34));
        const h6 = $q(r, '[data-l="h6"]');
        if (h6)
          h6.style.opacity = seg(p, 0.01, 0.05) * (1 - seg(p, 0.33, 0.37));
        const car = $q(r, '[data-l="car"]'), cards = $qa(r, ".rb-ecard"), cui = $q(r, ".rb-carousel-ui");
        const cIn = seg(p, 0.385, 0.41), live = p >= 0.49 && p <= 0.52, vc = viewCard(r);
        if (car) {
          car.style.opacity = cIn;
          car.style.visibility = cIn > 0 && p < 0.72 ? "visible" : "hidden";
          car.style.pointerEvents = live ? "auto" : "none";
        }
        for (let ci = 0;ci < cards.length; ci++) {
          const d = Math.min(ci, 3) * 0.012, ct = ci === 0 ? 1 : eo(seg(p, 0.4 + d, 0.445 + d));
          const op = p > 0.52 ? ci === vc ? 1 - seg(p, 0.66, 0.72) : 1 - seg(p, 0.52, 0.58) : ct;
          cards[ci].style.transform = ct >= 1 ? "" : "translateX(" + nf((1 - ct) * (m ? 160 : 280)) + "px)";
          cards[ci].style.opacity = op >= 1 ? "" : nf(op);
        }
        if (cui)
          cui.style.opacity = p > 0.52 ? nf(1 - seg(p, 0.52, 0.58)) : "";
        const chOut = 1 - seg(p, 0.52, 0.58);
        const ch = $q(r, '[data-l="ch"]');
        revealLines(r, '[data-l="ch"]', p, 0.4, 0.46, 0);
        if (ch)
          ch.style.opacity = chOut;
        const cb = $q(r, '[data-l="cb"]');
        if (cb)
          cb.parentNode.style.opacity = seg(p, 0.43, 0.48) * chOut;
        const chh = $q(r, '[data-l="chh"]');
        if (chh)
          chh.style.opacity = seg(p, 0.4, 0.44) * chOut;
        const outP = pups(r).out;
        if (p < 0.56) {
          if (outP)
            outP.place(0, 0, 1, 1, 0);
          setDissolve(r, '[data-l="wash"]', seg(p, 0.72, 1) * 1.02);
          return;
        }
        const rc = cardRect(r, vc), ox0 = rc[0] + rc[2] * 0.5, dir = PX.fr >= ox0 ? 1 : -1;
        const OUT = [
          { p: 0.56, x: ox0, y: rc[1] + rc[3] * 0.62, s: S * 0.45, f: dir, o: 1, pose: "f-walk-open", pack: "hand", walk: { dist: 3 * walkCycle("fresher", 0.3), slump: 0.3, exit: true, phase: 0.1 } },
          { p: 0.9, x: PX.fr, y: gy, s: S, ease: "cruiseIn" },
          { p: 0.91, pose: "f-walk-open", walk: { dist: 0.5 * walkCycle("fresher", 0.3), slump: 0.3, enter: true, exit: true, phase: 0.1 } },
          { p: 1, x: PX.fr + 0.0001, ease: "linear" }
        ];
        perform(r, "out", "fresher", OUT, p);
        setDissolve(r, '[data-l="wash"]', seg(p, 0.72, 1) * 1.02);
      }
    };
  }

  // packages/stage/src/worlds/gate.ts
  function worldGate(m) {
    const W = m ? 390 : 1440, H = m ? 844 : 900, c = campus(m), { cx, hz } = c;
    const hx = m ? 268 : 1150, hy = m ? 1050 : 1130, hs = m ? 2.55 : 4.2;
    const hero = puppetSVG("fr", "fresher", { views: ["back"], x: hx, y: hy, s: hs });
    const sky = (m ? "" : gridLines(W, m)) + blob(m ? 330 : 1260, m ? 300 : 190, m ? 70 : 130, "terracotta-300", 0.55) + svgL(W, H, '<g class="rb-drift">' + haloSVG(cx, 470, m ? 250 : 430, "mustard-500", 0.85) + "</g>" + ringsSVG(cx, 470, m ? [150, 205, 260] : [270, 350, 440], "line", 1) + star4(m ? 330 : 1340, m ? 380 : 330, m ? 8 : 12, "mustard-500"));
    const XS = [[m ? -60 : -120, m ? 700 : 735, m ? 1.05 : 1.55, 1, "stranger"], [m ? 460 : 1580, m ? 660 : 700, m ? 0.9 : 1.3, -1, "stranger3"], [m ? -90 : -260, m ? 640 : 672, m ? 0.75 : 1.05, 1, "stranger2"]];
    const cross = XS.map(function(q, i) {
      return walkerSVG("x" + i, q[4], { mono: "stranger", x: q[0], y: q[1], s: q[2] });
    }).join("");
    const FG = [
      { p: 0, x: hx, y: hy, s: hs, pose: "fb-idle", glance: 0.7 },
      { p: 0.05, pose: "fb-hitch", ease: "antic" },
      { p: 0.105, pose: "fb-settle", ease: "back" },
      { p: 0.15, pose: "fb-settle", look: -0.85, lookAt: 0.1 },
      { p: 0.185, look: -0.82 },
      { p: 0.225, look: 0.8 },
      { p: 0.255, look: 0.78 },
      { p: 0.295, pose: "fb-up", look: 0 },
      { p: 0.335, pose: "fb-shift", ease: "antic" },
      { p: 0.36, pose: "fb-up", walk: { back: true, dist: 5 * 46, phase: 0.75, slump: 0.72, exit: true } },
      { p: 0.95, x: cx + (m ? 8 : 26), y: hz + (m ? 132 : 205), s: hs * 0.33, pose: "stand-back", ease: "soft" }
    ];
    const head = m ? abs(20, 98, typeBlock(["NEW", "HERE?"], "display-hero-m")) + abs(20, 290, '<p class="meta rb-eyebrow">The freshers community · IIIT Kalyani</p>') + abs(20, 312, '<p class="body-sm rb-body" style="width:300px">That is where every story starts. Meet seniors, find your thing, find your people.</p>') : abs(80, 118, SectionHeader({ index: "01", label: "New here?", total: "09" }), "width:1280px") + abs(74, 168, typeBlock(["NEW", "HERE?"], "display-hero", "font-size:204px")) + abs(80, 528, '<p class="meta rb-eyebrow">Rubaru — the freshers community of IIIT Kalyani</p>') + abs(80, 554, '<p class="body-lg rb-body" style="width:470px">That is where every story starts. Rubaru is how freshers meet seniors and find their people.</p>');
    const ui = m ? abs(12, 760, '<div class="rb-glass rb-glass--strong" style="padding:10px;border-radius:var(--radius-glass-lg);width:366px">' + Button({ label: "Begin your journey", block: true, attrs: ' data-go="1"' }) + "</div>", "") + abs(20, 364, BrandLine({})) + abs(26, 402, Chip({ icon: "pin", label: "You are here", value: "Main gate", className: "rb-here" })) : abs(80, 690, '<div class="rb-ctas">' + Button({ label: "Begin your journey", attrs: ' data-go="1"' }) + Button({ label: "Explore Rubaru", variant: "outline", href: "#events" }) + "</div>") + abs(80, 836, BrandLine({})) + abs(450, 826, '<span class="rb-chip rb-glass"><span class="meta">Scroll to enter campus</span>' + icon("arrow-down", 14) + "</span>") + abs(cx - 112, 288, Chip({ icon: "pin", label: "You are here", value: "Main gate", className: "rb-here" }));
    const fg = m ? foliage(-60, H + 20, 0.9, { seed: 44 }) : foliage(-80, H + 40, 1.5, { seed: 44 }) + foliage(W - 40, H + 60, 1.2, { seed: 45, c: "forest-400", c2: "forest-200" });
    const html = L2("sky", "sky", sky) + L2("far", "world", svgL(W, H, c.far + c.back + '<g data-l="people">' + c.people + "</g>"), "transform-origin:" + cx + "px " + hz + "px") + L2("gateL", "world", svgL(W, H, c.gateL), "transform-origin:" + cx + "px " + (hz - 120) + "px") + L2("gateR", "world", svgL(W, H, c.gateR), "transform-origin:" + cx + "px " + (hz - 120) + "px") + L2("px", "world", svgL(W, H, pixelEdge(cx, 470, m ? 250 : 430, { cols: ["mustard-500", "mustard-300", "terracotta-300"], n: m ? 9 : 16, from: -52, to: -4, sizes: [8, 12, 16, 24], spread: m ? 40 : 70, seed: 21 }) + pixels(m ? 300 : 1250, m ? 520 : 560, m ? 80 : 160, m ? 60 : 80, { cols: ["forest-400", "forest-200"], n: m ? 4 : 7, sizes: [8, 12], seed: 4 })), "transform-origin:" + cx + "px 470px") + L2("cross", "crowd", svgL(W, H, cross)) + L2("type", "type", head) + L2("hero", "hero", svgL(W, H, hero)) + L2("fg", "fg", svgL(W, H, fg)) + L2("ui", "ui", ui) + L2("wash", "top", svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, "cream-100", 5)), "pointer-events:none");
    return {
      staticHooks: ['[data-l="people"]'],
      name: "gate",
      theme: "light",
      len: WORLD_LEN.gate * (m ? 0.85 : 1),
      w: W,
      h: H,
      html,
      beats: [["01", "New here?", 0, 0.26], ["02", "Enter campus", 0.26, 1]],
      update: function(r, p) {
        const push = ease(seg(p, 0.06, 0.3)), split = ease(seg(p, 0.3, 0.55)), walkT = seg(p, 0.36, 0.84), pass = ease(seg(p, 0.74, 1));
        setT($l(r, "far"), { s: 1 + 0.12 * push + 0.18 * split + 0.9 * pass });
        setT($l(r, "sky"), { s: 1 + 0.05 * push + 0.2 * pass, y: -20 * push });
        const sp = (m ? 80 : 220) * split + (m ? 400 : 900) * pass, gs = 1 + 0.1 * push + 0.35 * split + 1.4 * pass;
        setT($l(r, "gateL"), { x: -sp, s: gs });
        setT($l(r, "gateR"), { x: sp, s: gs });
        const tt = ease(seg(p, 0.1, 0.4));
        setT($l(r, "type"), { x: (m ? 120 : 420) * tt, o: 1 - seg(p, 0.28, 0.42) });
        setT($l(r, "ui"), { o: 1 - seg(p, 0.04, 0.16) });
        const uiL = $l(r, "ui");
        if (uiL)
          uiL.style.pointerEvents = p < 0.05 ? "" : "none";
        setT($l(r, "fg"), { x: -(m ? 60 : 160) * push - (m ? 200 : 500) * pass, y: (m ? 30 : 80) * pass, s: 1 + 0.4 * pass });
        perform(r, "fr", "fresher", FG, p, { sMul: 1 + 0.05 * push * (1 - walkT) });
        setT($l(r, "hero"), { o: 1 - seg(p, 0.86, 0.95) });
        for (let i = 0;i < 3; i++) {
          const ct = seg(p, 0.42 + i * 0.07, 0.72 + i * 0.05), dir = XS[i][3], x0 = i === 1 ? m ? 460 : 1580 : m ? -80 : -200, run = (m ? 560 : 1900) * ct;
          walkerAt(r, "x" + i, XS[i][4], x0 + dir * run, XS[i][1], XS[i][2], dir, ct > 0 && ct < 1 ? 1 : 0, run / XS[i][2], { phase: i * 0.31 });
        }
        setT($l(r, "cross"), { o: 1 - pass });
        setDissolve(r, '[data-l="wash"]', seg(p, 0.86, 1) * 1.02);
        setT($l(r, "px"), { s: 1 - 0.3 * seg(p, 0.3, 0.8), o: 1 - 0.7 * seg(p, 0.4, 0.8) });
      }
    };
  }

  // packages/stage/src/fx/wipe.ts
  var WIPES = new WeakMap;
  function box(abs) {
    const e = document.createElement("div");
    const s = e.style;
    if (abs) {
      s.position = "absolute";
      s.inset = "0";
    } else
      s.display = "block";
    return e;
  }
  function wrap(target, axis, boxClip) {
    const el = target;
    let w = WIPES.get(el);
    if (w)
      return w;
    const abs = el.classList.contains("rb-layer");
    const win = box(abs), counter = box(abs);
    win.className = "rb-wipe";
    counter.className = "rb-wipe-in";
    win.style.overflowX = axis === "x" || boxClip ? "clip" : "visible";
    win.style.overflowY = axis === "y" ? "clip" : "visible";
    win.style.willChange = counter.style.willChange = "transform";
    while (el.firstChild) {
      const c = el.firstChild;
      if (abs && c.nodeType === 1 && c.localName === "svg") {
        const s = c.style;
        s.position = "absolute";
        if (!s.left)
          s.left = "0";
        if (!s.top)
          s.top = "0";
        if (!s.width)
          s.width = "100%";
        if (!s.height)
          s.height = "100%";
        s.overflow = "visible";
      }
      counter.appendChild(c);
    }
    win.appendChild(counter);
    if (boxClip) {
      const b = box(abs);
      b.className = "rb-wipe-box";
      b.style.overflow = "clip";
      b.appendChild(win);
      el.appendChild(b);
    } else
      el.appendChild(win);
    w = { win, counter, d: NaN, axis };
    WIPES.set(el, w);
    return w;
  }
  function move(w, d) {
    if (d === w.d)
      return;
    w.d = d;
    const t = (v) => w.axis === "x" ? `translate3d(${v}px,0,0)` : `translate3d(0,${v}px,0)`;
    w.win.style.transform = t(d);
    w.counter.style.transform = t(-d);
  }
  function wipeLeft(el, x) {
    if (!el)
      return;
    move(wrap(el, "x", false), Math.round(Math.max(0, x) * 10) / 10);
  }
  function wipeRight(el, r) {
    if (!el)
      return;
    move(wrap(el, "x", false), -Math.round(Math.max(0, r) * 10) / 10);
  }
  function wipeTop(el, frac, height) {
    if (!el)
      return;
    move(wrap(el, "y", true), Math.round(Math.max(0, Math.min(1, frac)) * height * 10) / 10);
  }

  // packages/stage/src/worlds/quad.ts
  function worldQuad(m) {
    const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, hz = m ? 560 : 600, S = m ? 1.22 : 2.1;
    const FRX = m ? 200 : 1110;
    const SS = S * 0.96, SY = gy - (m ? 6 : 12);
    const SN0 = m ? -46 : -80, SNA = m ? 66 : 640, SNB = m ? 96 : 780;
    const END = m ? { fr: 110, sn: 210 } : { fr: 700, sn: 860 };
    const PX = m ? { fr: 120, sn: 250 } : { fr: 700, sn: 840 };
    const TAB = m ? { mu: 318 } : { mu: 1090, le: 1262 };
    const C1 = m ? 180 : 300, C2 = m ? 420 : 1100, C3 = m ? 900 : 1700, GP = 0.6;
    function cam(p) {
      return C1 * ease(seg(p, 0.11, 0.22)) + C2 * ease(seg(p, 0.6, 0.76)) + C3 * ease(seg(p, 0.88, 1));
    }
    function ground(p) {
      return GP * cam(p);
    }
    let far = rect(-200, hz, 4400, H, 0, "cream-200") + pline([[-200, hz], [4400, hz]], "forest-950", 1, "opacity:.2");
    const bx = m ? [40, 300, 560, 900, 1240] : [120, 520, 980, 1520, 2060, 2600];
    bx.forEach(function(x, i) {
      const w = (m ? 150 : 260) * [1, 0.8, 1.2, 0.9, 1.1, 1][i], h = (m ? 120 : 210) * [1, 1.25, 0.85, 1.15, 1, 1.2][i];
      far += building(x, hz, w, h, Object.assign({ sunX: m ? 300 : 1080 }, [{ face: "forest-100", side: "forest-200" }, { face: "cream-50", side: "cream-300", band: 24, bandCol: "terracotta-500" }, { face: "forest-200", side: "forest-400" }, { face: "cream-50", side: "cream-300" }, { face: "forest-100", side: "forest-200", band: 20, bandCol: "mustard-500" }, { face: "cream-50", side: "cream-300" }][i]));
      far += tree(x + w + (m ? 24 : 50), hz, m ? 0.7 : 1.1, { leaf: "forest-400", leaf2: "forest-200", px: i % 2 ? 7 + i : 0 });
    });
    let mid = "";
    for (let i = 0;i < 9; i++) {
      const lx = (m ? 60 : 160) + i * (m ? 230 : 420);
      mid += lampLit(lx, gy - (m ? 6 : 10), m ? 120 : 190) + bush(lx + (m ? 80 : 160), gy - 4, m ? 0.7 : 1.1, i % 2 ? "forest-400" : "forest-600");
    }
    const CR = [[m ? 0.9 : 1.45, -1, "stranger"], [m ? 0.85 : 1.35, 1, "stranger2"], [m ? 0.95 : 1.5, -1, "stranger3"], [m ? 0.8 : 1.3, 1, "stranger"]];
    const crowd = CR.map(function(c, j) {
      return walkerSVG("c" + j, c[2], { mono: "stranger", s: c[0], y: gy - (m ? 18 : 30) - j * (m ? 4 : 8) });
    }).join("");
    const fg = walkerSVG("p1", "stranger3", { mono: "stranger", s: m ? 2.1 : 3.7, y: H + (m ? 50 : 120) }) + walkerSVG("p2", "stranger2", { mono: "stranger", s: m ? 2 : 3.5, y: H + (m ? 40 : 110) }) + actor("bld", 0, 0, building(0, H + 40, m ? 260 : 560, m ? 760 : 820, { face: "forest-200", side: "forest-400", win: "cream-50", depth: m ? 30 : 60, cols: m ? 4 : 6, rows: m ? 9 : 10, shadow: false, door: false }));
    const cast = puppetSVG("sn", "senior", { views: ["side", "three"], x: SN0, y: SY, s: SS }) + puppetSVG("mu", "muse", { views: ["three", "front"], s: S * 0.98, y: gy }) + (m ? "" : puppetSVG("le", "lens", { views: ["three", "front"], s: S * 0.98, y: gy })) + puppetSVG("fr", "fresher", { views: ["three", "front", "side"], x: FRX, y: gy, s: S });
    const FR = [
      { p: 0, x: FRX, y: gy, s: S, f: -1, pose: "f-look", glance: 0.5 },
      { p: 0.05, pose: "f-look", look: 0.15 },
      { p: 0.085, look: -0.3 },
      { p: 0.1, pose: "f-turn", look: 0, ease: "inOut" },
      { p: 0.11, pose: "f-walk-ready", f: 1, fAt: 0 },
      { p: 0.112, pose: "f-walk-ready", walk: { ground, slump: 0.85, looks: [[0.112, 0], [0.15, -0.35], [0.19, -0.2], [0.21, 0]] } },
      { p: 0.22, pose: "f-walk-ready", ease: "cruise" },
      { p: 0.24, pose: "f-away", look: 0.2 },
      { p: 0.27, look: 0.35, glance: -0.4 },
      { p: 0.44, look: 0.3 },
      { p: 0.448, look: -0.25 },
      { p: 0.455, pose: "f-away" },
      { p: 0.461, pose: "f-startle", ease: "antic", face: "unsure" },
      { p: 0.47, look: -1.05, lookAt: 0.2, ease: "out", glance: -1.05 },
      { p: 0.484, pose: "f-turn", look: 0, ease: "inOut" },
      { p: 0.497, pose: "f-look", f: -1, face: "unsure", ease: "out" },
      { p: 0.515, x: FRX + (m ? 6 : 10), pose: "f-hesitate", ease: "inOut" },
      { p: 0.536, pose: "f-hesitate", head: 3 },
      { p: 0.552, pose: "f-relax", look: -0.95, face: "curious", ease: "soft" },
      { p: 0.566, look: -0.9 },
      { p: 0.578, look: 0, face: "easy", glance: -0.85 },
      { p: 0.59, pose: "f-turn", ease: "inOut" },
      { p: 0.603, pose: "f-walk-ready", f: 1 },
      { p: 0.607, pose: "f-walk-ready", walk: { ground, looks: [[0.607, 0], [0.66, -0.12], [0.72, 0]], head: [[0.607, 0], [0.64, -6], [0.74, -3]] } },
      { p: 0.765, x: END.fr, pose: "f-walk-open", ease: "cruise" },
      { p: 0.79, pose: "f-wave-shy", f: 1, ease: "out" },
      { p: 0.83, pose: "f-arc-3", ease: "back" },
      { p: 0.86, pose: "f-arc-3", glance: 0.6, idle: { laugh: true } },
      { p: 0.875, pose: "f-walk-open" },
      { p: 0.877, pose: "f-walk-open", walk: { dist: 160, exit: true, phase: 0.75 } },
      { p: 1, x: PX.fr, pose: "f-walk-open", ease: "cruiseIn" }
    ];
    const SN = [
      { p: 0, x: SN0, y: SY, s: SS, f: 1, o: 0, pose: "stand-side" },
      { p: 0.334, o: 0 },
      {
        p: 0.335,
        o: 1,
        pose: "s-walk-on",
        face: "easy",
        walk: { enter: true, ground, looks: [[0.335, -0.35], [0.372, -0.35], [0.386, 0.06]], faces: [[0.335, "easy"], [0.38, "curious"]], head: [[0.335, 0], [0.38, 0], [0.392, 4]] }
      },
      { p: 0.426, x: SNA, pose: "s-stop", face: "curious", ease: "cruiseOut" },
      { p: 0.437, pose: "s-weight", face: "easy", ease: "back" },
      { p: 0.449, pose: "s-hey-antic", ease: "inOut" },
      { p: 0.459, pose: "s-hey", face: "grin", ease: "back" },
      { p: 0.47, pose: "s-you-new", face: "talk", ease: "inOut", glance: 0.1, idle: { talk: 1600 } },
      { p: 0.49, pose: "s-you-new", face: "grin", head: -3 },
      { p: 0.5, pose: "stand-side", face: "easy", ease: "inOut" },
      { p: 0.502, pose: "stand-side", walk: { ground } },
      { p: 0.528, x: SNB, pose: "s-stop", ease: "cruise" },
      { p: 0.539, pose: "s-weight", ease: "inOut" },
      { p: 0.548, pose: "s-hey-antic", face: "talk", ease: "inOut" },
      { p: 0.559, pose: "s-point-up", face: "talk", ease: "back" },
      { p: 0.578, pose: "s-point-up", face: "grin", glance: -0.3, idle: { talk: 1400 } },
      { p: 0.59, pose: "s-walk-on", face: "easy", ease: "inOut" },
      { p: 0.591, pose: "s-walk-on", walk: { ground, looks: [[0.591, 0], [0.63, -0.6], [0.69, -0.6], [0.72, 0]], faces: [[0.591, "easy"], [0.63, "talk"], [0.7, "grin"]] } },
      { p: 0.762, x: END.sn, pose: "s-stop", face: "grin", ease: "cruise" },
      { p: 0.785, pose: "s-weight", f: -1, ease: "inOut" },
      { p: 0.81, pose: "s-intro", face: "grin", ease: "back" },
      { p: 0.86, pose: "s-intro", glance: -0.4, idle: { talk: 1500 } },
      { p: 0.872, pose: "s-walk-on", f: 1, face: "easy" },
      { p: 0.875, pose: "s-walk-on", walk: { dist: 230, exit: true, phase: 0.25 } },
      { p: 1, x: PX.sn, pose: "s-walk-on", ease: "cruiseIn" }
    ];
    const MU = [
      { p: 0, s: S * 0.98, f: -1, pose: "m-stand", idle: { groove: true } },
      { p: 0.74, pose: "m-stand" },
      { p: 0.775, pose: "m-wave", ease: "back" },
      { p: 0.81, pose: "m-wave" },
      { p: 0.835, pose: "m-laugh", ease: "out", idle: { laugh: true } }
    ];
    const LE = [
      { p: 0, s: S * 0.98, f: -1, pose: "p-check" },
      { p: 0.77, pose: "p-check" },
      { p: 0.8, pose: "p-lift", ease: "inOut" },
      { p: 0.83, pose: "p-shoot", ease: "back", glance: 0.3 }
    ];
    const sky = (m ? "" : gridLines(W, m)) + svgL(W, H, '<g data-l="sun">' + haloSVG(m ? 300 : 1080, m ? 330 : 320, m ? 220 : 380, "mustard-500", 0.75) + ringsSVG(m ? 300 : 1080, m ? 330 : 320, m ? [120, 170] : [220, 300, 380], "line", 1) + "</g>");
    let sil = "";
    bx.forEach(function(x, i) {
      const w = (m ? 150 : 260) * [1, 0.8, 1.2, 0.9, 1.1, 1][i], h = (m ? 120 : 210) * [1, 1.25, 0.85, 1.15, 1, 1.2][i];
      sil += building(x, hz, w, h, { face: "forest-700", side: "forest-900", roof: "forest-600", win: "mustard-300", winOp: 0.55 }) + tree(x + w + (m ? 24 : 50), hz, m ? 0.7 : 1.1, { leaf: "forest-700", leaf2: "forest-600", trunk: "forest-950" });
    });
    const dusk = svgL(W, H, nightSky(m) + '<g data-l="sil">' + sil + "</g>");
    const edge = svgL(W, 60, pixels(0, 0, W, 48, { cols: ["forest-800", "forest-700", "forest-600"], n: m ? 26 : 70, sizes: [8, 12, 16, 24], seed: 61 }));
    const t1 = m ? 104 : 168, lh = m ? 40 : 100, wc = m ? "display-md-m" : "display-lg";
    const words = abs(m ? 20 : 76, t1, '<h2 class="rb-type ' + wc + '" data-w="1">NEW PEOPLE.</h2>') + abs(m ? 20 : 76, t1 + lh, '<h2 class="rb-type ' + wc + '" data-w="2">NEW PLACE.</h2>') + abs(m ? 20 : 76, t1 + 2 * lh, '<h2 class="rb-type ' + wc + '" data-w="3">NEW EVERYTHING.</h2>');
    const good = abs(m ? 20 : 80, m ? 150 : 260, '<p class="rb-serif" data-l="good" style="font-size:' + (m ? 72 : 160) + 'px;line-height:1;opacity:0">Good.</p>');
    const ice = abs(m ? 20 : 76, t1, typeBlock(m ? ["SOMEONE", "HAS TO", "BREAK", "THE ICE."] : ["SOMEONE HAS TO", "BREAK THE ICE."], m ? "display-xl-m" : "display-lg", "", ' data-l="ice"'));
    const head = m ? "" : abs(80, 118, SectionHeader({ index: "02", label: "New people", total: "09" }), 'width:1280px;opacity:1" data-l="h3') + abs(80, 118, SectionHeader({ index: "03", label: "The senior", total: "09" }), 'width:1280px;opacity:0" data-l="h4');
    const cy = m ? 330 : 446;
    const conn = '<div data-theme="dark" style="position:absolute;inset:0;color:var(--ink)">' + abs(m ? 16 : 66, cy, typeBlock(["CONNECT."], m ? "display-xl-m" : "display-xl", m ? "font-size:68px" : "font-size:236px", ' data-l="tw"')) + (m ? "" : abs(80, 118, SectionHeader({ index: "04", label: "Connect", total: "09" }), 'width:1280px" data-l="h5')) + "</div>";
    const uline = svgL(W, H, '<g data-l="ul">' + rect(0, 0, W, m ? 5 : 8, 0, "mustard-500") + "</g>" + '<g data-l="path" style="opacity:0"><path d="M-20,' + (gy + 8) + "L" + (W + 20) + "," + (gy + 8) + '"' + ST("mustard-500", m ? 2.4 : 3.4, "stroke-dasharray:" + (m ? "12 14" : "18 22")) + "/></g>");
    const ui = '<div data-theme="dark" style="position:absolute;inset:0;color:var(--ink)">' + (m ? abs(20, 230, '<p class="rb-serif serif-aside" data-l="quote" style="width:300px">College feels different once you know someone.</p>') : abs(80, 690, GlassCard({ index: "04", label: "Connect", attrs: ' data-l="gc"' }), "width:300px") + abs(80, 236, '<p class="rb-serif serif-quote" data-l="quote" style="width:300px">College feels different once you know someone.</p>')) + "</div>";
    const O0 = "transform-origin:0 0";
    const html = L2("sky", "sky", sky) + L2("far", "world", svgL(W, H, far), O0) + L2("dusk", "world", dusk, "z-index:11;clip-path:inset(100% 0 0 0);" + O0) + L2("edge", "world", edge, "z-index:11;height:60px;bottom:auto") + L2("mid", "world", svgL(W, H, mid), "z-index:12;" + O0) + L2("crowd", "crowd", svgL(W, H, crowd), O0) + L2("words", "type", words + good + ice + head) + L2("hero", "hero", svgL(W, H, cast), O0) + L2("conn", "fg", conn, "z-index:28") + L2("uline", "fg", uline, "z-index:37") + L2("fg", "fg", svgL(W, H, fg), O0) + L2("ui", "ui", ui) + L2("wash", "top", svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, "cream-100", 5)), "pointer-events:none");
    const CX = m ? (SNA + FRX) / 2 : (SNA + FRX) / 2 + 20, CY = gy - (m ? 140 : 230);
    function push(p) {
      return (m ? 0.05 : 0.06) * ease(seg(p, 0.415, 0.47)) + (m ? 0.03 : 0.035) * ease(seg(p, 0.5, 0.56)) - (m ? 0.08 : 0.095) * ease(seg(p, 0.58, 0.64));
    }
    function camL(el, tx, k, o) {
      if (!el)
        return;
      setT(el, { x: (1 - k) * CX + k * tx, y: (1 - k) * CY, s: k, o });
    }
    return {
      name: "quad",
      theme: "light",
      len: WORLD_LEN.quad * (m ? 0.85 : 1),
      w: W,
      h: H,
      html,
      beats: [["03", "New everything", 0, 0.36], ["04", "The senior", 0.36, 0.6], ["05", "Connect", 0.6, 1]],
      update: function(r, p) {
        const cx = cam(p), k = 1 + push(p), kf = 1 + push(p) * 0.5;
        setDissolve(r, '[data-l="wash"]', 1.02 - seg(p, 0, 0.035) * 1.02);
        camL($l(r, "far"), -0.35 * cx, kf);
        camL($l(r, "mid"), -0.6 * cx, k, 1 - seg(p, 0.93, 0.99));
        camL($l(r, "crowd"), 0, k);
        camL($l(r, "hero"), 0, k);
        camL($l(r, "fg"), 0, k);
        camL($l(r, "dusk"), 0, kf);
        const sl = $q(r, '[data-l="sil"]');
        if (sl) {
          sl.setAttribute("transform", "translate(" + nf(-0.35 * cx) + ",0)");
          sl.style.opacity = 1 - seg(p, 0.92, 0.99);
        }
        const a1 = seg(p, 0.04, 0.14), p1x = lerp(m ? 520 : 1720, m ? -260 : -560, a1), s1 = m ? 2.1 : 3.7;
        walkerAt(r, "p1", "stranger3", p1x, H + (m ? 50 : 120), s1, -1, a1 > 0 && a1 < 1 ? 1 : 0, ((m ? 520 : 1720) - p1x) / s1 * 0.8, { phase: 0.2 });
        const w1 = $q(r, '[data-w="1"]'), w2 = $q(r, '[data-w="2"]'), w3 = $q(r, '[data-w="3"]');
        wipeLeft(w1, a1 <= 0 ? 4000 : a1 >= 1 ? 0 : p1x + (m ? 60 : 110) - (m ? 20 : 76));
        const bw = m ? 260 : 560, bxx = lerp(W + 60, -bw - 80, ease(seg(p, 0.11, 0.22)));
        place(r, "bld", bxx, 0, 1, bxx + bw > 0 && bxx < W ? 1 : 0);
        wipeLeft(w2, bxx + bw - (m ? 20 : 76));
        const a3 = seg(p, 0.18, 0.28), p2x = lerp(m ? -200 : -500, m ? 560 : 1800, a3), s2 = m ? 2 : 3.5;
        walkerAt(r, "p2", "stranger2", p2x, H + (m ? 40 : 110), s2, 1, a3 > 0 && a3 < 1 ? 1 : 0, (p2x - (m ? -200 : -500)) / s2 * 0.8, { phase: 0.6 });
        if (w3) {
          const ww = boxWidth(w3, 900), rx = a3 <= 0 ? 0 : a3 >= 1 ? ww : clamp(p2x - (m ? 50 : 100) - (m ? 20 : 76), 0, ww);
          wipeRight(w3, ww - rx);
        }
        for (let j = 0;j < 4; j++) {
          const c0 = 0.13 + j * 0.03, ct = seg(p, c0, 0.235 + j * 0.012), dir = CR[j][1], xa = dir > 0 ? m ? -80 : -150 : m ? 480 : 1600, xb = dir > 0 ? m ? 480 : 1600 : m ? -80 : -150, xc = lerp(xa, xb, ct);
          walkerAt(r, "c" + j, CR[j][2], xc, gy - (m ? 18 : 30) - j * (m ? 4 : 8), CR[j][0], dir, ct > 0 && ct < 1 ? 1 : 0, Math.abs(xc - xa + ground(p) - ground(c0)) / CR[j][0], { phase: j * 0.27 });
        }
        const col = ease(seg(p, 0.285, 0.31));
        [w1, w2, w3].forEach(function(w, k2) {
          if (!w)
            return;
          w.style.transform = "translateY(" + nf((1 - k2) * lh * col) + "px) scaleY(" + nf(1 - col) + ")";
          w.style.transformOrigin = "0 50%";
          w.style.opacity = 1 - col;
        });
        const gd = $q(r, '[data-l="good"]');
        if (gd)
          setT(gd, { o: seg(p, 0.305, 0.325) * (1 - seg(p, 0.355, 0.375)), y: 16 * (1 - seg(p, 0.305, 0.325)) });
        const ice = $q(r, '[data-l="ice"]');
        revealLines(r, '[data-l="ice"]', p, 0.375, 0.42, m ? 0.012 : 0.03);
        if (ice)
          ice.style.opacity = 1 - seg(p, 0.58, 0.62);
        const h3 = $q(r, '[data-l="h3"]'), h4 = $q(r, '[data-l="h4"]');
        if (h3)
          h3.style.opacity = 1 - seg(p, 0.34, 0.37);
        if (h4)
          h4.style.opacity = seg(p, 0.37, 0.4) * (1 - seg(p, 0.6, 0.64));
        const aF = perform(r, "fr", "fresher", FR, p), aS = perform(r, "sn", "senior", SN, p);
        rustle(r, null, [aF && { x: aF.x, walk: aF.P.walk }, aS && { x: aS.x, walk: aS.P.walk }], 0.6 * cx, p);
        const wx = C1 + C2 - cx;
        perform(r, "mu", "muse", MU, p, { dx: TAB.mu + wx, dy: gy });
        if (!m)
          perform(r, "le", "lens", LE, p, { dx: TAB.le + wx, dy: gy });
        const dk = ease(seg(p, 0.62, 0.75)), dl = $l(r, "dusk");
        if (dl) {
          if (dl.style.clipPath)
            dl.style.clipPath = "";
          wipeTop(dl, 1 - dk, H);
        }
        const ed = $l(r, "edge");
        if (ed) {
          ed.style.transform = "translateY(" + nf((1 - dk) * H - (m ? 36 : 48)) + "px)";
          ed.style.opacity = dk > 0 && dk < 1 ? 1 : 0;
        }
        const sun = $q(r, '[data-l="sun"]');
        if (sun) {
          sun.style.transform = "translateY(" + nf(260 * seg(p, 0.6, 0.74)) + "px)";
          sun.style.opacity = 1 - seg(p, 0.66, 0.74);
        }
        lampsOn(r, p, 0.648, 0.07, 0.6 * cx, W);
        const th = p > 0.73 ? "dark" : "light";
        if (r.getAttribute("data-theme") !== th)
          r.setAttribute("data-theme", th);
        const exitT = seg(p, 0.88, 1);
        revealLines(r, '[data-l="tw"]', p, 0.66, 0.74, 0);
        const cn = $q(r, '[data-l="tw"]');
        if (cn)
          cn.parentNode.style.transform = "translateX(" + nf(-(m ? 200 : 600) * ease(exitT)) + "px)";
        if (cn)
          cn.style.opacity = 1 - seg(p, 0.9, 0.98);
        const h5 = $q(r, '[data-l="h5"]');
        if (h5)
          h5.style.opacity = seg(p, 0.7, 0.74) * (1 - seg(p, 0.88, 0.92));
        const ul = $q(r, '[data-l="ul"]'), ux = m ? 20 : 80, uy = cy + (m ? 84 : 222), uw = (m ? 350 : 1280) * ease(seg(p, 0.7, 0.77));
        const drop = ease(seg(p, 0.9, 0.98));
        if (ul) {
          ul.setAttribute("transform", "translate(" + nf(lerp(ux, -20, drop)) + "," + nf(lerp(uy, gy + 6, drop)) + ") scale(" + nf(Math.max(0.001, lerp(uw, W + 40, drop)) / W) + "," + nf(lerp(1, 0.45, drop)) + ")");
          ul.style.opacity = 1 - seg(p, 0.97, 1);
        }
        const pth = $q(r, '[data-l="path"]');
        if (pth)
          pth.style.opacity = seg(p, 0.96, 1);
        const gc = $q(r, '[data-l="gc"]'), qt = $q(r, '[data-l="quote"]');
        if (gc)
          setT(gc, { o: seg(p, 0.8, 0.85) * (1 - seg(p, 0.88, 0.92)), y: 24 * (1 - seg(p, 0.8, 0.85)) });
        if (qt)
          setT(qt, { o: seg(p, 0.82, 0.86) * (1 - seg(p, 0.88, 0.92)) });
      }
    };
  }

  // packages/stage/src/worlds/steps.ts
  function worldSteps(m) {
    const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, G = m ? 1.22 : 1.95;
    const c = campus(m, { gold: true, empty: true }), { cx, hz } = c;
    const HERO = m ? [268, 1050, 2.55] : [1150, 1130, 4.2];
    const CAST = ["dancer", "senior", "fresher", "muse", "gamer", "lens"];
    const WX = m ? { dancer: -40, senior: 92, fresher: 195, muse: 300, gamer: 410, lens: 500 } : { dancer: 470, senior: 620, fresher: 790, muse: 960, gamer: 1110, lens: 1260 };
    const CX = m ? { dancer: 0, senior: 100, fresher: 195, muse: 292, gamer: 388, lens: 470 } : { dancer: 520, senior: 660, fresher: 800, muse: 950, gamer: 1090, lens: 1230 };
    const LAB = { senior: "Seniors", muse: "Music", dancer: "Culture", gamer: "Esports", lens: "Media" };
    const SEAT = m ? { y: 790, s: 1.3, x: [-5, 95, 195, 295, 395, 495] } : { y: 875, s: 2.1, x: [620, 730, 840, 950, 1060, 1170] };
    const SX = {};
    CAST.forEach(function(ch, i) {
      SX[ch] = SEAT.x[i];
    });
    const DY = { dancer: -10, senior: -16, fresher: 0, muse: 8, gamer: -20, lens: 5 };
    const lane = function(ch) {
      return DY[ch] * (m ? 0.6 : 1);
    }, laneS = function(ch) {
      return G * (1 + DY[ch] / 420);
    };
    const HEROF = m ? [362, 1004, 2.2] : [1300, 1090, 3.4];
    const actors = CAST.map(function(ch) {
      return puppetSVG("a-" + ch, ch, { views: ["side", "three", "front", "back"], x: WX[ch], y: gy, s: G });
    }).join("");
    const heroP = puppetSVG("lead", "fresher", { views: ["side", "front"], x: WX.fresher, y: gy, s: G });
    const bag = actor("bag", SEAT.x[2] + (m ? 10 : 22), SEAT.y + (m ? 18 : 12), packDown(0, 0, m ? 0.5 : 0.82));
    const F1 = [0.29, 0.325, 0.36, 0.395];
    const react = function(k, ch) {
      return [
        { fresher: "f-laugh", senior: "s-weight", dancer: "d-stand", muse: "m-laugh", gamer: "g-cheer" },
        { fresher: "f-dance", senior: "s-dance", dancer: "d-twirl", muse: "m-play", gamer: "g-cheer" },
        { fresher: "f-garba", senior: "s-garba", dancer: "d-garba", muse: "m-garba", gamer: "g-garba" },
        { fresher: "f-pose", senior: "s-arm-around", dancer: "d-stand", muse: "m-laugh", gamer: "g-wave-far" }
      ][k][ch];
    };
    const CP = { fresher: "f-arc-5", senior: "s-pocket-front", muse: "m-play", lens: "p-shoot", dancer: "d-stand", gamer: "g-phone" };
    const CF = { fresher: 1, senior: -1, muse: -1, lens: -1, dancer: 1, gamer: -1 };
    const stand = { dancer: "d-stand", senior: "s-pocket-front", muse: "m-stand", gamer: "g-stand", lens: "p-check", fresher: "f-open" };
    function memKeys(ch, x, f) {
      const K = [{ p: 0.25 }];
      F1.forEach(function(t, k) {
        K.push({ p: t - 0.016, x: k === 3 && ch === "senior" ? x + (m ? 30 : 60) : x, f: k === 3 && ch === "senior" ? 1 : f, pose: react(k, ch), ease: k === 3 ? "inOut" : "back", face: k === 0 ? "laugh" : undefined });
        K.push({ p: t + 0.008, pose: react(k, ch) });
      });
      K.push({ p: 0.445, pose: react(3, ch) });
      return K;
    }
    function seatKeys(ch, from, i) {
      const t0 = 0.62 + i * 0.008, x = SX[ch];
      return [
        { p: 0.612 },
        { p: t0, x: from, f: 1, pose: "stand", walk: { front: true, dist: m ? 70 : 110, pack: "off" } },
        { p: t0 + 0.08, x, y: SEAT.y, s: SEAT.s, pose: "stand", ease: "cruise" },
        { p: t0 + 0.092, pose: "stand-side", ease: "inOut" },
        { p: t0 + 0.104, pose: "stand-back", ease: "inOut" },
        { p: t0 + 0.122, pose: "sit-back", ease: "soft", face: "grin" }
      ];
    }
    const T = {};
    const keys = (k) => k;
    T.dancer = keys([{ p: 0, x: m ? -260 : -230, y: gy + lane("dancer"), s: laneS("dancer"), f: 1, pose: "stand-side", o: 1 }, { p: 0.012, pose: "stand-side", walk: { enter: true } }, { p: 0.2, x: WX.dancer, pose: "stand-side", ease: "cruiseOut" }, { p: 0.215, pose: "d-stand", face: "grin", ease: "inOut", glance: 0.4 }]).concat(memKeys("dancer", WX.dancer, 1)).concat([{ p: 0.455, pose: "stand-side" }, { p: 0.46, pose: "stand-side", walk: {} }, { p: 0.51, x: CX.dancer, pose: "stand-side", ease: "cruise" }, { p: 0.525, pose: CP.dancer, f: CF.dancer, ease: "inOut", glance: 0.5 }]).concat(seatKeys("dancer", CX.dancer, 0));
    T.senior = keys([
      { p: 0, x: m ? -200 : -170, y: gy + lane("senior"), s: laneS("senior"), f: 1, pose: "s-walk-on" },
      { p: 0.02, pose: "s-walk-on", walk: { enter: true, looks: [[0.02, -0.4], [0.12, -0.4], [0.17, 0]] } },
      { p: 0.19, x: WX.senior, pose: "s-stop", ease: "cruiseOut" },
      { p: 0.21, pose: "s-stand", face: "grin", ease: "inOut", glance: 0.3 }
    ]).concat(memKeys("senior", WX.senior, 1)).concat([{ p: 0.45, x: WX.senior + (m ? 30 : 60), pose: "s-arm-around" }, { p: 0.47, x: CX.senior, pose: "s-weight", f: 1, ease: "inOut" }, { p: 0.525, pose: CP.senior, f: CF.senior, ease: "inOut", glance: 0.35, idle: { talk: 1200 } }]).concat(seatKeys("senior", CX.senior, 1)).concat([
      { p: 0.8, pose: "sit-back", y: SEAT.y, s: SEAT.s },
      { p: 0.815, pose: "sit-back-turn", ease: "back" },
      { p: 0.835, pose: "sit-back-pat", ease: "inOut" },
      { p: 0.855, pose: "sit-back-pat", ease: "soft" },
      { p: 0.87, pose: "sit-back-save" },
      { p: 0.905, pose: "sit-back-save" },
      { p: 0.92, pose: "sit-back-hug", ease: "back", idle: { laugh: true } }
    ]);
    T.muse = keys([
      { p: 0, x: m ? 520 : 1650, y: gy + lane("muse"), s: laneS("muse"), f: -1, pose: "stand-side" },
      { p: 0.03, pose: "stand-side", walk: { enter: true } },
      { p: 0.2, x: WX.muse, pose: "stand-side", ease: "cruiseOut" },
      { p: 0.215, pose: "m-stand", f: -1, ease: "inOut", idle: { groove: true } }
    ]).concat(memKeys("muse", WX.muse, -1)).concat([{ p: 0.47, x: CX.muse, pose: CP.muse, f: CF.muse, ease: "inOut", idle: { groove: true } }]).concat(seatKeys("muse", CX.muse, 3)).concat([
      { p: 0.8, y: SEAT.y, s: SEAT.s, pose: "sit-back" },
      { p: 0.82, pose: "sit-back" },
      { p: 0.845, x: SX.muse + (m ? 6 : 12), pose: "sit-back-scoot", ease: "inOut" },
      { p: 0.865, pose: "sit-back", ease: "soft" },
      { p: 0.905, pose: "sit-back" },
      { p: 0.92, pose: "sit-back-hugL", ease: "back" }
    ]);
    T.gamer = keys([{ p: 0, x: WX.gamer, y: gy + lane("gamer"), s: laneS("gamer"), f: -1, pose: "g-phone" }, { p: 0.12, pose: "g-phone" }, { p: 0.15, pose: "g-wave-far", face: "grin", ease: "back" }, { p: 0.2, pose: "g-wave-far" }, { p: 0.225, pose: "g-stand", ease: "inOut", glance: -0.4 }]).concat(memKeys("gamer", WX.gamer, -1)).concat([{ p: 0.47, x: CX.gamer, pose: CP.gamer, f: CF.gamer, ease: "inOut" }]).concat(seatKeys("gamer", CX.gamer, 4)).concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: "sit-back" }, { p: 0.86, pose: "sit-back-lean", ease: "inOut" }]);
    T.lens = keys([
      { p: 0, x: WX.lens, y: gy + lane("lens"), s: laneS("lens"), f: -1, pose: "p-check" },
      { p: 0.13, pose: "p-check" },
      { p: 0.16, pose: "p-lift", ease: "inOut" },
      { p: 0.19, pose: "p-shoot", ease: "back" },
      { p: 0.225, pose: "p-check", ease: "inOut" },
      { p: 0.249 },
      { p: 0.258, pose: "stand-side", f: 1, ease: "inOut" },
      { p: 0.26, pose: "stand-side", walk: {} },
      { p: 0.276, x: WX.lens + (m ? 40 : 80), pose: "stand-side", ease: "cruise" },
      { p: 0.283, pose: "p-lift", f: -1, ease: "inOut" },
      { p: 0.29, pose: "p-shoot", ease: "back", glance: 0 },
      { p: 0.44, pose: "p-shoot" },
      { p: 0.47, x: CX.lens, pose: CP.lens, f: CF.lens, ease: "inOut" }
    ]).concat(seatKeys("lens", CX.lens, 5)).concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: "sit-back" }, { p: 0.928, pose: "sit-back" }, { p: 0.942, pose: "sit-back-photo", ease: "back" }]);
    T.fresher = keys([
      { p: 0, x: WX.fresher - (m ? 70 : 90), y: gy + lane("fresher"), s: laneS("fresher"), f: 1, pose: "f-walk-open", pack: "hand", walk: { enter: true, slump: 0.25 } },
      { p: 0.07, x: WX.fresher, pose: "stand-side", ease: "cruiseOut" },
      { p: 0.085, pose: "f-open", look: -0.5, face: "grin", ease: "inOut" },
      { p: 0.14, look: -0.4 },
      { p: 0.17, look: 0.45 },
      { p: 0.205, look: 0.3 },
      { p: 0.225, pose: "f-laugh", look: 0, face: "laugh", ease: "back" },
      { p: 0.245, pose: "f-open", face: "grin", glance: -0.4 }
    ]).concat(memKeys("fresher", WX.fresher, 1)).concat([
      { p: 0.47, x: CX.fresher, pose: CP.fresher, f: CF.fresher, ease: "inOut", glance: 0.4 },
      { p: 0.62, pose: CP.fresher },
      { p: 0.632, pose: "stand", walk: { front: true, dist: m ? 130 : 230, pack: "hand" } },
      { p: 0.72, x: HEROF[0], y: HEROF[1], s: HEROF[2], pose: "stand", ease: "cruise" },
      { p: 0.735, pose: "stand-side", ease: "inOut" },
      { p: 0.752, pose: "stand-back", ease: "inOut" },
      { p: 0.775, pose: "stand-back", look: 0.25, glance: 0.3 },
      { p: 0.81, pose: "stand-back", look: 0.2 },
      { p: 0.822, pose: "stand-back", look: 0, walk: { back: true, dist: 4 * 46, slump: 0.1, pack: "hand" } },
      { p: 0.88, x: SEAT.x[2], y: SEAT.y, s: SEAT.s, pose: "stand-back", ease: "cruise" },
      { p: 0.89, pose: "sit-back-down", pack: "off", ease: "soft" },
      { p: 0.903, pose: "sit-back-look", face: "grin", ease: "inOut" },
      { p: 0.92, pose: "sit-back", ease: "soft" }
    ]);
    const MEM = [{ title: "Week one", meta: "The laugh", kind: "connect", ratio: "4/5" }, { title: "Freshers Party", meta: "34 photos", kind: "party", ratio: "4/5" }, { title: "Garba Night", meta: "The circle", kind: "garba", ratio: "4/5" }, { title: "The gang", meta: "Arm round", kind: "gang", ratio: "4/5" }];
    const mem = MEM.map(function(it, k) {
      return '<div class="rb-memcard' + (m ? " is-m" : "") + '" data-mem="' + k + '" role="button" tabindex="-1" aria-label="Open photo: ' + esc(it.title) + ", " + esc(it.meta) + '" style="width:' + (m ? 170 : 250) + 'px;opacity:0">' + MediaCard({ item: it, rot: 0 }) + "</div>";
    }).join("");
    const SLOT = m ? { x: [106, 284, 106, 284], y: [424, 438, 652, 666], r: [-3, 2, 2.5, -2], s: 0.86 } : { x: [576, 804, 1032, 1260], y: [552, 570, 556, 572], r: [-4, 2.5, -2, 3.5], s: 0.8 };
    const veil = '<div class="rb-layer" data-l="veil" style="z-index:33;pointer-events:none;opacity:0;background:linear-gradient(to bottom, transparent ' + (m ? "30%" : "38%") + ", var(--cream-50) " + (m ? "46%" : "62%") + ')"></div>';
    const labs = Object.keys(LAB).map(function(k) {
      return '<span class="rb-wlabel rb-glass" data-lab="' + k + '" style="opacity:0"><i style="width:7px;height:7px;background:var(--highlight);display:inline-block"></i><span class="meta">' + LAB[k] + "</span></span>";
    }).join("");
    const sky = (m ? "" : gridLines(W, m)) + blob(m ? 80 : 1300, m ? 220 : 170, m ? 60 : 120, "mustard-300", 0.5) + svgL(W, H, '<g data-l="sunA">' + haloSVG(cx, m ? 440 : 450, m ? 230 : 380, "mustard-500", 0.85) + '</g><g data-l="sunB" style="opacity:0">' + haloSVG(cx, m ? 520 : 560, m ? 250 : 420, "terracotta-500", 0.75) + "</g>" + ringsSVG(cx, m ? 440 : 450, m ? [140, 190, 240] : [230, 300, 380], "line", 1));
    const ground = svgL(W, H, rect(0, hz, W, H - hz, 0, "cream-300") + rect(0, hz, W, 2, 0, "forest-950", "opacity:.18"));
    const lawn = svgL(W, H, '<g data-l="lawn">' + [0, 1, 2, 3, 4, 5, 6].map(function(q) {
      const x = (m ? 40 : 120) + q * (m ? 240 : 480);
      return lampLit(x, gy - 8, m ? 120 : 190) + bush(x + (m ? 90 : 200), gy - 2, m ? 0.7 : 1.1, "forest-400") + tree(x + (m ? 150 : 330), gy - 2, m ? 0.6 : 1, { leaf: "forest-600", leaf2: "forest-400" });
    }).join("") + "</g>");
    const step = svgL(W, H, '<g data-l="step">' + stepsBand(m ? -10 : 520, m ? 712 : 760, m ? W + 20 : 960, H) + "</g>" + '<g data-l="spark">' + haloSVG(SEAT.x[2], SEAT.y - (m ? 150 : 250), m ? 40 : 70, "mustard-300", 0.9) + star4(SEAT.x[2], SEAT.y - (m ? 150 : 250), m ? 12 : 20, "mustard-500") + "</g>");
    const TB = function(cls, lines, x, y, attr, st) {
      return abs(x, y, typeBlock(lines, cls, st || "", ' data-l="' + attr + '"'));
    };
    const type = m ? TB("display-xl-m", ["BELONG."], 20, 98, "tb") + abs(20, 196, '<p class="rb-serif" data-l="q1" style="font-size:28px;line-height:32px;width:300px;opacity:0">You came here knowing nobody.</p>') + TB("display-lg-m", ["MOMENTS", "DON'T", "DISAPPEAR."], 20, 98, "tm") + TB("display-md-m", ["DIFFERENT PEOPLE.", "SAME CAMPUS.", "ONE COMMUNITY."], 20, 98, "tc", "font-size:30px") + TB("display-lg-m", ["YOU CAME", "AS STRANGERS."], 20, 96, "ta", "font-size:46px") + TB("display-lg-m", ["YOU LEAVE", "WITH STORIES."], 20, 196, "tz", "font-size:46px;color:var(--accent-ink)") + abs(20, 298, '<p class="rb-serif" data-l="q2" style="font-size:28px;line-height:32px;width:340px;color:var(--accent-ink);opacity:0">Now someone saves you a seat.</p>') : abs(80, 118, SectionHeader({ index: "07", label: "Belong", total: "09" }), 'width:1280px" data-l="hd') + TB("display-xl", ["BELONG."], 70, 150, "tb", "font-size:204px") + abs(1030, 196, '<p class="rb-serif serif-quote" data-l="q1" style="width:330px;opacity:0">You came here knowing nobody.</p>') + TB("display-lg", ["MOMENTS", "DON'T DISAPPEAR."], 76, 168, "tm") + TB("display-md", ["DIFFERENT PEOPLE.", "SAME CAMPUS.", "ONE COMMUNITY."], 76, 168, "tc") + TB("display-lg", ["YOU CAME", "AS STRANGERS."], 76, 168, "ta", "font-size:82px") + TB("display-lg", ["YOU LEAVE", "WITH STORIES."], 76, 344, "tz", "font-size:82px;color:var(--accent-ink)") + abs(80, 536, '<p class="rb-serif serif-quote" data-l="q2" style="width:440px;font-size:46px;line-height:50px;color:var(--accent-ink);opacity:0">Now someone<br>saves you a seat.</p>');
    const ui = m ? abs(20, 250, '<div data-l="ua" style="opacity:0">' + Button({ label: "Open the archive", variant: "glass", size: "sm", attrs: ' data-rb-archive="1"' }) + "</div>") + abs(20, 240, '<div data-l="uc" style="opacity:0;width:350px"><p class="body-sm rb-body" style="margin-bottom:12px">Rubaru is a way in to every circle on campus.</p>' + Button({ label: "Join the WhatsApp community", size: "sm" }) + "</div>") + abs(20, 350, '<div data-l="uj" style="opacity:0">' + '<div class="rb-ctas">' + Button({ label: "Join Rubaru" }) + '</div><div style="margin-top:14px">' + BrandLine({}) + "</div></div>") : abs(80, 420, '<div data-l="ua" style="opacity:0;width:330px"><p class="rb-serif serif-aside" style="margin-bottom:6px">What happened here stays here. Sort of.</p><div style="margin-top:14px">' + Button({ label: "Open the archive", variant: "glass", size: "sm", attrs: ' data-rb-archive="1"' }) + "</div></div>") + abs(80, 430, '<div data-l="uc" style="opacity:0;width:420px"><p class="body-lg rb-body" style="margin-bottom:18px">Rubaru is not one club. It is a way in to all of them.</p><div class="rb-ctas">' + Button({ label: "Join the WhatsApp community" }) + Button({ label: "Instagram", variant: "outline" }) + "</div></div>") + abs(80, 700, '<div data-l="uj" style="opacity:0"><div class="rb-ctas">' + Button({ label: "Join Rubaru" }) + Button({ label: "See what is on", variant: "outline", href: "#events" }) + "</div></div>") + abs(80, 836, '<div data-l="ub" style="opacity:0">' + BrandLine({}) + "</div>");
    const O0 = "transform-origin:0 0";
    const html = L2("sky", "sky", sky) + L2("ground", "world", ground) + L2("far", "world", svgL(W, H, c.far + c.back + c.gate), O0) + L2("px", "world", svgL(W, H, pixelEdge(cx, m ? 520 : 560, m ? 250 : 420, { cols: ["terracotta-300", "mustard-300", "terracotta-500"], n: m ? 8 : 14, from: -62, to: -18, sizes: [8, 12, 16, 24], spread: 60, seed: 31 })), "opacity:0") + L2("lawn", "world", lawn, "z-index:12") + L2("step", "crowd", step, O0) + L2("type", "type", type) + L2("hero", "hero", svgL(W, H, bag + actors), O0) + L2("labs", "fg", svgL(W, H, '<g data-l="lines"></g>') + labs) + veil + L2("mem", "ui", mem, "z-index:42;pointer-events:none") + L2("ui", "ui", ui) + '<div class="rb-layer rb-l-flash" data-l="flash"></div>' + L2("wash", "top", svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, "cream-100", 8)), "z-index:58;pointer-events:none") + L2("lead", "top", svgL(W, H, heroP), "z-index:60");
    const PB = [SEAT.x[2], SEAT.y - (m ? 120 : 200)];
    function pullL(el, k) {
      if (el)
        setT(el, { x: (1 - k) * PB[0], y: (1 - k) * PB[1], s: k });
    }
    return {
      staticHooks: ['[data-l="lawn"]'],
      name: "steps",
      theme: "light",
      len: WORLD_LEN.steps * (m ? 0.85 : 1),
      w: W,
      h: H,
      html,
      beats: [["09", "Belong", 0, 0.26], ["10", "Memories", 0.26, 0.46], ["11", "Community", 0.46, 0.64], ["12", "You came as strangers", 0.64, 0.8], ["13", "You leave with stories", 0.8, 1]],
      update: function(r, p) {
        setDissolve(r, '[data-l="wash"]', 1.02 - seg(p, 0, 0.05) * 1.02);
        perform(r, "lead", "fresher", T.fresher, p, { oMul: p < 0.05 ? 1 : 0 });
        const settle = ease(seg(p, 0.62, 0.72));
        setT($l(r, "lawn"), { o: 1 - seg(p, 0.62, 0.7) });
        const fk = lerp(m ? 0.55 : 0.62, 1, settle), fx = lerp(m ? 330 : 760, 0, settle), fy = lerp(m ? 150 : 160, 0, settle);
        const far = $l(r, "far"), pk = 1 - (m ? 0.05 : 0.07) * ease(seg(p, 0.94, 1));
        if (far)
          far.style.transform = "translate(" + nf(fx + (1 - fk) * cx) + "px," + nf(fy + (1 - fk) * hz) + "px) scale(" + nf(fk) + ")";
        const sun = seg(p, 0.66, 0.9), sa = $q(r, '[data-l="sunA"]'), sb = $q(r, '[data-l="sunB"]');
        if (sa)
          sa.style.opacity = 1 - sun;
        if (sb)
          sb.style.opacity = sun;
        setT($l(r, "px"), { o: seg(p, 0.66, 0.74) });
        const stl = $l(r, "step");
        if (stl) {
          stl.style.opacity = seg(p, 0.64, 0.7);
          setT(stl, { x: (1 - pk) * PB[0], y: (1 - pk) * PB[1] + (m ? 60 : 120) * (1 - ease(seg(p, 0.62, 0.72))), s: pk });
        }
        pullL($l(r, "hero"), pk);
        const AC = {};
        CAST.forEach(function(ch) {
          AC[ch] = perform(r, "a-" + ch, ch, T[ch], p, { oMul: ch === "fresher" && p < 0.05 ? 0 : 1 });
        });
        rustle(r, null, CAST.map(function(ch) {
          const A = AC[ch];
          return A && { x: A.x, walk: A.P.walk };
        }), 0, p);
        const dropT = seg(p, 0.885, 0.9);
        place(r, "bag", SEAT.x[2] + (m ? 10 : 22), SEAT.y + (m ? 18 : 12) - (1 - eo(dropT)) * (m ? 40 : 80), 1, p >= 0.885 ? 1 : 0);
        const sp = $q(r, '[data-l="spark"]');
        if (sp)
          sp.style.opacity = seg(p, 0.76, 0.8) * (1 - seg(p, 0.87, 0.89));
        const hd = $q(r, '[data-l="hd"]');
        if (hd)
          hd.style.opacity = 1 - seg(p, 0.24, 0.27);
        revealLines(r, '[data-l="tb"]', p, 0.18, 0.24, 0);
        const tb = $q(r, '[data-l="tb"]');
        if (tb)
          tb.style.opacity = 1 - seg(p, 0.26, 0.29);
        const q1 = $q(r, '[data-l="q1"]');
        if (q1)
          setT(q1, { o: seg(p, 0.04, 0.08) * (1 - seg(p, 0.26, 0.29)), y: 12 * (1 - seg(p, 0.04, 0.08)) });
        revealLines(r, '[data-l="tm"]', p, 0.29, 0.34, 0.04);
        const tm = $q(r, '[data-l="tm"]');
        if (tm)
          tm.style.opacity = 1 - seg(p, 0.45, 0.48);
        revealLines(r, '[data-l="tc"]', p, 0.5, 0.55, 0.02);
        const tc = $q(r, '[data-l="tc"]');
        if (tc)
          tc.style.opacity = 1 - seg(p, 0.62, 0.65);
        revealLines(r, '[data-l="ta"]', p, 0.68, 0.74, 0.05);
        revealLines(r, '[data-l="tz"]', p, 0.962, 0.985, 0.012);
        const q2 = $q(r, '[data-l="q2"]');
        if (q2)
          setT(q2, { o: seg(p, 0.955, 0.97), y: 12 * (1 - seg(p, 0.955, 0.97)) });
        const ua = $q(r, '[data-l="ua"]'), uc = $q(r, '[data-l="uc"]'), uj = $q(r, '[data-l="uj"]'), ub = $q(r, '[data-l="ub"]');
        if (ua)
          ua.style.opacity = seg(p, 0.4, 0.43) * (1 - seg(p, 0.46, 0.48));
        if (uc)
          uc.style.opacity = seg(p, 0.55, 0.58) * (1 - seg(p, 0.62, 0.64));
        if (uj)
          uj.style.opacity = seg(p, 0.975, 1);
        if (ub)
          ub.style.opacity = seg(p, 0.975, 1);
        [ua, uc, uj].forEach(function(e) {
          if (e)
            e.style.pointerEvents = +e.style.opacity > 0.5 ? "auto" : "none";
        });
        let fl = 0, lx0 = AC.lens ? AC.lens.x : WX.lens;
        const camPt = m ? [lx0 - 20, gy - 150] : [lx0 - 30, gy - 230], memLive = p >= 0.43 && p <= 0.47;
        const memL = $l(r, "mem");
        if (memL)
          memL.style.pointerEvents = memLive ? "auto" : "none";
        const vl = $l(r, "veil");
        if (vl)
          vl.style.opacity = nf(0.9 * seg(p, 0.3, 0.36) * (1 - seg(p, 0.46, 0.5)));
        for (let k = 0;k < 4; k++) {
          const t0 = F1[k], el = $q(r, '[data-mem="' + k + '"]');
          fl = Math.max(fl, bump(p, t0, t0 + 0.012));
          if (!el)
            continue;
          const a = seg(p, t0, t0 + 0.012), b = seg(p, t0 + 0.016, t0 + 0.03), cw = m ? 170 : 250, ch2 = cw * 1.42;
          const mid = m ? [195, 430] : [720, 548], slot = [SLOT.x[k], SLOT.y[k]], corner = m ? [300, 120] : [1250, 170];
          let X = lerp(camPt[0], mid[0], eo(a)), Y = lerp(camPt[1], mid[1], eo(a)), sc = lerp(0.12, 1, eo(a)), rt = 0;
          if (b > 0) {
            X = lerp(mid[0], slot[0], ease(b));
            Y = lerp(mid[1], slot[1], ease(b));
            sc = lerp(1, SLOT.s, ease(b));
            rt = SLOT.r[k] * ease(b);
          }
          const ct2 = ease(seg(p, 0.46, 0.5));
          if (ct2 > 0) {
            X = lerp(slot[0], corner[0] + k * 5, ct2);
            Y = lerp(slot[1], corner[1] - k * 4, ct2);
            sc = lerp(SLOT.s, 0.3, ct2);
            rt = lerp(SLOT.r[k], [-6, 4, -3, 7][k], ct2);
          }
          el.style.transform = "translate(" + nf(X - cw / 2) + "px," + nf(Y - ch2 / 2) + "px) scale(" + nf(sc) + ") rotate(" + nf(rt) + "deg)";
          el.style.opacity = p >= t0 ? nf(1 - seg(p, 0.47, 0.51)) : 0;
          const ti = memLive ? 0 : -1;
          if (el.tabIndex !== ti)
            el.tabIndex = ti;
        }
        let linesG = $q(r, '[data-l="lines"]'), ls = "";
        Object.keys(LAB).forEach(function(kk, q) {
          const e = $q(r, '[data-lab="' + kk + '"]');
          if (!e)
            return;
          const on = p > 0.52 && p < 0.6 ? Math.floor(p * 900 + q * 2) % 5 !== 0 || p > 0.545 ? 1 : 0 : 0;
          const lx = CX[kk] + (m ? -10 : -40), ly = gy - (m ? 250 : 420) + q % 2 * (m ? 22 : 40);
          const lk = nf(lx) + "," + nf(ly) + "," + on;
          if (e.__lk !== lk) {
            e.__lk = lk;
            e.style.left = nf(lx) + "px";
            e.style.top = nf(ly) + "px";
            e.style.opacity = on;
          }
          if (on)
            ls += '<path d="M' + nf(lx + 14) + "," + nf(ly + 30) + "L" + nf(CX[kk]) + "," + nf(gy - (m ? 150 : 300)) + '"' + ST("line-strong", 1) + "/>";
        });
        if (linesG && linesG.__ls !== ls) {
          linesG.__ls = ls;
          linesG.innerHTML = ls;
        }
        fl = Math.max(fl, bump(p, 0.945, 0.962) * 1.1);
        const fe = $q(r, '[data-l="flash"]');
        if (fe)
          fe.style.opacity = Math.min(0.8, fl);
      }
    };
  }

  // packages/stage/src/story/scenes.ts
  var SCENES = { gate: worldGate, quad: worldQuad, fest: worldFest, steps: worldSteps };
  var STORY = ["gate", "quad", "fest", "steps"];

  // packages/stage/src/director/cover.ts
  function cutCover(w, h, m) {
    let cell = m ? 32 : 48, cols = Math.ceil(w / cell), rows = Math.ceil(h / cell), r = rng(7), out = "";
    for (let y = 0;y < rows; y++)
      for (let x = 0;x < cols; x++) {
        const t = x / cols * 0.35 + r() * 0.65;
        out += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + (cell + 0.5) + '" height="' + (cell + 0.5) + '" data-t="' + Math.round(t * 1000) / 1000 + '" style="opacity:0"/>';
      }
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">' + out + "</svg>";
  }

  // packages/stage/src/story/carousel.ts
  function initCarousels(root, signal) {
    $all(root, "[data-rb-carousel]").forEach(function(c) {
      if (c.__rb)
        return;
      c.__rb = true;
      const tr = c.querySelector(".rb-carousel-track");
      if (!tr)
        return;
      const bar = c.querySelector("[data-rb-bar]"), cnt = c.querySelector("[data-rb-count]"), cards = $all(c, ".rb-ecard");
      const opt = { passive: true, signal };
      function upd() {
        const max = tr.scrollWidth - tr.clientWidth, t = max > 0 ? tr.scrollLeft / max : 0, n = cards.length;
        if (bar)
          bar.style.transform = "translateX(" + nf(t * (n - 1) * 100) + "%)";
        const i = Math.round(t * (n - 1));
        if (cnt)
          cnt.textContent = "0" + (i + 1) + " / 0" + n;
      }
      tr.addEventListener("scroll", upd, opt);
      const step = function(d) {
        const w = cards[0] ? cards[0].offsetWidth + 24 : 400;
        tr.scrollBy({ left: d * w, behavior: "smooth" });
      };
      const pv = c.querySelector("[data-rb-prev]"), nx = c.querySelector("[data-rb-next]");
      if (pv)
        pv.addEventListener("click", function() {
          step(-1);
        }, { signal });
      if (nx)
        nx.addEventListener("click", function() {
          step(1);
        }, { signal });
      tr.addEventListener("keydown", function(e) {
        if (e.key === "ArrowRight")
          step(1);
        if (e.key === "ArrowLeft")
          step(-1);
      }, { signal });
      let down = false, sx = 0, sl = 0;
      tr.addEventListener("pointerdown", function(e) {
        if (e.pointerType !== "mouse")
          return;
        down = true;
        sx = e.clientX;
        sl = tr.scrollLeft;
        tr.style.scrollSnapType = "none";
        tr.style.cursor = "grabbing";
      }, { signal });
      window.addEventListener("pointermove", function(e) {
        if (down)
          tr.scrollLeft = sl - (e.clientX - sx);
      }, opt);
      window.addEventListener("pointerup", function() {
        if (!down)
          return;
        down = false;
        tr.style.scrollSnapType = "";
        tr.style.cursor = "";
      }, { signal });
      upd();
    });
  }

  // packages/stage/src/puppets/life-loop.ts
  var IDLE_SLOW = 15000;
  var IDLE_REST = 45000;
  function lifeLoop(getRoots, isBusy, after, fps = () => 30, idleFor = () => 0) {
    let last = 0;
    const off = ticker.add(function(now) {
      STAGE.now = now;
      if (!STAGE.ambient || isBusy())
        return false;
      const idle = idleFor();
      if (idle > IDLE_REST)
        return false;
      const iv = 1000 / Math.max(1, fps() / (idle > IDLE_SLOW ? 2 : 1));
      if (now - last < iv - 4)
        return;
      last = now;
      getRoots().forEach(function(r) {
        const P = r.__pups;
        if (P)
          Object.keys(P).forEach(function(k) {
            const pp = P[k];
            if (pp.base && pp._o !== 0)
              pp.render(lifeOffsets(pp, pp.base), pp.baseO);
          });
        if (r.__liveCards)
          r.__liveCards(now);
      });
      if (after)
        after();
    }, PRIO.life);
    return { stop: off };
  }

  // packages/stage/src/fx/decor.ts
  var DECOR = ".rb-drift, .rb-sway, .rb-twinkle";
  function syncDecor(root, allowed) {
    const els = root.querySelectorAll(DECOR);
    if (!els.length)
      return;
    const seen = new Map;
    const visible = (el) => {
      for (let p = el;p && p !== root.parentElement; p = p.parentElement) {
        const hit = seen.get(p);
        if (hit !== undefined)
          return hit;
        const cs = getComputedStyle(p);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.01) {
          seen.set(p, false);
          return false;
        }
      }
      return true;
    };
    els.forEach((el) => {
      const run = allowed && visible(el);
      const v = run ? "" : "paused";
      if (el.style.animationPlayState !== v)
        el.style.animationPlayState = v;
    });
  }

  // packages/stage/src/runtime/quality.ts
  var TIER_NAMES = ["low", "medium", "high"];

  class Quality {
    opts;
    tier;
    ewma = 16.7;
    late = 0;
    samples = 0;
    last = 0;
    constructor(opts = {}) {
      this.opts = opts;
      const forced = TIER_NAMES.indexOf(opts.force || "");
      this.tier = forced >= 0 ? forced : Quality.guess();
    }
    static guess() {
      const n = typeof navigator !== "undefined" ? navigator : {};
      const cores = n.hardwareConcurrency || 4, mem = n.deviceMemory || 4;
      if (n.connection?.saveData)
        return 0;
      if (softwareRendering())
        return 0;
      if (cores <= 2 || mem <= 2)
        return 0;
      if (cores <= 4 || mem < 4)
        return 1;
      return 2;
    }
    get name() {
      return TIER_NAMES[this.tier];
    }
    get dprCap() {
      return [1, 1.5, 2][this.tier];
    }
    get ambientFps() {
      return [10, 24, 30][this.tier];
    }
    get resScale() {
      return [1, 1, 1][this.tier];
    }
    sample(now) {
      if (this.last && now > this.last) {
        const dt = Math.min(250, now - this.last);
        this.ewma += (dt - this.ewma) * 0.1;
        this.samples++;
        if (this.samples > 30 && this.ewma > 28)
          this.late++;
        else
          this.late = Math.max(0, this.late - 1);
        if (this.late > 20 && this.tier > 0) {
          this.tier = this.tier - 1;
          this.late = 0;
          this.samples = 0;
          this.ewma = 16.7;
          this.opts.onChange?.(this.tier);
        }
      }
      this.last = now;
    }
    pause() {
      this.last = 0;
    }
  }
  var soft = null;
  function softwareRendering() {
    if (soft != null)
      return soft;
    soft = false;
    try {
      if (typeof document === "undefined")
        return soft;
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) {
        soft = true;
        return soft;
      }
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const r = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
      soft = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(r);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      soft = false;
    }
    return soft;
  }

  // packages/stage/src/director/shell.ts
  var ARTBOARD = { d: { w: 1440, h: 900 }, m: { w: 390, h: 844 } };
  var MOBILE_BELOW = 640;
  function homeShell(o) {
    const m = o.mode === "m", A = ARTBOARD[o.mode];
    const h = o.vpH ? o.vpH + "px" : "100svh";
    const rail = m ? '<div class="rb-progress" aria-hidden="true"><i></i></div>' : '<nav class="rb-rail" aria-label="Story chapters" data-theme="light"><p class="rb-rail-n meta"><b>01</b> / ' + (CHAPTERS.length < 10 ? "0" : "") + CHAPTERS.length + "</p><ol>" + CHAPTERS.map((c, i) => '<li><button type="button" data-rb-ch="' + i + '" aria-label="Chapter ' + c.n + ": " + esc(c.label) + '"><i></i></button></li>').join("") + '</ol><span class="rb-rail-hint" aria-hidden="true">' + icon("arrow-down", 14) + "</span></nav>";
    const motion = '<button type="button" class="rb-motion" data-rb-motion aria-pressed="' + (o.motionOff ? "true" : "false") + '" style="' + (m ? "left:16px;bottom:16px" : "right:84px;bottom:28px") + '">' + icon(o.motionOff ? "play" : "close", 14) + "<span>" + (o.motionOff ? "Play motion" : "Pause motion") + "</span></button>";
    let html = '<div class="rb-vp" data-mode="' + o.mode + '" tabindex="-1" style="height:' + h + '"><div class="rb-navwrap' + (m ? " is-m" : "") + '">' + Navbar({ mobile: m }) + '</div><div class="rb-page">' + '<section class="rb-home" id="top" aria-label="The Rubaru story" aria-roledescription="story" style="position:relative;height:' + h + '"><div class="rb-stage" style="height:' + h + '">';
    o.worlds.forEach((w, i) => {
      html += '<div class="rb-world" data-w="' + i + '" id="w-' + w.name + '" data-theme="' + w.theme + '"' + (i === o.first ? "" : " hidden") + ' style="width:' + A.w + "px;height:" + A.h + 'px;transform-origin:0 0">' + (w.html || "") + "</div>";
    });
    html += '<div class="rb-cut" aria-hidden="true"></div>' + rail + motion + '<p class="rb-sr" aria-live="polite" data-rb-live></p></div></section>' + Footer({ size: o.mode }) + "</div></div>";
    return html;
  }
  var FIT_SCRIPT = `(function(){var d=document.documentElement;function f(){var w=innerWidth,h=innerHeight,m=w<${MOBILE_BELOW},W=m?${ARTBOARD.m.w}:${ARTBOARD.d.w},H=m?${ARTBOARD.m.h}:${ARTBOARD.d.h},s=Math.max(w/W,h/H);d.style.setProperty('--rb-s',s);d.style.setProperty('--rb-ox',(w-W*s)/2+'px');d.style.setProperty('--rb-oy',(h-H*s)/2+'px')}f();addEventListener('resize',f);var k=location.hash.slice(1);if(k&&k!=='${STOPS[0].id}'&&k!=='top')d.setAttribute('data-rb-deep','')})()`;

  // packages/stage/src/director/home.ts
  function mountHomepage(el, o) {
    const opt = o || {};
    o = opt;
    if (el.__rubaru)
      el.__rubaru.destroy();
    let vpW = o.width || el.clientWidth || window.innerWidth, vpH = o.height || el.clientHeight || window.innerHeight;
    const m = o.mode ? o.mode === "m" : vpW < MOBILE_BELOW;
    const AW = ARTBOARD[m ? "m" : "d"].w, AH = ARTBOARD[m ? "m" : "d"].h;
    const names = STORY;
    const defs = [];
    function world(i) {
      return defs[i] || (defs[i] = SCENES[names[i]](m));
    }
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let motionOff = false;
    try {
      motionOff = localStorage.getItem("rubaru:motion") === "off";
    } catch (e) {}
    let reduced = o.reducedMotion != null ? !!o.reducedMotion : !!(mq && mq.matches) || motionOff;
    let ambientOn = o.ambient != null ? !!o.ambient : true;
    const useHistory = o.history != null ? !!o.history : window.top === window;
    let start = typeof o.start === "number" ? o.start : stopIndex(o.start || "");
    if (start < 0 && useHistory)
      start = stopIndex((location.hash || "").slice(1));
    if (start < 0)
      start = 0;
    const ssr = el.querySelector('.rb-vp[data-mode="' + (m ? "m" : "d") + '"]');
    let adopted = false;
    if (ssr && !o.rebuild) {
      adopted = true;
      Array.prototype.slice.call(el.querySelectorAll(".rb-vp")).forEach(function(v) {
        if (v !== ssr)
          (v.closest("[data-rb-ssr]") || v).remove();
      });
      const host = ssr.closest("[data-rb-ssr]");
      if (host && host !== el) {
        el.appendChild(ssr);
        host.remove();
      }
      ssr.style.height = vpH + "px";
      if (CFG.uid < 1e5)
        CFG.uid = 1e5;
    } else {
      el.innerHTML = homeShell({ mode: m ? "m" : "d", vpH, first: -1, motionOff, worlds: names.map(function(n) {
        return { name: n, theme: WORLD_THEME[n], html: null };
      }) });
    }
    const qual = new Quality({ force: o.quality || null, onChange: function() {
      el.setAttribute("data-quality", qual.name);
      layout(vpW, vpH);
    } });
    el.setAttribute("data-quality", qual.name);
    const need = function(sel) {
      const x = el.querySelector(sel);
      if (!x)
        throw new Error("[stage] homepage shell is missing " + sel);
      return x;
    };
    const vp = need(".rb-vp"), home = need(".rb-home"), stage = need(".rb-stage"), nav = el.querySelector(".rb-nav");
    const roots = Array.from(el.querySelectorAll(".rb-world")), cutEl = need(".rb-cut"), railEl = el.querySelector(".rb-rail"), progEl = el.querySelector(".rb-progress i"), live = el.querySelector("[data-rb-live]");
    const scenes = [];
    const abort = new AbortController;
    const built = roots.map(function(r) {
      return r.childElementCount > 0;
    });
    function ensureWorld(i) {
      if (scenes[i])
        return;
      const w = world(i), r = roots[i];
      if (!built[i]) {
        r.innerHTML = w.html;
        built[i] = true;
      }
      r.setAttribute("data-theme", r.getAttribute("data-theme") || w.theme);
      scenes[i] = new WorldScene(r, { width: AW, height: AH, staticHooks: w.staticHooks });
      scenes[i].setView(view[0], view[1], view[2], view[3]);
      initCarousels(r, abort.signal);
      $all(r, ".rb-carousel-track").forEach(function(tr) {
        on(tr, "scroll", function() {
          carBusyUntil = now() + INPUT.carouselQuiet;
        }, { passive: true });
      });
    }
    let view = [0, 0, AW, AH];
    let res = 1, activeScenes = [];
    const themes = [];
    function activate(keep) {
      activeScenes.forEach(function(k) {
        if (keep.indexOf(k) < 0 && scenes[k])
          scenes[k].release();
      });
      keep.forEach(function(k) {
        ensureWorld(k);
        scenes[k].setResolution(res);
      });
      activeScenes = keep.slice();
    }
    const S = { state: "IDLE", index: start, target: null, dir: 0, tl: null, owns: true, modal: false, committedAt: 0, world: -1, p: 0, settleT: 0, idleT: 0 };
    let W = { last: 0, start: 0, acc: 0, used: false, hist: [] }, T = { active: false }, carBusyUntil = 0, carDown = false, lastInputAt = 0, fromPop = false;
    let logs = [], listeners = [];
    let activeAt = typeof performance !== "undefined" ? performance.now() : 0;
    function wake() {
      activeAt = now();
      ticker.request();
    }
    function now() {
      return window.performance && performance.now ? performance.now() : Date.now();
    }
    function log(type, d) {
      logs.push(Object.assign({ type, t: Math.round(now()), state: S.state, index: S.index }, d || {}));
      if (logs.length > 200)
        logs.shift();
    }
    function emit(type, d) {
      log(type, d);
      try {
        el.dispatchEvent(new CustomEvent("rubaru:" + type, { detail: Object.assign({ index: S.index, state: S.state }, d || {}) }));
      } catch (e) {}
    }
    function on(target, type, fn, opt) {
      target.addEventListener(type, fn, opt);
      listeners.push([target, type, fn, opt]);
    }
    function worldIndex(name) {
      return names.indexOf(name);
    }
    function layout(w, h) {
      vpW = w;
      vpH = h;
      bumpLayout();
      const sc = Math.max(vpW / AW, vpH / AH), ox = (vpW - AW * sc) / 2, oy = (vpH - AH * sc) / 2;
      vp.style.height = home.style.height = stage.style.height = vpH + "px";
      roots.forEach(function(r) {
        r.style.transform = "translate(" + nf(ox) + "px," + nf(oy) + "px) scale(" + Math.round(sc * 1e4) / 1e4 + ")";
      });
      const dpr = window.devicePixelRatio || 1;
      res = Math.round(sc * Math.min(dpr, qual.dprCap) * qual.resScale * 1000) / 1000;
      view = [-ox / sc, -oy / sc, vpW / sc, vpH / sc];
      scenes.forEach(function(sc2) {
        if (sc2)
          sc2.setView(view[0], view[1], view[2], view[3]);
      });
      activate(activeScenes.length ? activeScenes : [S.world >= 0 ? S.world : worldIndex(STOPS[start].w)]);
      cutEl.innerHTML = reduced ? "" : cutCover(Math.round(vpW), Math.round(vpH), m);
      cutEl.classList.toggle("is-fade", reduced);
    }
    function draw(wi, p, clock, rest) {
      ensureWorld(wi);
      if (wi !== S.world) {
        roots.forEach(function(r, k) {
          r.hidden = k !== wi;
        });
        S.world = wi;
        if (activeScenes.indexOf(wi) < 0)
          activate(activeScenes.concat([wi]));
      }
      STAGE.clock = clock == null ? null : clock;
      STAGE.rest = !!rest;
      try {
        world(wi).update(roots[wi], p);
      } finally {
        STAGE.clock = null;
        STAGE.rest = false;
      }
      S.p = p;
      const th = roots[wi].getAttribute("data-theme") || world(wi).theme;
      if (themes[wi] !== th) {
        themes[wi] = th;
        scenes[wi].themeChanged();
      }
      scenes[wi].flush();
      if (railEl && railEl.getAttribute("data-theme") !== th)
        railEl.setAttribute("data-theme", th);
    }
    function drawStop(i) {
      const st = STOPS[i];
      draw(worldIndex(st.w), st.p, null, true);
    }
    function chrome() {
      const st = STOPS[S.index], ch = CHAPTERS[st.ch];
      if (railEl) {
        const n = railEl.querySelector(".rb-rail-n b");
        if (n)
          n.textContent = ch.n;
        $all(railEl, "[data-rb-ch]").forEach(function(b, i) {
          if (i === st.ch)
            b.setAttribute("aria-current", "step");
          else
            b.removeAttribute("aria-current");
        });
      }
      if (progEl)
        progEl.style.transform = "scaleX(" + nf((S.index + 1) / STOPS.length) + ")";
      if (nav)
        nav.classList.toggle("is-compact", S.index > 0 || vp.scrollTop > 40);
    }
    function announce() {
      const st = STOPS[S.index], ch = CHAPTERS[st.ch];
      if (live)
        live.textContent = "Chapter " + ch.n + " of " + (CHAPTERS.length < 10 ? "0" : "") + CHAPTERS.length + ", " + ch.label + ": " + st.label;
    }
    function waiting(on) {
      if (railEl)
        railEl.classList.toggle("is-waiting", on);
    }
    function canAccept() {
      return S.state === "IDLE" || S.state === "SETTLING" && now() - S.committedAt >= INPUT.minSettle;
    }
    function settleNow() {
      clearTimeout(S.settleT);
      if (S.state === "SETTLING") {
        S.state = "IDLE";
        emit("idle");
        armHint();
      }
    }
    function armHint() {
      clearTimeout(S.idleT);
      waiting(false);
      if (S.index < STOPS.length - 1)
        S.idleT = setTimeout(function() {
          if (S.state === "IDLE")
            waiting(true);
        }, 2600);
    }
    function settle() {
      clearTimeout(S.settleT);
      (function check() {
        const t = now();
        if (S.state !== "SETTLING")
          return;
        if (t - lastInputAt >= INPUT.settleQuiet && t - S.committedAt >= INPUT.minSettle && !T.active) {
          S.state = "IDLE";
          emit("idle");
          armHint();
        } else
          S.settleT = setTimeout(check, 40);
      })();
    }
    function commit(to) {
      S.tl = null;
      S.index = to;
      S.target = null;
      qual.pause();
      lifeRest(now());
      drawStop(to);
      activate([S.world]);
      syncDecor(roots[S.world], !reduced && qual.tier > 0);
      S.state = "SETTLING";
      S.committedAt = now();
      wake();
      chrome();
      announce();
      if (useHistory && !fromPop) {
        try {
          history.pushState({ rbStop: to }, "", "#" + STOPS[to].id);
        } catch (e) {}
      }
      fromPop = false;
      emit("commit", { stop: STOPS[to].id });
      settle();
    }
    function begin(from, to, src, opts) {
      opts = opts || {};
      clearTimeout(S.settleT);
      clearTimeout(S.idleT);
      waiting(false);
      S.state = "TRANSITIONING";
      S.target = to;
      S.dir = to > from ? 1 : -1;
      lifeBusy(now());
      const cutIt = reduced || opts.cut || Math.abs(to - from) > 1;
      emit("transition", { from, to, dir: S.dir, src, cut: cutIt });
      if (cutIt) {
        S.tl = cut(to, function() {
          commit(to);
        });
        return;
      }
      const segs = transitionSegs(from, to), need = activeScenes.slice();
      segs.forEach(function(sg) {
        const k = worldIndex(sg.w);
        if (need.indexOf(k) < 0)
          need.push(k);
      });
      if (need.length !== activeScenes.length)
        activate(need);
      S.tl = Timeline(segs, function(w, p, ms) {
        qual.sample(ticker.now);
        draw(worldIndex(w), p, ms);
      }, function() {
        commit(to);
      }).play();
    }
    function cut(to, done) {
      let rects = Array.prototype.slice.call(cutEl.querySelectorAll("rect")), th = world(worldIndex(STOPS[to].w)).theme, t0 = 0, off = null, over = false, drawn = false;
      const dOut = reduced ? INPUT.fadeOut : INPUT.cutOut, dIn = reduced ? INPUT.fadeIn : INPUT.cutIn;
      cutEl.setAttribute("data-theme", th);
      function setCover(k) {
        if (reduced) {
          cutEl.style.opacity = String(nf(k));
          return;
        }
        const q = Math.floor(clamp(k, 0, 1) * 10) / 10;
        for (let i = 0;i < rects.length; i++)
          rects[i].style.opacity = +rects[i].getAttribute("data-t") < q || q >= 1 ? 1 : 0;
      }
      function frame(nw) {
        if (over)
          return false;
        if (!t0)
          t0 = nw;
        const t = nw - t0;
        if (t < dOut)
          setCover(t / dOut);
        else {
          if (!drawn) {
            setCover(1);
            drawStop(to);
            drawn = true;
          }
          if (t < dOut + dIn)
            setCover(1 - (t - dOut) / dIn);
          else {
            finish();
            return false;
          }
        }
        return true;
      }
      function stop() {
        if (off) {
          off();
          off = null;
        }
      }
      function finish() {
        if (over)
          return;
        over = true;
        stop();
        if (!drawn)
          drawStop(to);
        setCover(0);
        if (done)
          done();
      }
      off = ticker.add(frame, PRIO.cut);
      return { complete: finish, kill: function() {
        over = true;
        stop();
        setCover(0);
      } };
    }
    function navigate(dir, src) {
      if (S.modal)
        return false;
      if (!canAccept()) {
        log("ignored", { src, dir });
        return false;
      }
      if (S.state === "SETTLING")
        settleNow();
      const to = S.index + dir;
      if (to < 0) {
        log("edge", { src });
        return false;
      }
      if (to >= STOPS.length) {
        release(src);
        return false;
      }
      begin(S.index, to, src);
      return true;
    }
    function go(i, opts) {
      opts = opts || {};
      if (typeof i === "string")
        i = stopIndex(i);
      if (!(i >= 0 && i < STOPS.length) || S.modal)
        return false;
      if (!S.owns || vp.scrollTop > 1) {
        vp.scrollTop = 0;
        S.owns = true;
      }
      if (S.tl)
        S.tl.complete();
      if (i === S.index) {
        chrome();
        return true;
      }
      settleNow();
      begin(S.index, i, opts.src || "go", { cut: opts.cut != null ? opts.cut : Math.abs(i - S.index) > 1 });
      return true;
    }
    function release(src) {
      log("release", { src });
      S.owns = false;
      waiting(false);
      vp.scrollTo({ top: home.offsetHeight, behavior: reduced ? "auto" : "smooth" });
    }
    function inCarousel(t) {
      return !!(t && t.closest && t.closest("[data-rb-carousel]"));
    }
    function carouselBusy(t) {
      return carDown || t < carBusyUntil;
    }
    function scrollableY(t, dy) {
      for (let n = t;n && n !== vp && n.nodeType === 1; n = n.parentNode) {
        const cs = getComputedStyle(n);
        if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && n.scrollHeight > n.clientHeight + 1) {
          if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1)
            return true;
          if (dy < 0 && n.scrollTop > 0)
            return true;
        }
      }
      return false;
    }
    function rising(ad) {
      const h = W.hist;
      if (h.length < 3)
        return false;
      const avg = (h[h.length - 1] + h[h.length - 2] + h[h.length - 3]) / 3;
      return ad >= INPUT.risingMin && ad > avg * INPUT.risingRatio;
    }
    function onWheel(e) {
      if (S.modal) {
        e.preventDefault();
        return;
      }
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vpH : 1, dx = e.deltaX * k, dy = e.deltaY * k, t = now(), ad = Math.abs(dy);
      if (Math.abs(dx) > ad) {
        if (inCarousel(e.target))
          carBusyUntil = t + INPUT.carouselQuiet;
        return;
      }
      if (t - W.last > INPUT.burstGap) {
        W.acc = 0;
        W.used = false;
        W.hist = [];
        W.start = t;
      } else if (W.used && S.owns && S.state !== "TRANSITIONING" && t - S.committedAt > INPUT.risingAfter && rising(ad)) {
        W.acc = 0;
        W.used = false;
        W.hist = [];
        W.start = t;
      }
      W.last = t;
      lastInputAt = t;
      W.hist.push(ad);
      if (W.hist.length > 8)
        W.hist.shift();
      if (!S.owns)
        return;
      if (scrollableY(e.target, dy))
        return;
      e.preventDefault();
      if (W.used)
        return;
      if (carouselBusy(t)) {
        W.used = true;
        log("ignored", { src: "wheel", why: "carousel" });
        return;
      }
      W.acc += dy;
      if (Math.abs(W.acc) < INPUT.wheelThreshold)
        return;
      W.used = true;
      if (S.state === "SETTLING" && W.start > S.committedAt && t - S.committedAt >= INPUT.minSettle)
        settleNow();
      if (S.state === "IDLE")
        navigate(W.acc > 0 ? 1 : -1, "wheel");
      else
        log("ignored", { src: "wheel", why: S.state });
    }
    function onTouchStart(e) {
      lastInputAt = now();
      if (S.modal || e.touches.length > 1) {
        T = { active: true, fired: true };
        return;
      }
      const p = e.touches[0];
      T = { active: true, x0: p.clientX, y0: p.clientY, t0: now(), axis: null, fired: false, car: inCarousel(e.target), target: e.target };
    }
    function onTouchMove(e) {
      if (!T.active)
        return;
      lastInputAt = now();
      if (T.fired && T.axis === "y" && S.owns) {
        e.preventDefault();
        return;
      }
      if (T.fired)
        return;
      const p = e.touches[0], dx = p.clientX - (T.x0 || 0), dy = p.clientY - (T.y0 || 0);
      if (!T.axis && (Math.abs(dx) > 10 || Math.abs(dy) > 10))
        T.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (T.axis === "x") {
        if (T.car)
          carBusyUntil = now() + INPUT.carouselQuiet;
        return;
      }
      if (!S.owns || T.axis !== "y" || scrollableY(T.target, -dy))
        return;
      e.preventDefault();
      if (Math.abs(dy) >= INPUT.swipe) {
        T.fired = true;
        navigate(dy < 0 ? 1 : -1, "touch");
      }
    }
    function onTouchEnd() {
      if (!T.active)
        return;
      T.active = false;
      lastInputAt = now();
      if (S.state === "SETTLING")
        settle();
    }
    function onTouchEndFlick(e) {
      if (T.fired || T.axis !== "y" || !S.owns || S.modal)
        return;
      const p = e.changedTouches && e.changedTouches[0];
      if (!p)
        return;
      const dy = p.clientY - (T.y0 || 0), v = Math.abs(dy) / Math.max(1, now() - (T.t0 || 0));
      if (Math.abs(dy) >= INPUT.flickDist && v >= INPUT.flickSpeed) {
        T.fired = true;
        navigate(dy < 0 ? 1 : -1, "touch");
      }
    }
    function editable(t) {
      return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
    }
    function activatable(t) {
      return !!(t && t.closest && t.closest('button, a, summary, [role="button"]'));
    }
    function onKey(e) {
      if (e.defaultPrevented || editable(e.target))
        return;
      if (S.modal)
        return;
      const k = e.key, fwd = k === "ArrowDown" || k === "PageDown" || k === " " && !e.shiftKey, back = k === "ArrowUp" || k === "PageUp" || k === " " && e.shiftKey;
      if (k === " " && activatable(e.target))
        return;
      if (!S.owns)
        return;
      if (fwd || back) {
        e.preventDefault();
        if (e.repeat)
          return;
        lastInputAt = now();
        navigate(fwd ? 1 : -1, "key");
        return;
      }
      if (k === "Home") {
        e.preventDefault();
        go(0, { src: "key" });
      }
      if (k === "End") {
        e.preventDefault();
        go(STOPS.length - 1, { src: "key" });
      }
    }
    function onScroll() {
      const top = vp.scrollTop <= 1;
      if (top && !S.owns) {
        S.owns = true;
        W.used = true;
        T.fired = true;
        drawStop(S.index);
        chrome();
        emit("own", { owns: true });
      } else if (!top && S.owns) {
        S.owns = false;
        waiting(false);
        emit("own", { owns: false });
      }
      if (nav)
        nav.classList.toggle("is-compact", S.index > 0 || vp.scrollTop > 40);
    }
    let lb = null, lbFocus = null;
    function openLightbox(k) {
      const cards = $all(el, ".rb-world:not([hidden]) .rb-memcard");
      if (!cards.length)
        return;
      S.modal = true;
      lbFocus = document.activeElement;
      const box = document.createElement("div");
      box.className = "rb-lightbox";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", "Photos");
      stage.appendChild(box);
      lb = box;
      function show(i) {
        k = (i + cards.length) % cards.length;
        const c = cards[k], img = c.querySelector(".rb-media-img"), t = c.querySelector(".rb-media-title"), mm = c.querySelector("figcaption .meta");
        box.innerHTML = '<figure class="rb-lb-card"><div class="rb-lb-img">' + (img ? img.innerHTML : "") + '</div><figcaption><span class="heading-sm">' + esc(t ? t.textContent : "") + '</span><span class="meta">' + esc(mm ? mm.textContent : "") + " · " + (k + 1) + " / " + cards.length + "</span></figcaption></figure>" + IconButton({ icon: "close", label: "Close", className: "rb-lb-close", tone: "solid" }) + IconButton({ icon: "arrow-left", label: "Previous photo", className: "rb-lb-prev" }) + IconButton({ icon: "arrow", label: "Next photo", className: "rb-lb-next", tone: "solid" });
        const btn = (sel) => box.querySelector(sel);
        btn(".rb-lb-close")?.addEventListener("click", closeLightbox);
        btn(".rb-lb-prev")?.addEventListener("click", function() {
          show(k - 1);
        });
        btn(".rb-lb-next")?.addEventListener("click", function() {
          show(k + 1);
        });
        btn(".rb-lb-close")?.focus();
      }
      box.addEventListener("click", function(e) {
        if (e.target === box)
          closeLightbox();
      });
      box.addEventListener("keydown", function(e) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeLightbox();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          show(k - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          show(k + 1);
        } else if (e.key === "Tab") {
          const f = Array.from(box.querySelectorAll("button")), a = f.indexOf(document.activeElement);
          e.preventDefault();
          f[(a + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
        }
        e.stopPropagation();
      });
      show(k);
      emit("lightbox", { open: true });
    }
    function closeLightbox() {
      if (!lb)
        return;
      lb.remove();
      lb = null;
      S.modal = false;
      W.used = true;
      lastInputAt = now();
      if (lbFocus instanceof HTMLElement || lbFocus instanceof SVGElement)
        lbFocus.focus();
      emit("lightbox", { open: false });
    }
    on(vp, "wheel", onWheel, { passive: false });
    ["pointermove", "pointerdown", "keydown", "touchstart", "wheel", "scroll", "focusin"].forEach(function(t) {
      on(t === "keydown" || t === "focusin" ? document : vp, t, wake, { passive: true });
    });
    on(document, "visibilitychange", function() {
      if (!document.hidden)
        wake();
    });
    on(vp, "touchstart", onTouchStart, { passive: true });
    on(vp, "touchmove", onTouchMove, { passive: false });
    on(vp, "touchend", function(e) {
      onTouchEndFlick(e);
      onTouchEnd();
    }, { passive: true });
    on(vp, "touchcancel", onTouchEnd, { passive: true });
    on(document, "keydown", onKey);
    on(vp, "scroll", onScroll, { passive: true });
    on(vp, "pointerdown", function(e) {
      if (inCarousel(e.target))
        carDown = true;
      lastInputAt = now();
    });
    on(window, "pointerup", function() {
      if (carDown) {
        carDown = false;
        carBusyUntil = now() + INPUT.carouselQuiet;
      }
    });
    on(el, "click", function(e) {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a) {
        const id = a.getAttribute("href").slice(1);
        if (ANCHORS[id]) {
          e.preventDefault();
          go(ANCHORS[id], { src: "nav" });
          return;
        }
      }
      const b = e.target.closest && e.target.closest("[data-rb-ch]");
      if (b) {
        go(chapterStop(+b.getAttribute("data-rb-ch")), { src: "rail" });
        return;
      }
      if (e.target.closest && e.target.closest("[data-go]")) {
        navigate(1, "button");
        return;
      }
      const mc = e.target.closest && e.target.closest(".rb-memcard");
      if (mc && mc.tabIndex === 0) {
        openLightbox(+mc.getAttribute("data-mem"));
        return;
      }
      if (e.target.closest && e.target.closest("[data-rb-archive]")) {
        openLightbox(0);
      }
    });
    on(el, "keydown", function(e) {
      const mc = e.target.closest && e.target.closest(".rb-memcard");
      if (mc && mc.tabIndex === 0 && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openLightbox(+mc.getAttribute("data-mem"));
      }
    });
    if (useHistory)
      on(window, "popstate", function(e) {
        const i = e.state && e.state.rbStop != null ? e.state.rbStop : stopIndex((location.hash || "").slice(1));
        if (i >= 0 && i !== S.index) {
          fromPop = true;
          go(i, { src: "history" });
        }
      });
    if (mq && o.reducedMotion == null) {
      const mqf = function() {
        reduced = mq.matches;
        STAGE.ambient = ambientOn && !reduced;
        layout(vpW, vpH);
        drawStop(S.index);
      };
      on(mq, "change", mqf);
    }
    let rz = 0;
    if (!o.width)
      on(window, "resize", function() {
        clearTimeout(rz);
        rz = setTimeout(function() {
          const w = el.clientWidth || window.innerWidth, h = el.clientHeight || window.innerHeight, mm = o.mode ? o.mode === "m" : w < 640;
          if (S.tl)
            S.tl.complete();
          if (lb)
            closeLightbox();
          if (mm !== m) {
            mountHomepage(el, Object.assign({}, o, { start: S.index }));
            return;
          }
          layout(w, h);
          drawStop(S.index);
          chrome();
          emit("resize", { w, h });
        }, 120);
      });
    layout(vpW, vpH);
    STAGE.ambient = ambientOn && !reduced;
    lifeRest(now());
    const life = lifeLoop(function() {
      return S.world >= 0 ? [roots[S.world]] : [];
    }, function() {
      return S.state === "TRANSITIONING" || S.modal || !S.owns;
    }, function() {
      if (S.world >= 0)
        scenes[S.world].flush();
    }, function() {
      return qual.ambientFps;
    }, function() {
      return now() - activeAt;
    });
    const ssrWorld = adopted ? roots.findIndex(function(r, k) {
      return !r.hidden && built[k];
    }) : -1;
    drawStop(start);
    chrome();
    announce();
    syncDecor(roots[S.world], !reduced && qual.tier > 0);
    if (adopted) {
      document.documentElement.removeAttribute("data-rb-deep");
      if (ssrWorld === S.world && !reduced)
        scenes[S.world].planes.forEach(function(pl) {
          if (pl.puppets.length && pl.canvas.animate)
            pl.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" });
        });
    }
    let idleH = 0;
    const idle = window.requestIdleCallback || function(cb) {
      return setTimeout(function() {
        cb({ timeRemaining: function() {
          return 8;
        } });
      }, 200);
    };
    function prefetch() {
      const order = names.map(function(_, i) {
        return i;
      }).sort(function(a, b) {
        return Math.abs(a - S.world) - Math.abs(b - S.world) || b - a;
      });
      const next = order.find(function(i) {
        return !scenes[i];
      });
      if (next == null)
        return;
      idleH = idle(function() {
        if (!el.__rubaru)
          return;
        if (S.state !== "TRANSITIONING")
          ensureWorld(next);
        prefetch();
      }, { timeout: 4000 });
    }
    prefetch();
    const motionBtn = el.querySelector("[data-rb-motion]");
    function setMotion(off) {
      motionOff = off;
      try {
        localStorage.setItem("rubaru:motion", off ? "off" : "on");
      } catch (e) {}
      document.documentElement.setAttribute("data-motion", off ? "off" : "on");
      reduced = opt.reducedMotion != null ? !!opt.reducedMotion : !!(mq && mq.matches) || off;
      STAGE.ambient = ambientOn && !reduced;
      if (motionBtn) {
        motionBtn.setAttribute("aria-pressed", off ? "true" : "false");
        motionBtn.innerHTML = icon(off ? "play" : "close", 14) + "<span>" + (off ? "Play motion" : "Pause motion") + "</span>";
      }
      layout(vpW, vpH);
      if (S.state !== "TRANSITIONING")
        drawStop(S.index);
      syncDecor(roots[S.world], !reduced && qual.tier > 0);
      wake();
      emit("motion", { off });
    }
    if (motionBtn)
      on(motionBtn, "click", function(e) {
        e.stopPropagation();
        setMotion(!motionOff);
      });
    if (motionOff)
      document.documentElement.setAttribute("data-motion", "off");
    if (useHistory) {
      try {
        history.replaceState({ rbStop: start }, "", "#" + STOPS[start].id);
      } catch (e) {}
    }
    armHint();
    const api = {
      el,
      viewport: vp,
      stops: STOPS,
      chapters: CHAPTERS,
      transitions: TRANSITIONS,
      mode: m ? "m" : "d",
      state: function() {
        return S.state;
      },
      index: function() {
        return S.index;
      },
      stop: function() {
        return STOPS[S.index].id;
      },
      owns: function() {
        return S.owns;
      },
      reduced: function() {
        return reduced;
      },
      modal: function() {
        return S.modal;
      },
      next: function() {
        return navigate(1, "api");
      },
      prev: function() {
        return navigate(-1, "api");
      },
      go,
      log: logs,
      openLightbox,
      closeLightbox,
      frameAt: function(from, to, ms) {
        let segs = transitionSegs(from, to), acc = 0, total = 0;
        segs.forEach(function(s) {
          total += s.d;
        });
        ms = clamp(ms, 0, total);
        for (let i = 0;i < segs.length; i++) {
          const q = segs[i];
          if (ms <= acc + q.d || i === segs.length - 1) {
            draw(worldIndex(q.w), lerp(q.a, q.b, (EASE[q.e] || EASE.inOut)(clamp((ms - acc) / q.d, 0, 1))), ms);
            return total;
          }
          acc += q.d;
        }
        return total;
      },
      drawStop: function(i) {
        drawStop(i);
      },
      motion: function(off) {
        if (off == null)
          return !motionOff;
        setMotion(!off);
        return !motionOff;
      },
      built: function() {
        return scenes.map(function(x) {
          return !!x;
        });
      },
      quality: function() {
        return qual.name;
      },
      scenes,
      ambient: function(on) {
        if (on == null)
          return STAGE.ambient;
        STAGE.ambient = !!on && !reduced;
        ambientOn = !!on;
        if (S.state !== "TRANSITIONING")
          drawStop(S.index);
        wake();
        return STAGE.ambient;
      },
      destroy: function() {
        if (S.tl)
          S.tl.kill();
        clearTimeout(S.settleT);
        clearTimeout(S.idleT);
        clearTimeout(rz);
        life.stop();
        scenes.forEach(function(sc2) {
          if (sc2)
            sc2.destroy();
        });
        if (idleH)
          (window.cancelIdleCallback || clearTimeout)(idleH);
        listeners.forEach(function(l) {
          l[0].removeEventListener(l[1], l[2], l[3]);
        });
        listeners = [];
        abort.abort();
        el.__rubaru = null;
      }
    };
    el.__rubaru = api;
    return api;
  }
  // tools/parity/entry.ts
  globalThis.Rubaru = { mountHomepage, STOPS };
})();
