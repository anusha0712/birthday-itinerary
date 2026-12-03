// Each day runs as its own line, using the real MTA trunk colors so the bullets are accurate.
// F (6th Ave line) is orange; S (the shuttles) is gray. Both take white lettering.
export const LINES: Record<string, { color: string; ink: string; letter: string }> = {
  fri: { color: "#FF6319", ink: "#FFFDF8", letter: "F" },
  sat: { color: "#808183", ink: "#FFFDF8", letter: "S" },
  sun: { color: "#EE352E", ink: "#FFFDF8", letter: "1" },
  mon: { color: "#0039A6", ink: "#FFFDF8", letter: "C" },
};
