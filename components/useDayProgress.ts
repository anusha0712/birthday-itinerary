"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Tracks scroll position across day sections.
 * `pos` is continuous: 0 at the top of day 0, 1 at the top of day 1, ...,
 * n at the end of the page. Negative while still on the hero.
 * `active` is the index of the day you are reading (or -1 on the hero).
 */
export function useDayProgress(ids: string[], navOffset = 72) {
  const [state, setState] = useState({ pos: -1, active: -1 });

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      // slack so a section that was just scrolled to (via scroll-margin) counts as active
      const line = navOffset + 16;
      const tops = ids.map((id) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top : Infinity;
      });
      const doc = document.documentElement;
      // the "end" marker sits where the last screenful starts
      const endTop = doc.scrollHeight - window.scrollY - window.innerHeight + line;
      const stops = [...tops, endTop];

      let pos: number;
      if (line < stops[0]) {
        // on the hero: -1 .. 0
        const heroSpan = Math.max(1, stops[0] + window.scrollY - line);
        pos = -1 + Math.min(1, window.scrollY / heroSpan);
      } else {
        pos = ids.length;
        for (let i = 0; i < stops.length - 1; i++) {
          if (line >= stops[i] && line < stops[i + 1]) {
            pos = i + (line - stops[i]) / Math.max(1, stops[i + 1] - stops[i]);
            break;
          }
        }
      }
      const active = pos < 0 ? -1 : Math.min(ids.length - 1, Math.floor(pos));
      setState((s) =>
        Math.abs(s.pos - pos) < 0.001 && s.active === active ? s : { pos, active }
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, navOffset]);

  const goTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }, []);

  return { ...state, goTo };
}

/** clamp helper for themes: how full the connector between day i and i+1 is */
export const segmentFill = (pos: number, i: number) => Math.min(1, Math.max(0, pos - i));
