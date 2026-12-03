"use client";

import CrawlMap from "@/components/CrawlMap";
import { googleLink, mapsLink } from "@/components/geo";
import type { MapPalette } from "@/components/mapStyle";
import type { Event } from "@/data/itinerary";
import s from "./theme.module.css";

const palette: MapPalette = {
  paper: "#E6DDC8",
  water: "#9FC2BC",
  park: "#CFD6BC",
  building: "#DCD2BB",
  buildingLine: "#CFC4AA",
  road: "#F4EEE0",
  roadMajor: "#FBF7EC",
  casing: "#C2B79E",
  rail: "#8A8272",
  label: "#3A3631",
  labelHalo: "#E6DDC8",
  font: ["Noto Sans Bold"],
};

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
      route={{ color, width: 7, casing: "#1A1A1A", casingWidth: 11 }}
      className={s.map}
      markerClassName={s.marker}
      markerActiveClassName={s.markerOn}
      activeId={activeId}
      onActiveChange={onActiveChange}
      placeholder={<span className={s.mapWait}>Train is being held at the station</span>}
      renderCard={(stop, i, leg, close) => (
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
            <p className={s.cardMeta}>
              <span>{stop.time}</span>
              {leg && <span>{leg.minutes} min walk from last stop</span>}
            </p>
            <p className={s.cardCross}>
              {stop.address}, {stop.cross}
            </p>
            {stop.note && <p className={s.cardNote}>{stop.note}</p>}
            <p className={s.cardLinks}>
              <a href={mapsLink(stop.name, stop.address)} target="_blank" rel="noreferrer">
                Apple Maps
              </a>
              <a href={googleLink(stop.name, stop.address)} target="_blank" rel="noreferrer">
                Google Maps
              </a>
            </p>
          </div>
        </div>
      )}
    />
  );
}
