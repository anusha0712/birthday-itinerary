// Real MTA trunk-line colors (MTA graphic standards). Bullets on the page use these,
// so a reader who rides the train sees the colors they expect.
const TRUNK: [string, string, string][] = [
  ["ACE", "#0039A6", "#FFFDF8"],
  ["BDFM", "#FF6319", "#FFFDF8"],
  ["G", "#6CBE45", "#FFFDF8"],
  ["JZ", "#996633", "#FFFDF8"],
  ["L", "#A7A9AC", "#FFFDF8"],
  ["NQRW", "#FCCC0A", "#1A1A1A"],
  ["S", "#808183", "#FFFDF8"],
  ["123", "#EE352E", "#FFFDF8"],
  ["456", "#00933C", "#FFFDF8"],
  ["7", "#B933AD", "#FFFDF8"],
];

export function routeColor(route: string) {
  const hit = TRUNK.find(([set]) => set.includes(route));
  return { bg: hit?.[1] ?? "#1A1A1A", fg: hit?.[2] ?? "#FFFDF8" };
}

// The four days spell BEER in real lines: B (6 Av Express), E (8 Av Local) twice, R (Broadway Local).
export const LINES: Record<string, { color: string; ink: string; letter: string; service: string }> = {
  fri: { color: "#FF6319", ink: "#FFFDF8", letter: "B", service: "6 Av Express" },
  sat: { color: "#0039A6", ink: "#FFFDF8", letter: "E", service: "8 Av Local" },
  sun: { color: "#0039A6", ink: "#FFFDF8", letter: "E", service: "8 Av Local" },
  mon: { color: "#FCCC0A", ink: "#1A1A1A", letter: "R", service: "Broadway Local" },
};
