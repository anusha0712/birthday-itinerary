"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import s from "./editor.module.css";
import HeroPositioner from "./HeroPositioner";
import type { HeroPhoto } from "../(site)/HeroMedia";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Obj = { [k: string]: Json };
type Content = { itinerary: Obj; copy: Obj };

// Friendly names for every field the site uses. Anything not listed falls back to the key.
const LABEL: Record<string, string> = {
  name: "Name",
  address: "Address",
  cross: "Cross street",
  time: "Time",
  title: "Title",
  blurb: "Text",
  lead: "Bold part",
  body: "Text",
  label: "Button text",
  href: "Link",
  menu: "Menu link",
  head: "Heading",
  from: "From",
  to: "To",
  board: "Get on at",
  alight: "Get off at",
  lines: "Trains",
  short: "Nav label",
  long: "Day name",
  date: "Date",
  hood: "Subtitle",
  summary: "Summary (other themes)",
  key: "On the route (must-do)",
  src: "Photo file",
  alt: "Photo description",
  caption: "Caption (shows under the photo)",
  weekendOf: "Weekend of",
  venue: "Place",
  stops: "Bars",
  notes: "Service advisory",
  getThere: "Getting there",
  or: "Or",
  ride: "Train ride from the last stop",
  cta: "Button",
  notice: "Notice",
  photo: "Photo",
  stations: "Stations on the map",
  person: "Person",
  signTitle: "Sign title",
  signSub: "Sign subtitle",
  posterKicker: "Poster kicker",
  posterHead: "Poster headline",
  noticeHead: "Weekend box heading",
  advisoryHead: "Advisory heading",
  ctaPending: "Note next to a button with no link yet",
  footHead: "Ending heading",
  footThanks: "Ending subtitle",
  footBody: "Ending text",
  credit: "Small print",
};
// Structural fields the editor never shows.
const HIDDEN = new Set(["id", "kind", "at", "pickAndChoose", "tbd", "hero", "position"]);
const LONG = new Set(["blurb", "body", "footBody", "credit"]);

function blank(sample: Json): Json {
  if (typeof sample === "string") return "";
  if (typeof sample === "boolean") return false;
  if (Array.isArray(sample)) return [];
  if (sample && typeof sample === "object") {
    const o: Obj = {};
    for (const [k, v] of Object.entries(sample)) o[k] = k === "id" ? `new-${Date.now().toString(36)}` : blank(v);
    return o;
  }
  return sample;
}

function Field({ k, value, onChange }: { k: string; value: Json; onChange: (v: Json) => void }) {
  const label = LABEL[k] ?? k;
  if (typeof value === "boolean") {
    return (
      <label className={s.check}>
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
    );
  }
  if (typeof value === "string") {
    const multi = LONG.has(k) || value.length > 60;
    return (
      <label className={s.field}>
        <span className={s.label}>{label}</span>
        {multi ? (
          <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />
        )}
      </label>
    );
  }
  if (Array.isArray(value) && value.every((v) => typeof v === "string") && k === "lines") {
    return (
      <label className={s.field}>
        <span className={s.label}>{label} (letters or numbers, separated by commas)</span>
        <input
          type="text"
          value={(value as string[]).join(", ")}
          onChange={(e) =>
            onChange(
              e.target.value
                .split(",")
                .map((x) => x.trim().toUpperCase())
                .filter(Boolean)
            )
          }
        />
      </label>
    );
  }
  if (Array.isArray(value)) return <List k={k} items={value} onChange={onChange} />;
  if (value && typeof value === "object") {
    return (
      <fieldset className={s.group}>
        <legend>{label}</legend>
        <Fields obj={value} onChange={onChange} />
      </fieldset>
    );
  }
  return null;
}

function Fields({ obj, onChange }: { obj: Obj; onChange: (v: Obj) => void }) {
  return (
    <>
      {Object.entries(obj)
        .filter(([k]) => !HIDDEN.has(k))
        .map(([k, v]) => (
          <Field key={k} k={k} value={v} onChange={(nv) => onChange({ ...obj, [k]: nv })} />
        ))}
    </>
  );
}

function itemTitle(item: Json, i: number) {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const o = item as Obj;
    const t = [o.time, o.title, o.name, o.lead, o.from].find((x) => typeof x === "string" && x);
    if (t) return `${i + 1}. ${o.time && o.title ? `${o.time}, ${o.title}` : t}`;
  }
  return `${i + 1}.`;
}

