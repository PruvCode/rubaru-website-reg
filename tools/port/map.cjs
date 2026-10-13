// Where every top-level declaration of the prototype lands in the new packages.
// Keys are module paths relative to packages/; values are the declarations (by their prototype names).
module.exports = {
  drop: [
    // v2 renderers, superseded by the v3 rig
    'walkPoseV2', 'taper', 'hand2', 'lerpP', 'band', 'figureV2', 'packHanging', 'shoe2', 'figureSVGV2',
    // flip-book era helpers, no longer used by any world
    'flip', 'setFlip', 'walkFlip', 'poseFlip', 'cyc', 'restStride', 'stepF',
    // unused art and design-system preview plumbing
    'propSVG', 'lamp', 'discSVG', 'reactify', 'ROOT_W', 'WORLD_NAMES', 'BEATS', 'MOTION', 'sceneDOM', 'mountScene', 'mountSceneCard',
    // event detail pages are Astro pages now; their data lives in the content collection
    'EventPage', 'EVENT_DETAIL',
    // alias statements (the names are renamed instead)
    'CAST', 'figure'
  ],
  rename: { CAST2: 'CAST', POSES2: 'POSES', HAIR2: 'HAIR', WALK2: 'WALK', figure2: 'figure', figureSVG2: 'figureSVG' },
  modules: {
    'art/src/core/color.ts': ['HEX', 'CFG', 'col'],
    'art/src/core/svg.ts': ['nf', 'F', 'ST', 'path', 'circ', 'ell', 'rect', 'pline', 'grp', 'svgDoc', 'esc', 'uid', 'star4'],
    'art/src/core/math.ts': ['rad', 'rot', 'add', 'limbEnd', 'clamp', 'seg', 'lerp', 'ease', 'eo', 'stepQ', 'bump', 'rng', 'hashStr', 'cl01', 'cruiseE', 'EASES'],
    'art/src/core/icons.ts': ['ICON', 'icon'],
    'art/src/cast/cast.ts': ['BASE', 'hp', 'HAIR2', 'CAST2', 'ROLE_POSES', 'WALK2', 'torso2', 'face2', 'FACE0', 'headShape', 'head2', 'accBehind', 'accOver', 'accNeck', 'held2', 'packDown', 'footShadow', 'dandiyaStick', 'guitarShape'],
    'art/src/cast/poses.ts': ['POSES2', '#215', 'DANCE'],
    'art/src/rig/parts.ts': ['capD', 'capShadeD', 'swellD', 'segm', 'bandL', 'handsMarkup', 'armUpperMarkup', 'armForeMarkup', 'thighMarkup', 'shinMarkup', 'footMarkup', 'packMarkup', 'strapsMarkup', 'packHangMarkup', 'lanyardMarkup', 'cam2Markup', 'headVariantMarkup', 'cheekInsert', 'holdMarkup', 'shadowMarkup', 'rigOrder', 'rigViewParts'],
    'art/src/rig/solve.ts': ['handKind', 'VIEW_YAW', 'rigSolve', 'segXf', 'footXf', 'rigXf'],
    'art/src/rig/figure.ts': ['rigStatic', 'figure2', 'figureSVG2'],
    'art/src/rig/walk.ts': ['WALK_BETA', 'walkGeom', 'walkCycle', 'ik2', 'walkAt', 'backWalkAt', 'frontWalkAt', 'walkPose'],
    'art/src/rig/puppet-markup.ts': ['PUP_HEADS', 'puppetSVG', 'walkerSVG'],
    'art/src/motion/clock.ts': ['STAGE'],
    'art/src/motion/pose.ts': ['poseObj', 'lookOf', 'lerpArr', 'lerpPose', 'withP', 'mirrorPose', 'cardPose'],
    'art/src/motion/tracks.ts': ['resolveTrack', 'standFor', 'curveAt', 'walkSeg', 'act', 'actKey'],
    'art/src/motion/life.ts': ['LIFE', 'bumpT', 'lifeAmp', 'lifeRest', 'lifeBusy', 'lifeOffsets'],
    'art/src/world/kit.ts': ['PROPS', 'prop', 'stringLights', 'bunting', 'celShadow', 'building', 'celBlob', 'tree', 'bush', 'gateParts', 'haloSVG', 'ringsSVG', 'pixels', 'pixelEdge', 'pixelDissolve'],
    'art/src/world/scenery.ts': ['campus', 'foliage', 'stepsBand', 'pxCloud', 'nightSky', 'lampLit', 'wipeFrom'],
    'art/src/events/art.ts': ['partyWorld', 'garbaWorld', 'garbaRing', 'eventArt', 'selfieArt'],
    'ui/src/data.ts': ['ASSETS', 'EVENTS', 'ARCHIVE', 'MEDIA'],
    'ui/src/components.ts': ['BRAND_LINE', 'Logo', 'BrandLine', 'Button', 'IconButton', 'STATUS', 'StatusPill', 'GlassCard', 'Chip', 'SectionHeader', 'Navbar', 'MobileMenu', 'Footer'],
    'ui/src/cards.ts': ['EventCard', 'EventCarousel', 'MediaCard', 'MediaWall'],
    'stage/src/dom/refs.ts': ['$l', '$all', 'setT', 'setAttrC', 'setDispC'],
    'stage/src/dom/dissolve.ts': ['setDissolve'],
    'stage/src/scene/markup.ts': ['L', 'svgL', 'gridLines', 'typeBlock', 'abs', 'blob', 'actor', 'place'],
    'stage/src/puppets/puppet.ts': ['Puppet', '#183', '#184', '#185', 'nearestHead', 'pups'],
    'stage/src/puppets/perform.ts': ['perform', 'walkerAt'],
    'stage/src/puppets/life-loop.ts': ['lifeLoop'],
    'stage/src/puppets/dance.ts': ['cardPerformers'],
    'stage/src/fx/environment.ts': ['revealLines', 'lampsOn', 'rustle'],
    'stage/src/worlds/lengths.ts': ['WORLD_LEN'],
    'stage/src/worlds/gate.ts': ['worldGate'],
    'stage/src/worlds/quad.ts': ['worldQuad'],
    'stage/src/worlds/fest.ts': ['worldFest'],
    'stage/src/worlds/steps.ts': ['worldSteps'],
    'stage/src/story/scenes.ts': ['SCENES', 'STORY'],
    'stage/src/story/carousel.ts': ['initCarousels'],
    'stage/src/director/stops.ts': ['CHAPTERS', 'STOPS', 'TRANSITIONS', 'ANCHORS', 'INPUT', 'stopIndex', 'chapterStop', 'transitionSegs'],
    'stage/src/director/timeline.ts': ['EASE', 'Timeline'],
    'stage/src/director/cover.ts': ['cutCover'],
    'stage/src/director/home.ts': ['mountHomepage']
  }
};
