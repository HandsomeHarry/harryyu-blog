// The physics of the reading minigame, kept free of the DOM so it can be tested.
// The drawn cursor is the player's pointer plus an offset. The offset is dragged
// toward whatever is distracting them, so staying on a word takes counter-steering.

export type Point = { x: number; y: number };

export const PULL_SPEED = 175; // px per second toward the distraction
export const MAX_OFFSET = 130; // the furthest the cursor can stray from the pointer
const RECOVERY = 0.35; // fraction of the offset that relaxes per second

export function stepOffset(offset: Point, cursor: Point, target: Point | null, dt: number, limit = MAX_OFFSET): Point {
  const relax = Math.exp(-(target ? RECOVERY : 6) * dt);
  let x = offset.x * relax;
  let y = offset.y * relax;
  if (target) {
    const dx = target.x - cursor.x;
    const dy = target.y - cursor.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 1) {
      const move = Math.min(distance, PULL_SPEED * dt);
      x += (dx / distance) * move;
      y += (dy / distance) * move;
    }
  }
  const length = Math.hypot(x, y);
  return length > limit
    ? { x: (x / length) * limit, y: (y / length) * limit }
    : { x, y };
}
