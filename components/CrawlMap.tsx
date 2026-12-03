"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Map as MLMap, Marker, GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "./crawlmap.css";
import type { Event, Stop } from "@/data/itinerary";
import { buildMapStyle, type MapPalette } from "./mapStyle";
import { legsFor, pointFor, type Leg } from "./geo";

const WORKER_URL = "/maplibre/maplibre-gl-worker.mjs";

type Props = {
  event: Event;
  palette: MapPalette;
  route: { color: string; width: number; casing: string; casingWidth?: number; dash?: number[] };
  className?: string;
  markerClassName: string;
  markerActiveClassName: string;
  /** label inside each marker, defaults to 1-based index */
  markerLabel?: (stop: Stop, i: number) => string;
  /** extra class for particular stops (e.g. the important ones) */
  markerClassFor?: (stop: Stop) => string | undefined;
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
  renderCard?: (stop: Stop, i: number, legIn: Leg | undefined, close: () => void) => ReactNode;
  placeholder?: ReactNode;
  /** non-interactive landmarks (subway stations, etc). `fit` pulls them into the initial view. */
  extras?: { at: [number, number]; build: () => HTMLElement; fit?: boolean }[];
};

export default function CrawlMap({
  event,
  palette,
  route,
  className,
  markerClassName,
  markerActiveClassName,
  markerLabel = (_s, i) => String(i + 1),
  markerClassFor,
  activeId: controlled,
  onActiveChange,
  renderCard,
  placeholder,
  extras = [],
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const [ready, setReady] = useState(false);
  const [inner, setInner] = useState<string | null>(null);
  const active = controlled !== undefined ? controlled : inner;
  const setActive = (id: string | null) => {
    if (controlled === undefined) setInner(id);
    onActiveChange?.(id);
  };
  const setActiveRef = useRef(setActive);
  setActiveRef.current = setActive;

  const stops = event.stops ?? [];
  const legs = legsFor(event.id);

  // Mount the map only when it is near the viewport.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let cancelled = false;
    let drawTimer = 0;

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || mapRef.current) return;
        io.disconnect();
        const [mlgl, style] = await Promise.all([
          import("maplibre-gl"),
          buildMapStyle(palette),
        ]);
        if (cancelled || !holder.current) return;
        const maplibregl = (mlgl as unknown as { default?: typeof mlgl }).default ?? mlgl;
        // Bundlers can't follow MapLibre's import.meta.url worker lookup; serve it from /public.
        if (maplibregl.getWorkerUrl?.() !== WORKER_URL) maplibregl.setWorkerUrl(WORKER_URL);

        const pts = stops.map((s) => pointFor(s.address));
        const fitPts = [...pts, ...extras.filter((x) => x.fit).map((x) => x.at)];
        const bounds = fitPts.reduce(
          (b, p) => b.extend(p),
          new maplibregl.LngLatBounds(fitPts[0], fitPts[0])
        );

        const map = new maplibregl.Map({
          container: holder.current,
          style,
          bounds,
          fitBoundsOptions: { padding: { top: 60, bottom: 60, left: 58, right: 58 } },
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          attributionControl: { compact: true },
          maxZoom: 18,
          minZoom: 12,
        });
        map.touchZoomRotate.disableRotation();
        mapRef.current = map;

        map.on("load", () => {
          const full = legs.flatMap((l, i) => (i === 0 ? l.coords : l.coords.slice(1)));
          map.addSource("route", {
            type: "geojson",
            data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: full.slice(0, 2) } },
          });
          map.addLayer({
            id: "route-casing",
            type: "line",
            source: "route",
            layout: { "line-cap": "square", "line-join": "miter" },
            paint: { "line-color": route.casing, "line-width": route.casingWidth ?? route.width + 4 },
          });
          map.addLayer({
            id: "route",
            type: "line",
            source: "route",
            layout: { "line-cap": "butt", "line-join": "miter" },
            paint: {
              "line-color": route.color,
              "line-width": route.width,
              ...(route.dash ? { "line-dasharray": route.dash } : {}),
            },
          });

          // Draw the walk in, like a pen following the street.
          const src = map.getSource("route") as GeoJSONSource;
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (reduce) {
            src.setData({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: full } });
          } else {
            const t0 = performance.now();
            const dur = 1600;
            const step = (now: number) => {
              const k = Math.min(1, (now - t0) / dur);
              const eased = 1 - Math.pow(1 - k, 3);
              const n = Math.max(2, Math.ceil(eased * full.length));
              src.setData({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: full.slice(0, n) } });
              if (k < 1) drawTimer = requestAnimationFrame(step);
            };
            drawTimer = requestAnimationFrame(step);
          }
          // start the attribution folded into its (i) button
          holder.current
            ?.querySelector(".maplibregl-ctrl-attrib")
            ?.classList.remove("maplibregl-compact-show");
          setReady(true);
        });

        extras.forEach((x) => {
          const el = x.build();
          el.style.pointerEvents = "none";
          new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(x.at).addTo(map);
        });

        markers.current = stops.map((s, i) => {
          const el = document.createElement("button");
          el.type = "button";
          el.className = [markerClassName, markerClassFor?.(s)].filter(Boolean).join(" ");
          el.textContent = markerLabel(s, i);
          el.setAttribute("aria-label", `Stop ${i + 1}: ${s.name}`);
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            setActiveRef.current(s.id);
          });
          return new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(pts[i]).addTo(map);
        });

        map.on("click", () => setActiveRef.current(null));

        // Bars on the same corner would sit on top of each other: nudge overlapping
        // markers apart in screen space (the pin still points at the right block).
        const spread = () => {
          const MIN = 30;
          const px = pts.map((p) => map.project(p));
          const off = px.map(() => ({ x: 0, y: 0 }));
          for (let a = 0; a < px.length; a++)
            for (let b = a + 1; b < px.length; b++) {
              let dx = px[b].x - px[a].x;
              let dy = px[b].y - px[a].y;
              let d = Math.hypot(dx, dy);
              if (d >= MIN) continue;
              if (d < 0.5) [dx, dy, d] = [0, 1, 1];
              const push = (MIN - d) / 2;
              off[a].x -= (dx / d) * push;
              off[a].y -= (dy / d) * push;
              off[b].x += (dx / d) * push;
              off[b].y += (dy / d) * push;
            }
          markers.current.forEach((m, i) => m.setOffset([off[i].x, off[i].y]));
        };
        map.on("load", spread);
        map.on("zoomend", spread);
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      cancelAnimationFrame(drawTimer);
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  // Reflect active state on markers + pan to it.
  useEffect(() => {
    const map = mapRef.current;
    markers.current.forEach((m, i) => {
      const on = stops[i]?.id === active;
      m.getElement().classList.toggle(markerActiveClassName, on);
      m.getElement().setAttribute("aria-pressed", String(on));
      m.getElement().style.zIndex = on ? "3" : "1";
    });
    if (map && active) {
      const i = stops.findIndex((s) => s.id === active);
      if (i >= 0) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // picked from the list below the map: bring the map back on screen
        const r = wrap.current?.getBoundingClientRect();
        if (r && (r.top < 50 || r.bottom > window.innerHeight)) {
          wrap.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        }
        map.easeTo({
          center: pointFor(stops[i].address),
          offset: [0, -48],
          duration: reduce ? 0 : 450,
        });
      }
    }
  }, [active, ready, markerActiveClassName, stops]);

  const idx = stops.findIndex((s) => s.id === active);

  return (
    <div ref={wrap} className={`crawlmap ${className ?? ""}`}>
      <div ref={holder} className="crawlmap__canvas" />
      {!ready && <div className="crawlmap__placeholder">{placeholder}</div>}
      {renderCard && idx >= 0 && (
        <div className="crawlmap__card" role="dialog" aria-label={stops[idx].name}>
          {renderCard(stops[idx], idx, idx > 0 ? legs[idx - 1] : undefined, () => setActive(null))}
        </div>
      )}
    </div>
  );
}
