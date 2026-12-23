// The rules behind the Companion Cube desktop demo. The real app asks a local
// language model; this stands in for it with the same choice to make: nudge or
// stay silent, and when unsure, stay silent. Kept free of the DOM for tests.

export type Kind = "work" | "research" | "drift" | "cube";

export const START = 140; // minutes after noon
export const SURE = 4; // minutes of drift before speaking up

export const clock = (m: number) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")}`;

export type Moment = {
  minute: number;
  kind: Kind;
  /** Minutes in a row spent drifting. */
  drifting: number;
  snoozedUntil: number;
};

/** Whether to speak up. Work and research are left alone, however long they run. */
export const nudge = ({ minute, kind, drifting, snoozedUntil }: Moment) =>
  kind === "drift" && minute >= snoozedUntil && drifting >= SURE;
