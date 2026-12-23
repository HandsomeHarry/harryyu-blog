import test from "node:test";
import assert from "node:assert/strict";
import { newHorse, stepHorse, isSplit, FINISH, MAX_TRIPS } from "../src/lib/horse.ts";

const run = (horse, held, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) horse = stepHorse(horse, new Set(held), 1 / 60);
  return horse;
};
const SIDES = ["Left", "Right"];

test("a horse left alone comes to a stop", () => {
  const h = run(newHorse(), [], 2);
  assert.equal(run(h, [], 2).distance, h.distance);
});

test("front leg first reaches the finish without a trip", () => {
  let h = newHorse();
  for (let i = 0; i < 60 && h.distance < FINISH; i++) {
    for (const side of SIDES) {
      h = run(h, [`front${side}`], 0.15);
      h = run(h, [`front${side}`, `back${side}`], 0.35);
    }
  }
  assert.ok(h.distance >= FINISH);
  assert.equal(h.trips, 0);
});

test("going slow is always safe, even with the wrong leg first", () => {
  let h = newHorse();
  for (let i = 0; i < 20; i++) {
    for (const side of SIDES) {
      h = run(h, [], 1.5);
      h = run(h, [`back${side}`], 0.6);
    }
  }
  assert.ok(h.distance > 5);
  assert.equal(h.trips, 0);
});

test("breaking rhythm at speed trips the horse until it splits, and never past it", () => {
  let h = newHorse();
  for (let i = 0; i < 20; i++) {
    for (const side of SIDES) {
      h = run(h, [`front${side}`, `back${side}`], 0.3);
    }
    h = run(h, [], 0.25);
    h = run(h, ["backLeft"], 0.45);
  }
  assert.ok(isSplit(h));
  assert.equal(h.trips, MAX_TRIPS);
});
