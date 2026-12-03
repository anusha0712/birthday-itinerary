"use client";

import CrawlMap from "@/components/CrawlMap";
import { googleLink } from "@/components/geo";
import type { MapPalette } from "@/components/mapStyle";
import type { Event, Station } from "@/data/itinerary";
import { routeColor } from "./mta";
import s from "./theme.module.css";

// Colors lifted from the paper MTA map: beige land, pale river blue, flat park green.
const palette: MapPalette = {
  paper: "#EDE5D1",
  water: "#A9CCDA",
  park: "#C5D6A8",
  building: "#E2D8C0",
  buildingLine: "#D5C9AD",
  road: "#FBF7EE",
  roadMajor: "#FFFDF6",
  casing: "#CFC3A6",
  rail: "#9A917F",
  label: "#4A453D",
  labelHalo: "#EDE5D1",
  font: ["Noto Sans Bold"],
};

/** A station drawn the way the paper map does it: bullets in a row, name underneath. */
function stationEl(st: Station) {
  const el = document.createElement("div");
  el.className = s.mStation;
  const row = document.createElement("div");
  row.className = s.mStationRow;
  for (const r of st.lines) {
    const b = document.createElement("span");
    const c = routeColor(r);
    b.className = s.mBullet;
    b.style.background = c.bg;
    b.style.color = c.fg;
    b.textContent = r;
    row.appendChild(b);
  }
  const name = document.createElement("span");
  name.className = s.mStationName;
  name.textContent = st.name;
  el.append(row, name);
  return el;
}

export default function Map({
  event,
  color,
  activeId,
  onActiveChange,
}: {
  event: Event;
  color: string;
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
}) {
  return (
    <CrawlMap
      event={event}
      palette={palette}
      route={{ color, width: 6, casing: "#FBF7EE", casingWidth: 10 }}
      className={s.map}
      markerClassName={s.marker}
      markerActiveClassName={s.markerOn}
      markerClassFor={(st) => (st.key ? s.markerKey : undefined)}
      activeId={activeId}
      onActiveChange={onActiveChange}
      extras={(event.stations ?? []).map((st) => ({ at: st.at, build: () => stationEl(st), fit: true }))}
      placeholder={<span className={s.mapWait}>Train is being held at the station</span>}
      renderCard={(stop, i, _leg, close) => (
        <div className={s.card}>
          <div className={s.cardBar}>
            <span className={s.cardBullet}>{i + 1}</span>
            <span className={s.cardName}>{stop.name}</span>
            <button type="button" className={s.cardClose} onClick={close} aria-label="Close">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.4" />
              </svg>
            </button>
          </div>
          <div className={s.cardBody}>
            <p className={s.cardCross}>{stop.address}</p>
            <a className={s.cardLink} href={googleLink(stop.name, stop.address)} target="_blank" rel="noreferrer">
              Maps
            </a>
          </div>
        </div>
      )}
    />
  );
}
