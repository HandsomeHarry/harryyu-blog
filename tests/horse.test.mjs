import test from "node:test";
import assert from "node:assert/strict";
import { newHorse, stepHorse, isSplit, FINISH, MAX_CLASHES } from "../src/lib/horse.ts";

const run = (horse, held, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) horse = stepHorse(horse, new Set(held), 1 / 60);
  return horse;
};

test("a horse left alone comes to a stop", () => {
  const h = run(newHorse(), [], 2);
  assert.equal(run(h, [], 2).distance, h.distance);
});

test("front leg first walks to the finish without a clash", () => {
  let h = newHorse();
  for (let i = 0; i < 40 && h.distance < FINISH; i++) {
    for (const side of ["Left", "Right"]) {
      h = run(h, [`front${side}`], 0.15);
      h = run(h, [`front${side}`, `back${side}`], 0.35);
    }
  }
  assert.ok(h.distance >= FINISH);
  assert.equal(h.clashes, 0);
});

test("back leg first clashes until the horse splits, and never past it", () => {
  let h = run(newHorse(), [], 1);
  for (let i = 0; i < MAX_CLASHES + 3; i++) {
    h = run(h, ["backLeft"], 0.4);
    h = run(h, [], 1);
  }
  assert.ok(isSplit(h));
  assert.equal(h.clashes, MAX_CLASHES);
});
