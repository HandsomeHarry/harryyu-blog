import test from "node:test";
import assert from "node:assert/strict";
import { decide, clock } from "../src/lib/cube.ts";

const at = (o) => decide({ minute: 150, kind: "drift", drifting: 6, snoozedUntil: 0, calendar: true, reminded: false, ...o }).action;

test("research on the same video site is left alone", () => {
  assert.equal(at({ kind: "research", drifting: 30 }), "silent");
});
test("the calendar makes it surer, sooner", () => {
  assert.equal(at({}), "nudge");
  assert.equal(at({ calendar: false }), "silent");
  assert.equal(at({ calendar: false, drifting: 8 }), "nudge");
});
test("a break on the calendar is a break", () => {
  assert.equal(at({ minute: 168, drifting: 20 }), "silent");
  assert.equal(at({ minute: 168, drifting: 20, calendar: false }), "nudge");
});
test("snoozing holds until it runs out", () => {
  assert.equal(at({ snoozedUntil: 155 }), "silent");
  assert.equal(at({ snoozedUntil: 150 }), "nudge");
});
test("a meeting is announced once, and only with the calendar", () => {
  assert.equal(at({ minute: 175, kind: "work" }), "remind");
  assert.equal(at({ minute: 175, kind: "work", reminded: true }), "silent");
  assert.equal(at({ minute: 175, kind: "work", calendar: false }), "silent");
});
test("clock reads like a clock", () => {
  assert.equal(clock(140), "2:20");
  assert.equal(clock(5), "12:05");
});
