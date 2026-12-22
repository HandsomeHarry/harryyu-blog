// A horse on a dance pad: one arrow per leg. Kept free of the DOM so it can be tested.
// Holding an arrow swings that leg forward. Letting go plants it, and planted
// legs push the horse along. A back leg swung into a planted front leg clashes,
// and after enough clashes the horse comes apart.

export type Leg = "backLeft" | "frontLeft" | "backRight" | "frontRight";
export const LEGS: Leg[] = ["backLeft", "frontLeft", "backRight", "frontRight"];
export const MAX_CLASHES = 3;
export const FINISH = 20; // meters

const SWING = 5; // leg travel per second while lifted
const PUSH = 2.2; // leg travel per second while planted
const STRIDE = 0.55; // meters of ground per unit of leg travel
const REACH = 1.3; // how far a back leg can pass its front leg before they hit

export type Horse = {
  /** Each leg runs from -1, stretched behind, to 1, reaching ahead. */
  legs: Record<Leg, number>;
  distance: number;
  clashes: number;
};

export const newHorse = (): Horse => ({
  legs: { backLeft: 0, frontLeft: 0, backRight: 0, frontRight: 0 },
  distance: 0,
  clashes: 0,
});

export const isSplit = (horse: Horse) => horse.clashes >= MAX_CLASHES;

export function stepHorse(horse: Horse, held: ReadonlySet<Leg>, dt: number): Horse {
  const legs = { ...horse.legs };
  let { distance, clashes } = horse;

  for (const leg of LEGS) {
    if (held.has(leg)) {
      legs[leg] = Math.min(1, legs[leg] + SWING * dt);
    } else {
      const next = Math.max(-1, legs[leg] - PUSH * dt);
      distance += (legs[leg] - next) * STRIDE;
      legs[leg] = next;
    }
  }

  // Two halves have nothing left to trip over.
  if (clashes < MAX_CLASHES) {
    for (const [back, front] of [["backLeft", "frontLeft"], ["backRight", "frontRight"]] as const) {
      if (held.has(back) && legs[back] - legs[front] > REACH) {
        clashes++;
        // Both legs are knocked back, so one mistake counts once.
        legs[back] = legs[front] = -1;
      }
    }
  }
  return { legs, distance, clashes };
}
