// The rules behind the Companion Cube desktop demo. The real app asks a local
// language model; this stands in for it with the same choice to make: nudge or
// stay silent, and when unsure, stay silent. Kept free of the DOM for tests.

export type Kind = "work" | "research" | "drift" | "plan";
export type CalendarEvent = { title: string; from: number; to: number; type: "focus" | "break" | "meeting" };

// Minutes after noon.
export const START = 140;
export const END = 180;
export const CALENDAR: CalendarEvent[] = [
  { title: "Write history essay", from: 120, to: 165, type: "focus" },
  { title: "Break", from: 165, to: 180, type: "break" },
  { title: "Study group", from: 180, to: 225, type: "meeting" },
];
const HEADS_UP = 5; // minutes before a meeting
const SURE_WITH_CALENDAR = 5; // minutes of drift before speaking up
const SURE_ALONE = 8;

export const clock = (m: number) => `${Math.floor(m / 60) || 12}:${String(m % 60).padStart(2, "0")}`;
export const eventAt = (m: number) => CALENDAR.find((e) => m >= e.from && m < e.to);

export type Moment = {
  minute: number;
  kind: Kind;
  /** Minutes in a row spent drifting. */
  drifting: number;
  snoozedUntil: number;
  calendar: boolean;
  /** The meeting reminder has already been shown. */
  reminded: boolean;
};
export type Decision = { action: "silent" | "nudge" | "remind"; reason: string };

export function decide({ minute, kind, drifting, snoozedUntil, calendar, reminded }: Moment): Decision {
  const now = calendar ? eventAt(minute) : undefined;
  if (calendar && !reminded && CALENDAR.some((e) => e.type === "meeting" && minute >= e.from - HEADS_UP && minute < e.from)) {
    return { action: "remind", reason: "Study group is close." };
  }
  if (kind === "work") return { action: "silent", reason: "This is the essay." };
  if (kind === "research") return { action: "silent", reason: "It’s a video, but it’s about the essay." };
  if (kind === "plan") return { action: "silent", reason: "Checking the plan is fine." };
  if (now?.type === "break") return { action: "silent", reason: "The calendar says break. Enjoy the keyboards." };
  if (minute < snoozedUntil) return { action: "silent", reason: `Snoozed until ${clock(snoozedUntil)}.` };
  if (drifting < (now?.type === "focus" ? SURE_WITH_CALENDAR : SURE_ALONE)) {
    return { action: "silent", reason: "This might be drift. Waiting to be sure." };
  }
  return { action: "nudge", reason: now ? "Keyboards, during essay time." : "A while on keyboards, and the essay is still open." };
}
