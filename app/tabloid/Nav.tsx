"use client";

import { days } from "@/data/itinerary";
import { useDayProgress } from "@/components/useDayProgress";
import s from "./theme.module.css";

const IDS = days.map((d) => d.id);

export default function Nav() {
  const { pos, active, goTo } = useDayProgress(IDS, 64);
  // The red rule runs under the tabs: it crosses FRI while you read Friday, SAT while you read Saturday.
  const fill = Math.max(0, Math.min(1, pos / IDS.length));
  const pastMast = pos > -0.75;

  return (
    <nav className={s.nav} aria-label="Days">
      <div className={s.navInner}>
        <div className={s.navLeft}>
          <span className={s.navLate} style={{ opacity: pastMast ? 0 : 1 }} aria-hidden>
            Jump to
          </span>
          <span className={s.navMast} data-on={pastMast || undefined} aria-hidden>
            The Daily Anusha
          </span>
        </div>
        <div className={s.navTabsWrap}>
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
                  <span className={s.navTabDay}>{d.short}</span>
                  <span className={s.navTabDate}>{d.date}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className={s.navRule} aria-hidden>
            <span className={s.navRuleFill} style={{ transform: `scaleX(${fill})` }} />
            {days.map((d, i) => (
              <span
                key={d.id}
                className={s.navRuleTick}
                data-on={pos >= i || undefined}
                style={{ left: `${(i / IDS.length) * 100}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