function List({ k, items, onChange }: { k: string; items: Json[]; onChange: (v: Json[]) => void }) {
  const set = (i: number, v: Json) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <fieldset className={s.group}>
      <legend>{LABEL[k] ?? k}</legend>
      {items.map((item, i) => (
        <details key={i} className={s.item} open={items.length <= 3}>
          <summary>
            <span>{itemTitle(item, i)}</span>
            <span className={s.itemTools}>
              <button type="button" onClick={(e) => (e.preventDefault(), move(i, -1))} aria-label="Move up" disabled={i === 0}>
                Up
              </button>
              <button
                type="button"
                onClick={(e) => (e.preventDefault(), move(i, 1))}
                aria-label="Move down"
                disabled={i === items.length - 1}
              >
                Down
              </button>
              <button
                type="button"
                onClick={(e) => (e.preventDefault(), onChange(items.filter((_, j) => j !== i)))}
                aria-label="Remove"
              >
                Remove
              </button>
            </span>
          </summary>
          {item && typeof item === "object" && !Array.isArray(item) ? (
            <Fields obj={item as Obj} onChange={(v) => set(i, v)} />
          ) : (
            <Field k={k} value={item} onChange={(v) => set(i, v)} />
          )}
        </details>
      ))}
      {items.length > 0 && (
        <button type="button" className={s.add} onClick={() => onChange([...items, blank(items[items.length - 1])])}>
          Add one
        </button>
      )}
    </fieldset>
  );
}

export default function Editor() {
  const [data, setData] = useState<Content | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [geo, setGeo] = useState<"idle" | "running" | "done" | "error">("idle");
  const [geoLog, setGeoLog] = useState("");
  const [addrDirty, setAddrDirty] = useState(false);
  const timer = useRef<number>(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const addresses = useRef("");

  useEffect(() => {
    fetch("/api/content")
      .then((r) => r.json())
      .then((d: Content) => {
        addresses.current = JSON.stringify(d.itinerary).match(/"address":"[^"]*"/g)?.join() ?? "";
        setData(d);
      });
  }, []);

  const save = useCallback((next: Content) => {
    setData(next);
    setStatus("saving");
    const now = JSON.stringify(next.itinerary).match(/"address":"[^"]*"/g)?.join() ?? "";
    setAddrDirty(now !== addresses.current);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      const r = await fetch("/api/content", { method: "PUT", body: JSON.stringify(next) });
      setStatus(r.ok ? "saved" : "error");
    }, 600);
  }, []);

  const runGeo = async () => {
    setGeo("running");
    const r = await fetch("/api/content", { method: "POST" });
    const out = await r.json();
    setGeoLog(out.log ?? "");
    setGeo(r.ok ? "done" : "error");
    if (r.ok) {
      addresses.current = JSON.stringify(data?.itinerary).match(/"address":"[^"]*"/g)?.join() ?? "";
      setAddrDirty(false);
    }
  };

  if (!data) return <p className={s.loading}>Loading the timetable</p>;
  const it = data.itinerary;
  const days = it.days as Obj[];

  return (
    <div className={s.shell}>
      <section className={s.panel} aria-label="Editor">
        <header className={s.bar}>
          <h1>Edit the Birthday Line</h1>
          <p className={s.status} data-s={status} aria-live="polite">
            {status === "saving" ? "Saving" : status === "saved" ? "Saved" : status === "error" ? "Save failed" : "Changes save as you type"}
          </p>
        </header>

        {addrDirty && (
          <div className={s.geo}>
            <p>An address changed. Update the maps so the pins and routes move too.</p>
            <button type="button" onClick={runGeo} disabled={geo === "running"}>
              {geo === "running" ? "Updating maps" : "Update maps"}
            </button>
          </div>
        )}
        {geo === "error" && <pre className={s.log}>{geoLog}</pre>}

        <details className={s.day} open>
          <summary>Hero photo</summary>
          <HeroPositioner
            hero={data.copy.hero as unknown as HeroPhoto}
            onChange={(h) => save({ ...data, copy: { ...data.copy, hero: h as unknown as Json } })}
          />
        </details>

        <details className={s.day}>
          <summary>Page text</summary>
          <Fields obj={data.copy} onChange={(v) => save({ ...data, copy: v })} />
        </details>

        {days.map((d, di) => (
          <details key={String(d.id)} className={s.day}>
            <summary>
              {String(d.long)}, {String(d.date)}
            </summary>
            <Fields
              obj={d}
              onChange={(v) =>
                save({ ...data, itinerary: { ...it, days: days.map((x, j) => (j === di ? v : x)) } })
              }
            />
          </details>
        ))}
      </section>

      <section className={s.preview} aria-label="Preview">
        <div className={s.previewBar}>
          <span>Preview, 390 wide</span>
          <button type="button" onClick={() => frame.current?.contentWindow?.location.reload()}>
            Reload
          </button>
        </div>
        <iframe ref={frame} src="/" title="Site preview" className={s.phone} />
      </section>
    </div>
  );
}
