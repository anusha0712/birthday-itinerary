"use client";

import CrawlMap from "@/components/CrawlMap";
import { googleLink, mapsLink } from "@/components/geo";
import type { MapPalette } from "@/components/mapStyle";
import type { Event } from "@/data/itinerary";
import s from "./theme.module.css";

// Bottle-green streets printed on cream card stock.
const palette: MapPalette = {
  paper: "#F2E4C9",
  water: "#1E4A38",
  park: "#D5D6AE",
  building: "#E9D7B2",
  buildingLine: "#DDC79C",
  road: "#A7BBA2",
  roadMajor: "#3F6A55",
  casing: "#F2E4C9",
  rail: "#9DB09A",
  label: "#1E4A38",
  labelHalo: "#F2E4C9",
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
      route={{ color: "#7A1F2B", width: 5, casing: "#F2E4C9", casingWidth: 11 }}
      className={s.map}
      markerClassName={s.marker}
      markerActiveClassName={s.markerOn}
      activeId={activeId}
      onActiveChange={onActiveChange}
      placeholder={<span className={s.mapWait}>Unfolding the map</span>}
      renderCard={(stop, i, leg, close) => (
        <div className={s.card}>
          <div className={s.cardTop}>
            <span className={s.cardNum}>No. {i + 1}</span>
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
          {leg && <p className={s.cardLeg}>{leg.minutes} min on foot from the last one</p>}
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
