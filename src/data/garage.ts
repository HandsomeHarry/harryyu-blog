// Work on the 1983 Porsche 944, newest first.
export type GarageEntry = {
  date: string;
  title: string;
  mileage: number;
  status: "done" | "in progress";
  summary: string;
  parts: string[];
};

export const garage: GarageEntry[] = [
  {
    date: "2026-08-20",
    title: "CarPlay dash housing",
    mileage: 148050,
    status: "in progress",
    summary:
      "The 944 predates touchscreens, so the dash has no place for navigation. I modeled a center-dash housing in Fusion 360 from measurements of the original opening and printed it in ABS for heat tolerance. It holds a motorcycle CarPlay unit.",
    parts: ["motorcycle CarPlay unit", "printed ABS housing (v1)", "wiring and fuses"],
  },
  {
    date: "2026-07-12",
    title: "Shifter rebuild",
    mileage: 147200,
    status: "done",
    summary:
      "Short shifter, refreshed linkage, new boots. The 944 now shifts like a rifle bolt.",
    parts: ["short shifter kit", "shift linkage bushings", "shift boot", "nylon cup"],
  },
  {
    date: "2026-05-03",
    title: "Kenwood cassette deck to VDO Bluetooth",
    mileage: 146100,
    status: "done",
    summary:
      "A reversible install with no cut wires. The original Kenwood deck is boxed and shelved.",
    parts: ["VDO single-DIN Bluetooth head unit", "wiring harness adapter", "dash trim ring"],
  },
];
