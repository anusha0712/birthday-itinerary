"use client";

import { Fragment } from "react";
import { days } from "@/data/itinerary";
import { segmentFill, useDayProgress } from "@/components/useDayProgress";
import s from "./theme.module.css";

const IDS = days.map((d) => d.id);

type MatchState = "fresh" | "lit" | "spent";

/** A paper match, drawn flat. Head turns into a flame while you read that day, then chars. */
function Match({ state }: { state: MatchState }) {
  return (
    <svg className={s.match} data-state={state} viewBox="0 0 64 30" width="64" height="30" aria-hidden>
      <rect className={s.matchStick} x="0" y="17" width="50" height="6" />
      <rect className={s.matchBurn} x="40" y="17" width="10" height="6" />
      <ellipse className={s.matchHead} cx="53" cy="20" rx="8.5" ry="6.5" />
      <g className={s.flame}>
        <path className={s.flameOuter} d="M55 15 C46 13 47 5 52 0 C52 6 60 6 59 11 C61 9 61 7 61 6 C64 10 62 15 55 15 Z" />
        <path className={s.flameInner} d="M55 15 C51 14 51 10 54 7 C54 10 58 10 57 13 C58 13 59 12 59 11 C60 13 58 15 55 15 Z" />
      </g>
    </svg>
  );
}

export default function Nav() {
  const { pos, active, goTo } = useDayProgress(IDS, 64);

  return (
    <nav className={s.nav} aria-label="Days">
      <div className={s.navInner}>
        {days.map((d, i) => {
          const state: MatchState = pos >= i + 1 && i < IDS.length - 1 ? "spent" : active === i ? "lit" : "fresh";
          return (
            <Fragment key={d.id}>
              <button
                type="button"
                className={s.navItem}
                data-on={active === i || undefined}
                aria-current={active === i ? "true" : undefined}
                onClick={() => goTo(d.id)}
              >
                <Match state={state} />
                <span className={s.navLabel}>
                  <b>{d.short}</b> {d.date}
                </span>
              </button>
              {i < IDS.length - 1 && (
                <span className={s.fuse} aria-hidden>
                  <span className={s.fuseFill} style={{ transform: `scaleX(${segmentFill(pos, i)})` }} />
                </span>
              )}
            </Fragment>
          );
        })}
      </div>
    </nav>
  );
}
