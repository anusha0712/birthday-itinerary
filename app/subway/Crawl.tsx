"use client";

import { useState } from "react";
import type { Event } from "@/data/itinerary";
import { legsFor, walkMinutes } from "@/components/geo";
import Map from "./Map";
import s from "./theme.module.css";

export default function Crawl({ event, color }: { event: Event; color: string }) {
  const [active, setActive] = useState<string | null>(null);
  const legs = legsFor(event.id);
  const stops = event.stops ?? [];

  return (
    <div className={s.crawl}>
      <figure className={s.figure}>
        <div className={s.mapFrame}>
          <Map event={event} color={color} activeId={active} onActiveChange={setActive} />
        </div>
        <figcaption className={s.figcap}>
          <span>Service map</span>
          <span>
            {stops.length} stops, {walkMinutes(event.id)} min on foot
          </span>
        </figcaption>
      </figure>

      <ol className={s.stations} aria-label="Stops in order">
        {stops.map((st, i) => (
          <li key={st.id} className={s.station}>
            {i > 0 && (
              <p className={s.walk}>
                <span>{legs[i - 1]?.minutes} min walk</span>
              </p>
            )}
            <button
              type="button"
              className={s.stationRow}
              data-on={active === st.id || undefined}
              data-end={i === stops.length - 1 || undefined}
              onClick={() => setActive(active === st.id ? null : st.id)}
            >
              <span className={s.stationDot} aria-hidden />
              <span className={s.stationBody}>
                <span className={s.stationName}>
                  {st.name}
                  {st.tbd && <span className={s.tbd}>TBC</span>}
                </span>
                <span className={s.stationCross}>{st.cross}</span>
              </span>
              <span className={s.stationTime}>{st.time}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
