import test from "node:test";
import assert from "node:assert/strict";
import { decide, clock, SURE } from "../src/lib/cube.ts";

const nudges = (o) => decide({ minute: 150, kind: "drift", drifting: SURE, snoozedUntil: 0, ...o }).nudge;

test("it waits until it is sure", () => {
  assert.equal(nudges({ drifting: SURE - 1 }), false);
  assert.equal(nudges({}), true);
});
test("research on the same video site is left alone", () => {
  assert.equal(nudges({ kind: "research", drifting: 30 }), false);
});
test("snoozing holds until it runs out", () => {
  assert.equal(nudges({ snoozedUntil: 155 }), false);
  assert.equal(nudges({ snoozedUntil: 150 }), true);
});
test("clock reads like a clock", () => {
  assert.equal(clock(140), "2:20");
  assert.equal(clock(5), "12:05");
  assert.equal(clock(725), "12:05");
});
