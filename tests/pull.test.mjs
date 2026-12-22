import test from "node:test";
import assert from "node:assert/strict";
import { stepOffset, MAX_OFFSET } from "../src/lib/pull.ts";

const zero = { x: 0, y: 0 };

test("the cursor moves toward the distraction", () => {
  const o = stepOffset(zero, zero, { x: 300, y: 0 }, 0.1);
  assert.ok(o.x > 0);
  assert.equal(o.y, 0);
});

test("the offset never exceeds its limit", () => {
  let o = zero;
  for (let i = 0; i < 1000; i++) o = stepOffset(o, o, { x: 5000, y: 5000 }, 0.05);
  assert.ok(Math.hypot(o.x, o.y) <= MAX_OFFSET + 1e-6);
});

test("with nothing pulling, the cursor returns to the pointer", () => {
  let o = { x: 100, y: -60 };
  for (let i = 0; i < 60; i++) o = stepOffset(o, o, null, 1 / 60);
  assert.ok(Math.hypot(o.x, o.y) < 1);
});

test("a smaller board can lower the limit", () => {
  let o = zero;
  for (let i = 0; i < 1000; i++) o = stepOffset(o, o, { x: 5000, y: 0 }, 0.05, 39);
  assert.ok(Math.hypot(o.x, o.y) <= 39 + 1e-6);
});
