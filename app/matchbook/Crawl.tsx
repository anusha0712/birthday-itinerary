"use client";

import { useState } from "react";
import type { Event } from "@/data/itinerary";
import { legsFor, walkMinutes } from "@/components/geo";
import Map from "./Map";
import s from "./theme.module.css";

// Coasters and napkins alternate, each dropped on the table at its own angle.
const KINDS = ["coaster", "napkin", "coaster", "napkin", "coaster"] as const;
const TILT = [-4, 3, -2, 4, -3];
const TONE = ["oxblood", "pink", "green", "cream", "oxblood"];

export default function Crawl({ event, label }: { event: Event; label: string }) {
  const [active, setActive] = useState<string | null>(null);
  const legs = legsFor(event.id);
  const stops = event.stops ?? [];

  return (
    <>
      <figure className={s.figure}>
        <div className={s.figLabel}>
          <span>{label}</span>
          <span>{walkMinutes(event.id)} min walk, all in</span>
        </div>
        <Map event={event} activeId={active} onActiveChange={setActive} />
        <figcaption className={s.figcap}>
          Tap a square for the details. Two fingers to move the map around.
        </figcaption>
      </figure>

      <ol className={s.stack}>
        {stops.map((st, i) => {
          const kind = KINDS[i % KINDS.length];
          return (
            <li key={st.id} className={s.stackItem} data-side={i % 2 ? "r" : "l"}>
              {i > 0 && (
                <p className={s.walk}>
                  then {legs[i - 1]?.minutes} min on foot
                </p>
              )}
              <button
                type="button"
                className={kind === "coaster" ? s.coaster : s.napkin}
                data-tone={TONE[i % TONE.length]}
                data-on={active === st.id || undefined}
                style={{ rotate: `${TILT[i % TILT.length]}deg` }}
                onClick={() => setActive(active === st.id ? null : st.id)}
                aria-pressed={active === st.id}
              >
                {kind === "napkin" && (
                  <svg className={s.fold} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                    <line x1="0" y1="100" x2="100" y2="0" />
                  </svg>
                )}
                <span className={s.stopNo}>No. {i + 1}</span>
                <span className={s.stopName}>{st.name}</span>
                <span className={s.stopCross}>{st.cross}</span>
                <span className={s.stopTime}>{st.time}</span>
                {st.tbd && <span className={s.tbd}>TBC</span>}
              </button>
              {st.note && <p className={s.stopNote}>{st.note}</p>}
            </li>
          );
        })}
      </ol>
    </>
  );
}
