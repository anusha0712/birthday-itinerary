"use client";

import { useState } from "react";
import type { Event } from "@/data/itinerary";
import { legsFor, walkMinutes } from "@/components/geo";
import Map from "./Map";
import s from "./theme.module.css";

export default function Crawl({ event, fig }: { event: Event; fig: string }) {
  const [active, setActive] = useState<string | null>(null);
  const legs = legsFor(event.id);
  const stops = event.stops ?? [];

  return (
    <>
      <figure className={s.figure}>
        <Map event={event} activeId={active} onActiveChange={setActive} />
        <figcaption className={s.figcap}>
          <b>Fig. {fig}</b> Route of the crawl, {stops.length} stops, about {walkMinutes(event.id)} minutes of
          walking in total. Tap a number. Two fingers to move the map.
        </figcaption>
      </figure>

      <h4 className={s.listHead}>The route, in order</h4>
      <ol className={s.route}>
        {stops.map((st, i) => (
          <li key={st.id} className={s.routeItem}>
            {i > 0 && (
              <p className={s.routeLeg} aria-label={`${legs[i - 1]?.minutes} minute walk`}>
                <span>{legs[i - 1]?.minutes} min walk</span>
              </p>
            )}
            <button
              type="button"
              className={s.routeRow}
              data-on={active === st.id || undefined}
              onClick={() => setActive(active === st.id ? null : st.id)}
            >
              <span className={s.routeNum}>{i + 1}</span>
              <span className={s.routeBody}>
                <span className={s.routeName}>
                  {st.name}
                  {st.tbd && <span className={s.tbd}>TBC</span>}
                </span>
                <span className={s.routeCross}>{st.cross}</span>
              </span>
              <span className={s.routeTime}>{st.time}</span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
