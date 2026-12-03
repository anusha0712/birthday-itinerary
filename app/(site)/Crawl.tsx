"use client";

import { Fragment, useState } from "react";
import type { Event } from "@/data/itinerary";
import { legsFor } from "@/components/geo";
import Map from "./Map";
import { routeColor } from "./mta";
import s from "./theme.module.css";

export default function Crawl({ event, color }: { event: Event; color: string }) {
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const legs = legsFor(event.id);
  const stops = event.stops ?? [];
  const hasKeys = stops.some((st) => st.key);

  return (
    <div className={s.crawl}>
      <figure className={s.figure}>
        <div className={s.mapFrame}>
          <Map event={event} color={color} activeId={active} onActiveChange={setActive} />
          <svg className={s.north} viewBox="0 0 28 40" width="28" height="40" aria-hidden>
            <path d="M14 3 L24 30 L14 24 L4 30 Z" fill="currentColor" />
            <text x="14" y="39" textAnchor="middle" fontSize="10" fontWeight="800" fill="currentColor">
              N
            </text>
          </svg>
          {stops.some((st) => st.key) && (
            <p className={s.keyChip}>
              <span className={s.keyDiamond} aria-hidden />
              The route
            </p>
          )}
        </div>
        <button
          type="button"
          className={s.listToggle}
          aria-expanded={open}
          aria-controls={`${event.id}-bars`}
          onClick={() => setOpen(!open)}
        >
          <span>{open ? "Hide the bars" : `See all ${stops.length} bars`}</span>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
            <path d={open ? "M2 8h12" : "M2 8h12M8 2v12"} stroke="currentColor" strokeWidth="2.6" />
          </svg>
        </button>
      </figure>


      <ol id={`${event.id}-bars`} className={s.stations} aria-label="Bars in order" hidden={!open}>
        {stops.map((st, i) => {
          const firstBackup = hasKeys && !st.key && (i === 0 || stops[i - 1].key);
          const leg = st.key || !hasKeys ? legs[i - 1] : undefined;
          return (
            <Fragment key={st.id}>
              {firstBackup && (
                <li className={s.groupHead}>
                  <span>Backups</span>
                </li>
              )}
              <li>
                <button
                  type="button"
                  className={s.stationRow}
                  data-on={active === st.id || undefined}
                  data-key={st.key || undefined}
                  aria-pressed={active === st.id}
                  onClick={() => setActive(active === st.id ? null : st.id)}
                >
                  <span className={s.stationNum} aria-hidden>
                    {i + 1}
                  </span>
                  <span className={s.stationBody}>
                    <span className={s.stationName}>{st.name}</span>
                    <span className={s.stationCross}>{st.cross}</span>
                    {st.ride?.map((r) => (
                      <span key={r.from} className={s.stationRide}>
                        <span className={s.routes} role="img" aria-label={`${r.lines.join(" or ")} train`}>
                          {r.lines.map((l) => (
                            <span
                              key={l}
                              className={s.bullet}
                              data-size="xs"
                              style={{ background: routeColor(l).bg, color: routeColor(l).fg }}
                              aria-hidden
                            >
                              {l}
                            </span>
                          ))}
                        </span>
                        {r.from} to {r.to}
                      </span>
                    ))}
                  </span>
                  <span className={s.stationWalk}>
                    {i === 0 ? "Start" : st.ride ? "Train" : leg ? `${leg.minutes} min walk` : ""}
                  </span>
                </button>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
