
/* the cycle frame for a walker: one step per `step` of progress, offset per character.
   STAGE.rest is set by the director while it renders a settled stop: every walker resolves to a clean stride
   (pose B or D), so a stable frame reads as an illustration of walking, never a half pose caught in passing. */
export const STAGE = { rest: false, clock: null, poseMs: 125, ambient: false, now: 0, resting: false };
