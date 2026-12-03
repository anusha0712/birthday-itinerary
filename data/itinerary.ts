// Types for the itinerary. The content itself lives in itinerary.json so the
// /edit page (dev only) can rewrite it. After changing an address, run `npm run geo`.

export type Stop = {
  id: string;
  name: string;
  address: string;
  /** neighborhood-ish cross streets, shown under the name */
  cross?: string;
  time?: string;
  note?: string;
  /** placeholder venue we have not confirmed yet */
  tbd?: boolean;
  /** one of the important stops; themes style these differently */
  key?: boolean;
  /** when the hop from the previous stop is a train ride, not a walk */
  ride?: { lines: string[]; from: string; to: string }[];
};

/** A real subway station, drawn on maps and named in "getting there" notes. */
export type Station = {
  name: string;
  /** MTA route letters/numbers, e.g. ["A", "C", "E"] */
  lines: string[];
  /** [lng, lat], from MTA GTFS stops */
  at: [number, number];
};

export type Note = { lead: string; body?: string };

export type Event = {
  id: string;
  time: string;
  title: string;
  kind: "dinner" | "crawl" | "pause" | "open";
  venue?: Stop;
  /** for crawls: stops in walking order, drawn on a map */
  stops?: Stop[];
  /** crawl stops are options, not a checklist */
  pickAndChoose?: boolean;
  blurb: string;
  /** what to expect, short and plain */
  notes?: Note[];
  /** how each crew gets here by train (neighborhoods only, never home addresses) */
  getThere?: { from: string; lines: string[]; board: string; alight: string; or?: { lines: string[]; board: string; alight: string } }[];
  /** link to the venue's menu */
  menu?: string;
  /** a photo frame; no src yet means the photo is still to come */
  photo?: { src?: string; alt: string; caption?: string };
  /** for "pause" events: the boxed notice */
  notice?: { head: string; body: string };
  /** one call-to-action button; no href yet means the link is still to come */
  cta?: { label: string; href?: string };
  /** nearby stations to show on the map */
  stations?: Station[];
};

export type Day = {
  id: string;
  short: string;
  long: string;
  date: string;
  /** one-line summary used by headlines/act titles */
  summary: string;
  hood: string;
  events: Event[];
};

import raw from "./itinerary.json";

export const person: { name: string; weekendOf: string } = raw.person;
export const days = raw.days as unknown as Day[];

export const crawls = days.flatMap((d) =>
  d.events.filter((e) => e.kind === "crawl").map((e) => ({ day: d, event: e }))
);
