"use client";

import CrawlMap from "@/components/CrawlMap";
import { googleLink, mapsLink } from "@/components/geo";
import type { MapPalette } from "@/components/mapStyle";
import type { Event } from "@/data/itinerary";
import s from "./theme.module.css";

const palette: MapPalette = {
  paper: "#EDE5D0",
  water: "#C9C0A8",
  park: "#DDD3B6",
  building: "#E4DAC2",
  buildingLine: "#D2C6A8",
  road: "#F8F3E6",
  roadMajor: "#F8F3E6",
  casing: "#C4B48C",
  rail: "#A8956A",
  label: "#3A3026",
  labelHalo: "#EDE5D0",
  font: ["Noto Sans Italic"],
};

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];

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
      route={{ color: "#8C1C1C", width: 4, casing: "#F4EEDF", casingWidth: 9 }}
      className={s.map}
      markerClassName={s.marker}
      markerActiveClassName={s.markerOn}
      markerLabel={(_s, i) => ROMAN[i] ?? String(i + 1)}
      activeId={activeId}
      onActiveChange={onActiveChange}
      placeholder={<span className={s.mapWait}>House lights down</span>}
      renderCard={(stop, i, leg, close) => (
        <div className={s.card}>
          <div className={s.cardTop}>
            <span className={s.cardNum}>No. {ROMAN[i]}</span>
            <span className={s.cardTime}>{stop.time}</span>
            <button type="button" className={s.cardClose} onClick={close}>
              Close
            </button>
          </div>
          <h4 className={s.cardName}>{stop.name}</h4>
          <p className={s.cardCross}>
            {stop.address}, {stop.cross}
          </p>
          {stop.note && <p className={s.cardNote}>{stop.note}</p>}
          {leg && <p className={s.cardLeg}>Scene change: {leg.minutes} min on foot</p>}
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
