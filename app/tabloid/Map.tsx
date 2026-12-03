"use client";

import CrawlMap from "@/components/CrawlMap";
import { googleLink, mapsLink } from "@/components/geo";
import type { MapPalette } from "@/components/mapStyle";
import type { Event } from "@/data/itinerary";
import s from "./theme.module.css";

const palette: MapPalette = {
  paper: "#E4DCC6",
  water: "#B7AF9B",
  park: "#D3CBB3",
  building: "#D9D0B9",
  buildingLine: "#C7BDA4",
  road: "#F1EBDB",
  roadMajor: "#F1EBDB",
  casing: "#A79E87",
  rail: "#8E8672",
  label: "#2B2722",
  labelHalo: "#E4DCC6",
  font: ["Noto Sans Bold"],
};

export default function Map({
  event,
  activeId,
  onActiveChange,
}: {
  event: Event;
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
}) {
  return (
    <CrawlMap
      event={event}
      palette={palette}
      route={{ color: "#D7261E", width: 5, casing: "#151311", casingWidth: 8 }}
      className={s.map}
      markerClassName={s.marker}
      markerActiveClassName={s.markerOn}
      activeId={activeId}
      onActiveChange={onActiveChange}
      placeholder={<span className={s.mapWait}>Map going to press</span>}
      renderCard={(stop, i, leg, close) => (
        <div className={s.card}>
          <div className={s.cardTop}>
            <span className={s.cardNum}>{i + 1}</span>
            <span className={s.cardTime}>{stop.time}</span>
            <button type="button" className={s.cardClose} onClick={close} aria-label="Close">
              Close
            </button>
          </div>
          <h4 className={s.cardName}>{stop.name}</h4>
          <p className={s.cardCross}>
            {stop.address}. {stop.cross}
          </p>
          {stop.note && <p className={s.cardNote}>{stop.note}</p>}
          {leg && <p className={s.cardLeg}>{leg.minutes} min walk from the last one</p>}
          <p className={s.cardLinks}>
            <a href={mapsLink(stop.name, stop.address)} target="_blank" rel="noreferrer">
              Apple Maps
            </a>
            <a href={googleLink(stop.name, stop.address)} target="_blank" rel="noreferrer">
              Google Maps
            </a>
          </p>
        </div>
      )}
    />
  );
}
