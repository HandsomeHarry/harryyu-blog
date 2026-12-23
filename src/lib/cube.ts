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
export type Decision = { nudge: boolean; reason: string };

export function decide({ minute, kind, drifting, snoozedUntil }: Moment): Decision {
  const quiet = (reason: string) => ({ nudge: false, reason });
  if (kind === "work") return quiet("This is the essay.");
  if (kind === "research") return quiet("It’s a video, but it’s about the essay.");
  if (kind === "cube") return quiet("Nothing to say. You’re already here.");
  if (minute < snoozedUntil) return quiet(`Snoozed until ${clock(snoozedUntil)}.`);
  if (drifting < SURE) return quiet("This might be drift. Waiting to be sure.");
  return { nudge: true, reason: "A while on keyboards, and the essay is still open." };
}
