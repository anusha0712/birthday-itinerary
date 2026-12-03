"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { framing, type HeroPhoto } from "../(site)/HeroMedia";
import s from "./editor.module.css";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const FRAME = 4.7 / 4; // poster photo is 4:4.7

/** Drag the photo inside the hero frame and zoom it; saves position + zoom as you go. */
export default function HeroPositioner({ hero, onChange }: { hero: HeroPhoto; onChange: (h: HeroPhoto) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null);
  const [initial] = useState(hero);
  const [fx, fy] = hero.position.split(" ").map((v) => parseFloat(v));
  const zoom = hero.zoom ?? 1;

  const set = (x: number, y: number, z = zoom) =>
    onChange({ ...hero, position: `${clamp(x, 0, 100).toFixed(1)}% ${clamp(y, 0, 100).toFixed(1)}%`, zoom: Math.round(z * 100) / 100 });

  // how many pixels of photo are hidden past the frame edges, i.e. how far a full pan travels
  const slack = () => {
    const W = frame.current?.clientWidth ?? 1;
    const H = W * FRAME;
    const ratio = img.current && img.current.naturalWidth ? img.current.naturalWidth / img.current.naturalHeight : 0.75;
    const boxW = W * zoom;
    const boxH = H * zoom;
    const imgW = Math.max(boxW, boxH * ratio);
    const imgH = Math.max(boxH, boxW / ratio);
    return { x: (zoom - 1) * W + (imgW - boxW), y: (zoom - 1) * H + (imgH - boxH) };
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, fx, fy };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const sl = slack();
    // drag the photo with your finger: moving right shows more of the left side
    const nx = sl.x > 0.5 ? d.fx - ((e.clientX - d.x) / sl.x) * 100 : d.fx;
    const ny = sl.y > 0.5 ? d.fy - ((e.clientY - d.y) / sl.y) * 100 : d.fy;
    set(nx, ny);
  };
  const up = () => (drag.current = null);
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 5 : 1;
    const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    set(fx + m[0], fy + m[1]);
  };

  return (
    <div className={s.hero}>
      <div
        ref={frame}
        className={s.heroFrame}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        tabIndex={0}
        role="application"
        aria-label="Hero photo framing. Drag, or use the arrow keys, to move the photo."
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={img} src={hero.still ?? hero.src} alt="" draggable={false} style={framing(hero.position, zoom)} />
      </div>
      <div className={s.heroControls}>
        <label className={s.field}>
          <span className={s.label}>Zoom {zoom.toFixed(2)}x</span>
          <input
            type="range"
            min={1}
            max={2.5}
            step={0.01}
            value={zoom}
            onChange={(e) => set(fx, fy, parseFloat(e.target.value))}
          />
        </label>
        <p className={s.heroHint}>Drag the photo to move it. Zoom in to crop tighter. Arrow keys nudge it.</p>
        <button type="button" className={s.add} onClick={() => onChange(initial)}>
          Undo changes
        </button>
      </div>
    </div>
  );
}
