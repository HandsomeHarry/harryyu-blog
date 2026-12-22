// Two people in a horse costume on a dance pad: one arrow per leg. Kept free of
// the DOM so it can be tested.
// Holding an arrow swings that leg forward. Letting go plants it, and planted
// legs push the horse along. Going slow is always safe: a back leg that meets
// its front leg just stops there. At speed it trips, and the costume can only
// take so many trips.

export type Leg = "backLeft" | "frontLeft" | "backRight" | "frontRight";
export const LEGS: Leg[] = ["backLeft", "frontLeft", "backRight", "frontRight"];
export const MAX_TRIPS = 3;
export const FINISH = 20; // meters
export const SAFE_SPEED = 0.9; // meters per second

const SWING = 5; // leg travel per second while lifted
const PUSH = 2.2; // leg travel per second while planted
const STRIDE = 0.55; // meters of ground per unit of leg travel
const REACH = 1.3; // how far a back leg can pass its front leg before they meet
const SETTLE = 3; // how quickly the horse picks up and loses speed

export type Horse = {
  /** Each leg runs from -1, stretched behind, to 1, reaching ahead. */
  legs: Record<Leg, number>;
  distance: number;
  /** Smoothed, in meters per second. */
  speed: number;
  trips: number;
};

export const newHorse = (): Horse => ({
  legs: { backLeft: 0, frontLeft: 0, backRight: 0, frontRight: 0 },
  distance: 0,
  speed: 0,
  trips: 0,
});

export const isSplit = (horse: Horse) => horse.trips >= MAX_TRIPS;

export function stepHorse(horse: Horse, held: ReadonlySet<Leg>, dt: number): Horse {
  const legs = { ...horse.legs };
  let { speed, trips } = horse;
  let moved = 0;

  for (const leg of LEGS) {
    if (held.has(leg)) {
      legs[leg] = Math.min(1, legs[leg] + SWING * dt);
    } else {
      const next = Math.max(-1, legs[leg] - PUSH * dt);
      moved += (legs[leg] - next) * STRIDE;
      legs[leg] = next;
    }
  }
  if (dt > 0) speed += (moved / dt - speed) * (1 - Math.exp(-SETTLE * dt));

  // Two halves have nothing left to trip over.
  if (!isSplit(horse)) {
    for (const [back, front] of [["backLeft", "frontLeft"], ["backRight", "frontRight"]] as const) {
      if (!held.has(back) || legs[back] - legs[front] <= REACH) continue;
      if (speed > SAFE_SPEED) {
        trips++;
        speed = 0;
        legs[back] = legs[front] = -1;
      } else {
        legs[back] = legs[front] + REACH;
      }
    }
  }
  return { legs, distance: horse.distance + moved, speed, trips: Math.min(trips, MAX_TRIPS) };
}
