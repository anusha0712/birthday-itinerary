"use client";

import { days } from "@/data/itinerary";
import { useDayProgress } from "@/components/useDayProgress";
import s from "./theme.module.css";

const IDS = days.map((d) => d.id);
const ACTS = ["Act I", "Act II"];

export default function Nav() {
  const { pos, active, goTo } = useDayProgress(IDS, 64);
  // The velvet rope hangs between brass posts at the centre of each tab.
  // It fills post to post while you read an act, and past the last post toward the curtain.
  const n = IDS.length;
  const fill = Math.max(0, Math.min(1, (pos + 0.5) / n));

  return (
    <nav className={s.nav} aria-label="Acts">
      <div className={s.navInner}>
        <span className={s.navMast} aria-hidden>
          Tonight
        </span>
        <div className={s.navActs}>
          <ol className={s.navTabs}>
            {days.map((d, i) => (
              <li key={d.id}>
                <button
                  type="button"
                  className={s.navTab}
                  data-on={active === i || undefined}
                  aria-current={active === i ? "true" : undefined}
                  onClick={() => goTo(d.id)}
                >
                  <span className={s.navAct}>{ACTS[i]}</span>
                  <span className={s.navDay}>
                    {d.short} {d.date}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className={s.rope} aria-hidden>
            <span className={s.ropeFill} style={{ transform: `scaleX(${fill})` }} />
            {days.map((d, i) => (
              <span
                key={d.id}
                className={s.post}
                data-on={pos >= i || undefined}
                style={{ left: `${((i + 0.5) / n) * 100}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
