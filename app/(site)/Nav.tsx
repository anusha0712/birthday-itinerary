"use client";

import type { CSSProperties } from "react";
import { days } from "@/data/itinerary";
import { segmentFill, useDayProgress } from "@/components/useDayProgress";
import { LINES } from "./mta";
import s from "./theme.module.css";

const IDS = days.map((d) => d.id);
const N = IDS.length;

export default function Nav() {
  const { pos, active, goTo } = useDayProgress(IDS, 96);
  const at = Math.max(0, Math.min(1, pos / N));
  const next = active < 0 ? days[0] : days[active + 1];
  const cur = LINES[days[Math.max(0, active)].id];

  return (
    <nav className={s.nav} aria-label="Days">
      <div className={s.navTop}>
        <span className={s.navLine}>
          <span className={s.navLineB} style={{ background: cur.color, color: cur.ink }} aria-hidden>
            {cur.letter}
          </span>
          {cur.service}
        </span>
        <span className={s.navNext} aria-live="polite">
          {next ? (
            <>
              Next stop <b>{next.long}</b>
            </>
          ) : (
            <>
              Last stop <b>{days[active].long}</b>
            </>
          )}
        </span>
      </div>

      <div className={s.track}>
        <div className={s.trackRail}>
          {days.map((d, i) => (
            <span
              key={d.id}
              className={s.seg}
              style={{ left: `${(i / N) * 100}%`, width: `${100 / N}%` } as CSSProperties}
            >
              <span
                className={s.segFill}
                style={{ background: LINES[d.id].color, transform: `scaleX(${segmentFill(pos, i)})` }}
              />
            </span>
          ))}
          <span className={s.car} style={{ left: `${at * 100}%`, opacity: pos < 0 ? 0 : 1 }} aria-hidden />

          {days.map((d, i) => (
            <button
              key={d.id}
              type="button"
              className={s.stop}
              style={{ left: `${(i / N) * 100}%`, "--line": LINES[d.id].color } as CSSProperties}
              data-passed={pos >= i || undefined}
              data-on={active === i || undefined}
              aria-current={active === i ? "true" : undefined}
              onClick={() => goTo(d.id)}
            >
              <span className={s.stopDot} aria-hidden />
              <span className={s.stopLabel}>
                {d.short} <i>{d.date}</i>
              </span>
            </button>
          ))}
          <button
            type="button"
            className={s.terminus}
            data-passed={pos >= N - 0.02 || undefined}
            onClick={() => goTo("end")}
            aria-label="End of the line"
          >
            <span className={s.terminusBar} aria-hidden />
            <span className={s.stopLabel} aria-hidden>
              End
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
