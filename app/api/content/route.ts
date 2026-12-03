// Dev-only content API for the /edit page. Reads and rewrites the two JSON files
// the site renders from. Disabled in production: the deployed site is read-only.
import { readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import path from "node:path";

const DATA = path.join(process.cwd(), "data");
const FILES = { itinerary: "itinerary.json", copy: "copy.json" } as const;
const devOnly = () =>
  process.env.NODE_ENV === "production" ? new Response("Not found", { status: 404 }) : null;

export async function GET() {
  const blocked = devOnly();
  if (blocked) return blocked;
  const [itinerary, copy] = await Promise.all(
    Object.values(FILES).map(async (f) => JSON.parse(await readFile(path.join(DATA, f), "utf8")))
  );
  return Response.json({ itinerary, copy });
}

export async function PUT(request: Request) {
  const blocked = devOnly();
  if (blocked) return blocked;
  const body = (await request.json()) as { itinerary?: unknown; copy?: unknown };
  const it = body.itinerary as { person?: unknown; days?: unknown } | undefined;
  if (!it || typeof it !== "object" || !Array.isArray(it.days) || typeof body.copy !== "object" || !body.copy) {
    return Response.json({ error: "Expected { itinerary: { person, days[] }, copy: {} }" }, { status: 400 });
  }
  await Promise.all([
    writeFile(path.join(DATA, FILES.itinerary), JSON.stringify(body.itinerary, null, 2) + "\n"),
    writeFile(path.join(DATA, FILES.copy), JSON.stringify(body.copy, null, 2) + "\n"),
  ]);
  return Response.json({ ok: true });
}

// Re-geocode and re-route after an address changes (runs scripts/geo.mjs).
export async function POST() {
  const blocked = devOnly();
  if (blocked) return blocked;
  const out = await new Promise<{ ok: boolean; log: string }>((resolve) => {
    execFile(process.execPath, [path.join(process.cwd(), "scripts/geo.mjs")], { timeout: 180_000 }, (err, stdout, stderr) =>
      resolve({ ok: !err, log: (stdout + stderr).trim().split("\n").slice(-12).join("\n") })
    );
  });
  return Response.json(out, { status: out.ok ? 200 : 500 });
}
