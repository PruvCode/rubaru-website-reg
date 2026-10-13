/* ── 99 exports ─────────────────────────────────────────────────────────────── */
var ROOT = typeof window !== 'undefined' ? window : globalThis;
var NS = ROOT.Rubaru || (ROOT.Rubaru = {});
var API = {
  version: '2.0.0', config: CFG, HEX: HEX, assets: ASSETS, col: col, icon: icon, star4: star4, svgDoc: svgDoc,
  /* characters */
  figure: figure, figureSVG: figureSVG, figure2: figure2, figureSVG2: figureSVG2, figureV2: figureV2, figureSVGV2: figureSVGV2, rigSolve: rigSolve, walkAt: walkAt, backWalkAt: backWalkAt, walkCycle: walkCycle,
  /* performance (v3): live rigs, tracks, ambient life */
  walkPoseV2: walkPoseV2, frontWalkAt: frontWalkAt, puppetSVG: puppetSVG, Puppet: Puppet, pups: pups, act: act, perform: perform, lerpPose: lerpPose, walkerSVG: walkerSVG, walkerAt: walkerAt, lifeOffsets: lifeOffsets, lifeLoop: lifeLoop, cardPerformers: cardPerformers, EASES: EASES, DANCE: DANCE, LIFE: LIFE, CAST2: CAST2, POSES2: POSES2, ROLE_POSES: ROLE_POSES, HAIR2: HAIR2, WALK2: WALK2, walkPose: walkPose, packDown: packDown, packHanging: packHanging, footShadow: footShadow, CAST: CAST, POSES: POSES, HAIR: HAIR,
  /* world */
  prop: prop, propSVG: propSVG, PROPS: PROPS, building: building, tree: tree, bush: bush, lamp: lamp, gateParts: gateParts,
  stringLights: stringLights, bunting: bunting, halo: haloSVG, rings: ringsSVG, campus: campus, foliage: foliage, stepsBand: stepsBand,
  pixels: pixels, pixelEdge: pixelEdge, pixelDissolve: pixelDissolve, setDissolve: setDissolve,
  /* ui (HTML strings) */
  html: { Logo: Logo, BrandLine: BrandLine, Button: Button, IconButton: IconButton, StatusPill: StatusPill, GlassCard: GlassCard, Chip: Chip,
    SectionHeader: SectionHeader, Navbar: Navbar, MobileMenu: MobileMenu, EventCard: EventCard, EventCarousel: EventCarousel,
    MediaCard: MediaCard, MediaWall: MediaWall, Footer: Footer, EventPage: EventPage, eventArt: eventArt, selfieArt: selfieArt },
  EVENTS: EVENTS, ARCHIVE: ARCHIVE, MEDIA: MEDIA, STATUS: STATUS,
  /* scenes */
  SCENES: SCENES, STORY: STORY, MOTION: MOTION, BEATS: BEATS, WORLDS: WORLD_NAMES, ANCHORS: ANCHORS,
  /* the director: discrete chapters */
  CHAPTERS: CHAPTERS, STOPS: STOPS, TRANSITIONS: TRANSITIONS, INPUT: INPUT, EASE: EASE, Timeline: Timeline, transitionSegs: transitionSegs, STAGE: STAGE,
  mountScene: mountScene, mountSceneCard: mountSceneCard, mountHomepage: mountHomepage, initCarousels: initCarousels,
  util: { clamp: clamp, seg: seg, lerp: lerp, ease: ease, eo: eo, setT: setT, setFlip: setFlip, place: place, walkFlip: walkFlip, poseFlip: poseFlip }
};
Object.keys(API).forEach(function (k) { NS[k] = API[k]; });
/* React components (thin wrappers over the HTML builders; need React on the page) */
['Logo', 'BrandLine', 'Button', 'StatusPill', 'GlassCard', 'SectionHeader', 'Navbar', 'EventCard', 'EventCarousel', 'MediaCard', 'MediaWall', 'Footer'].forEach(function (n) { NS[n] = reactify(API.html[n]); });
NS.Figure = reactify(function (p) { return figureSVG(p.character || 'fresher', { pose: p.pose, facing: p.facing, face: p.face, hold: p.hold, slump: p.slump, pack: p.pack, noPack: p.noPack, mono: p.mono, bare: p.bare, w: 140, h: 250, width: p.size ? p.size * 140 / 250 : 140, height: p.size || 250 }); });
NS.Prop = reactify(function (p) { return propSVG(p.name || 'guitar', p.size || 120); });
NS.Backdrop = reactify(function (p) { var w = p.width || 600, h = p.height || 400; return svgDoc('0 0 ' + w + ' ' + h, rect(0, 0, w, h, 0, p.canvas || 'cream-100') + haloSVG(w * 0.6, h * 0.5, h * 0.55, p.halo || 'mustard-500', 0.8) + ringsSVG(w * 0.6, h * 0.5, [h * 0.3, h * 0.42], 'line', 1), ' width="' + w + '" height="' + h + '"'); });
