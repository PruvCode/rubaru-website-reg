import type { CanvasPuppet } from '../render/canvas-puppet';

/**
 * The live puppets of a world, by id. The world's scene registers a CanvasPuppet for every `[data-pup]` element
 * when it splits the world (see render/scene.ts), so this is a lookup, never a DOM walk.
 */
export function pups(root: Element): Record<string, CanvasPuppet> {
  return (root as unknown as { __pups?: Record<string, CanvasPuppet> }).__pups || {};
}
