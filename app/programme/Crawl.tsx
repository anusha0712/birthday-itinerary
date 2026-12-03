"use client";

import { useState } from "react";
import type { Event } from "@/data/itinerary";
import { legsFor, walkMinutes } from "@/components/geo";
import Map from "./Map";
import s from "./theme.module.css";

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];

export default function Crawl({ event }: { event: Event }) {
  const [active, setActive] = useState<string | null>(null);
  const legs = legsFor(event.id);
  const stops = event.stops ?? [];

  return (
    <>
      <figure className={s.figure}>
        <Map event={event} activeId={active} onActiveChange={setActive} />
        <figcaption className={s.figcap}>
          The set. {stops.length} locations, roughly {walkMinutes(event.id)} minutes of walking between them.
          Tap a numeral; two fingers to move the map.
        </figcaption>
      </figure>

      <h4 className={s.orderHead}>
        <span>Running Order</span>
      </h4>
      <ol className={s.order}>
        {stops.map((st, i) => (
          <li key={st.id}>
            {i > 0 && <p className={s.orderLeg}>{legs[i - 1]?.minutes} min walk</p>}
            <button
              type="button"
              className={s.orderRow}
              data-on={active === st.id || undefined}
              onClick={() => setActive(active === st.id ? null : st.id)}
            >
              <span className={s.orderNum}>{ROMAN[i]}</span>
              <span className={s.orderBody}>
                <span className={s.orderName}>
                  {st.name}
                  {st.tbd && <span className={s.tbd}>understudy</span>}
                </span>
                <span className={s.orderCross}>{st.cross}</span>
              </span>
              <span className={s.orderTime}>{st.time}</span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
