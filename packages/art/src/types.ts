/**
 * Domain types for the character system.
 *
 * Coordinates are in rig units (a standing character is about 210 units tall, feet at y = 0, up is −y).
 * Angles are degrees: 0 points straight down, positive rotates toward screen right.
 */

export type Vec2 = [number, number];
/** A limb as two joint angles: [proximal, distal] (shoulder/elbow or hip/knee). */
export type Limb = [number, number];
/** Camera-relative body view. Yaw: front 0, three-quarter 0.5, side 1, back 2. */
export type View = 'front' | 'three' | 'side' | 'back';
/** How a hand is shown: open by default, or hidden on a strap / in a pocket, or a gesture. */
export type HandKind = 'open' | 'strap' | 'pocket' | 'point' | 'wave';
export type Hand = HandKind | '' | (string & {});
/** Backpack state over the story arc: both straps → one strap → carried in the hand → off. */
export type PackMode = 'both' | 'one' | 'hand' | 'off' | (string & {});
export type Side = 'L' | 'R';

/**
 * A pose. Every field is optional; missing values fall back to a neutral stance.
 * Live fields (look, twist, breath …) are added by tracks and ambient life on top of the authored poses.
 */
export interface Pose {
  view?: View;
  /** Arms [screen-left, screen-right]; in side and 3/4 views the first is the far limb. */
  a?: [Limb, Limb];
  /** Legs [screen-left, screen-right]. */
  l?: [Limb, Limb];
  lean?: number;
  head?: number;
  hipShift?: number;
  bounce?: number;
  /** 0 = open and upright … 1 = guarded and curled in. */
  slump?: number;
  hands?: [Hand, Hand];
  face?: string;
  hold?: string | null;
  pack?: PackMode;
  packHand?: Side;
  /** Seat height (hip above the ground) when sitting. */
  sit?: number;
  /** 0…1 progress of sitting down. */
  sitT?: number;
  legs?: boolean;
  legScale?: number;
  lift?: Side;
  short?: boolean;
  behindHead?: Side | null;
  headTurn?: boolean;
  headView?: View;
  headLift?: number;
  noPosture?: boolean;
  /** Head yaw relative to the body, −2…2. */
  look?: number;
  /** Shoulder counter-rotation in px. */
  twist?: number;
  /** Foot tilt [l, r] in degrees, + toe down. */
  foot?: Vec2;
  /** Back-view lifted leg amount [l, r]. */
  liftK?: Vec2;
  /** Legs are already solved (walk cycles): skip posture. */
  ik?: boolean;
  walk?: boolean;
  breath?: number;
  shrug?: number;
  packRot?: number;
  lanyard?: number;
  blink?: number;
  /** Screen x computed by a walk segment (internal). */
  __x?: number;
}

export interface FaceShape {
  jaw: number;
  chin: number;
  eye: Vec2;
  brow: number;
  browFlat?: boolean;
  nose?: 'strong' | (string & {});
}

export interface Body {
  leg: number;
  torso: number;
  arm: number;
  sh: number;
  waist: number;
  hip: number;
  neckW: number;
}

/** Per-character offsets added to every standing pose. */
export interface Posture {
  knee?: number;
  lean?: number;
  leanF?: number;
  hipShift?: number;
  stance?: number;
  open?: number;
  neck?: number;
  head?: number;
  headFwd?: number;
  turnout?: number;
}

export interface CastMember {
  id: string;
  name: string;
  role: string;
  /** Strangers (crowd figures) have no note, accent or face: they are drawn in one flat tint. */
  note?: string;
  skin: string;
  /** Head radii [rx, ry]. */
  head: Vec2;
  hair: string;
  accent?: string;
  face?: FaceShape;
  body: Body;
  top: Record<string, any>;
  bottom: Record<string, any>;
  shoes: Record<string, any>;
  acc: string[];
  posture: Posture;
  [extra: string]: any;
}

export type EaseName = 'linear' | 'inOut' | 'out' | 'in' | 'back' | 'antic' | 'soft' | 'cruise' | 'cruiseIn' | 'cruiseOut';
export type EaseFn = (t: number) => number;

/** A walk segment that starts at a track key. */
export interface WalkSpec {
  dist?: number;
  /** Ground offset at p (the ground layer's own movement), so planted feet never skate. */
  ground?: (p: number) => number;
  back?: boolean;
  front?: boolean;
  cycle?: number;
  slump?: number;
  enter?: boolean;
  exit?: boolean;
  phase?: number;
  pack?: PackMode;
  hands?: [Hand, Hand];
  looks?: Array<[number, number]>;
  faces?: Array<[number, string]>;
  head?: Array<[number, number]>;
}

export interface IdleSpec {
  groove?: boolean;
  talk?: number;
  laugh?: boolean;
}

/** One key of an actor's performance over the stop progress p (0…1). Missing values inherit from the previous key. */
export interface TrackKey {
  p: number;
  x?: number;
  y?: number;
  s?: number;
  /** Facing: 1 or −1. */
  f?: number;
  /** Opacity. */
  o?: number;
  pose?: string | Pose;
  look?: number | null;
  face?: string | null;
  /** Slump override. */
  sl?: number | null;
  pack?: PackMode | null;
  hold?: string | null;
  head?: number | null;
  glance?: number;
  ease?: EaseName | null;
  fAt?: number | null;
  faceAt?: number | null;
  lookAt?: number | null;
  overlap?: boolean;
  walk?: true | WalkSpec | null;
  act?: string | null;
  idle?: IdleSpec;
  [extra: string]: any;
}
export type Track = TrackKey[] & { __r?: TrackKey[] };

/** An actor at one moment of a track. */
export interface ActorFrame {
  x: number;
  y: number;
  s: number;
  f: number;
  o: number;
  P: Pose;
  act?: string | null;
  glance?: number;
  idle?: IdleSpec;
}

/** What ambient life needs to know about a puppet. */
export interface LifeSubject {
  seed: number;
  ch: string;
  mono?: boolean;
  glanceTo?: number | null;
  idle?: IdleSpec | null;
}
