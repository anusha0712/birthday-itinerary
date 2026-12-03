import geo from "@/data/geo.json";

export type Leg = { coords: [number, number][]; miles: number; minutes: number };

const points = geo.points as unknown as Record<string, [number, number]>;
const routes = geo.routes as unknown as Record<string, Leg[]>;

export function pointFor(address: string): [number, number] {
  const p = points[address];
  if (!p) throw new Error(`No coordinates for "${address}". Run npm run geo.`);
  return p;
}

export function legsFor(eventId: string): Leg[] {
  return routes[eventId] ?? [];
}

export function walkMinutes(eventId: string) {
  return legsFor(eventId).reduce((a, l) => a + l.minutes, 0);
}

export function mapsLink(name: string, address: string) {
  const q = encodeURIComponent(`${name}, ${address}, New York, NY`);
  return `https://maps.apple.com/?q=${q}`;
}

export function googleLink(name: string, address: string) {
  const q = encodeURIComponent(`${name}, ${address}, New York, NY`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
