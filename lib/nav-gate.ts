/**
 * The hero's pinned scene tells the nav where it is, so the nav never changes shape while the hero
 * photo is moving. `rest`: the photo is full bleed, nothing has moved. `moving`: the photo is on
 * its way to (or back from) its tile. `tile`: it has arrived. With no pinned scene (phones, reduced
 * motion, inner pages) the phase is null and the nav goes by scroll position alone.
 */
export type HeroPhase = "rest" | "moving" | "tile";

let phase: HeroPhase | null = null;
const listeners = new Set<(p: HeroPhase | null) => void>();

export const heroPhase = () => phase;

export function setHeroPhase(next: HeroPhase | null) {
  if (next === phase) return;
  phase = next;
  listeners.forEach((fn) => fn(next));
}

export function onHeroPhase(fn: (p: HeroPhase | null) => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
