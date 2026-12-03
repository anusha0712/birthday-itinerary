import { writeFile, readFile } from "node:fs/promises";
// Precompute venue coordinates + walking routes for every crawl.
// Usage: npm run geo   (writes data/geo.json)
// Nominatim: 1 request/second, generic UA. Valhalla: public FOSSGIS instance, pedestrian costing.
const { days } = JSON.parse(await readFile(new URL("../data/itinerary.json", import.meta.url), "utf8"));

const UA = "birthday-itinerary-geo/0.1";
const OUT = new URL("../data/geo.json", import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let cache = { points: {}, routes: {} };
try {
  cache = JSON.parse(await readFile(OUT, "utf8"));
} catch {}

async function geocode(stop) {
  const key = stop.address;
  if (cache.points[key]) return cache.points[key];
  const q = new URLSearchParams({
    street: stop.address,
    city: "Manhattan",
    state: "NY",
    country: "USA",
    format: "json",
    limit: "1",
  });
  await sleep(1100);
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, {
    headers: { "User-Agent": UA },
  });
  const json = await res.json();
  if (!json[0]) throw new Error(`No geocode for ${stop.name} (${stop.address})`);
  const pt = [Number(Number(json[0].lon).toFixed(6)), Number(Number(json[0].lat).toFixed(6))];
  console.log(`  ${stop.name.padEnd(28)} ${pt.join(", ")}`);
  cache.points[key] = pt;
  return pt;
}

// Valhalla returns polyline6
function decode(str, precision = 6) {
  let index = 0, lat = 0, lng = 0;
  const coords = [];
  const factor = 10 ** precision;
  while (index < str.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, byte;
      do {
        byte = str.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (which === 0) lat += delta;
      else lng += delta;
    }
    coords.push([Number((lng / factor).toFixed(6)), Number((lat / factor).toFixed(6))]);
  }
  return coords;
}

async function route(points) {
  const body = {
    locations: points.map(([lon, lat]) => ({ lon, lat })),
    costing: "pedestrian",
    units: "miles",
  };
  const res = await fetch(
    `https://valhalla1.openstreetmap.de/route?json=${encodeURIComponent(JSON.stringify(body))}`,
    { headers: { "User-Agent": UA } }
  );
  if (!res.ok) throw new Error(`Valhalla ${res.status}: ${await res.text()}`);
  const json = await res.json();
  const legs = json.trip.legs.map((leg) => ({
    coords: decode(leg.shape),
    miles: Number(leg.summary.length.toFixed(2)),
    minutes: Math.max(1, Math.round(leg.summary.time / 60)),
  }));
  return legs;
}

const out = { points: cache.points, routes: {} };
for (const day of days) {
  for (const ev of day.events) {
    const list = ev.stops ?? (ev.venue ? [ev.venue] : []);
    console.log(`${day.long} / ${ev.title}`);
    const pts = [];
    for (const s of list) pts.push(await geocode(s));
    // when some stops are marked key, the walking route covers only those (they come first in the list)
    const routed = ev.stops?.some((s) => s.key) ? pts.slice(0, ev.stops.filter((s) => s.key).length) : pts;
    if (ev.stops && routed.length > 1) {
      out.routes[ev.id] = await route(routed);
      const total = out.routes[ev.id].reduce((a, l) => a + l.minutes, 0);
      console.log(`  route: ${out.routes[ev.id].length} legs, ~${total} min walking`);
    }
  }
}
await writeFile(OUT, JSON.stringify(out, null, 1) + "\n");
console.log("wrote data/geo.json");
