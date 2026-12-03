"use client";

import { useEffect, useRef } from "react";

type Props = {
  src: string;
  alt: string;
  ink: string;
  paper: string;
  /** dot pitch in CSS px */
  cell?: number;
  /** screen angle in degrees, newspapers use 45 for black */
  angle?: number;
  /** focal point for cover-cropping, 0..1 */
  focus?: [number, number];
  /** >1 pushes midtones darker */
  gamma?: number;
  /** local contrast amount, 0 = off */
  sharpen?: number;
  className?: string;
};

/** Real amplitude-modulated halftone: samples the photo and draws one dot per screen cell. */
export default function HalftoneImage({
  src,
  alt,
  ink,
  paper,
  cell = 5,
  angle = 45,
  focus = [0.5, 0.4],
  gamma = 1.15,
  sharpen = 0.9,
  className,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const img = new Image();
    img.src = src;
    let disposed = false;

    const draw = () => {
      if (disposed || !img.complete || !img.naturalWidth) return;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);

      // cover-crop the source into a w x h sample buffer
      const sample = document.createElement("canvas");
      sample.width = w;
      sample.height = h;
      const sctx = sample.getContext("2d", { willReadFrequently: true })!;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (w - dw) * focus[0];
      const dy = (h - dh) * focus[1];
      sctx.drawImage(img, dx, dy, dw, dh);
      const data = sctx.getImageData(0, 0, w, h).data;

      // auto-levels: stretch the 2nd..98th luminance percentile to full range, like a pressman would
      const hist = new Uint32Array(256);
      const lumAt = (k: number) => 0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2];
      for (let k = 0; k < data.length; k += 16) hist[lumAt(k) | 0]++;
      const total = hist.reduce((a, b) => a + b, 0);
      let lo = 0, hi = 255, acc = 0;
      for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc > total * 0.005) { lo = i; break; } }
      acc = 0;
      for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc > total * 0.003) { hi = i; break; } }
      const span = Math.max(1, hi - lo);

      // unsharp mask: a blurred copy (downscale then upscale) lets edges like the bubble and glasses pop
      const blurC = document.createElement("canvas");
      const bw = Math.max(1, Math.round(w / 10));
      const bh = Math.max(1, Math.round(h / 10));
      blurC.width = bw;
      blurC.height = bh;
      const bctx = blurC.getContext("2d", { willReadFrequently: true })!;
      bctx.imageSmoothingQuality = "high";
      bctx.drawImage(sample, 0, 0, bw, bh);
      const blur = bctx.getImageData(0, 0, bw, bh).data;
      const blurAt = (x: number, y: number) => {
        const bx = Math.min(bw - 1, Math.max(0, Math.floor((x / w) * bw)));
        const by = Math.min(bh - 1, Math.max(0, Math.floor((y / h) * bh)));
        return (0.299 * blur[(by * bw + bx) * 4] + 0.587 * blur[(by * bw + bx) * 4 + 1] + 0.114 * blur[(by * bw + bx) * 4 + 2]);
      };

      const ctx = cv.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = ink;

      const a = (angle * Math.PI) / 180;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const diag = Math.hypot(w, h);
      const cx = w / 2;
      const cy = h / 2;
      const maxR = cell * 0.62;

      ctx.beginPath();
      for (let v = -diag / 2; v < diag / 2; v += cell) {
        for (let u = -diag / 2; u < diag / 2; u += cell) {
          const x = cx + u * cos - v * sin;
          const y = cy + u * sin + v * cos;
          if (x < -cell || y < -cell || x > w + cell || y > h + cell) continue;
          const sx = Math.min(w - 1, Math.max(0, Math.round(x)));
          const sy = Math.min(h - 1, Math.max(0, Math.round(y)));
          const k = (sy * w + sx) * 4;
          const raw = lumAt(k);
          const sharp = raw + sharpen * (raw - blurAt(sx, sy));
          const lum = Math.min(1, Math.max(0, (sharp - lo) / span));
          const dark = Math.pow(1 - lum, 1 / gamma);
          // a minimum dot keeps highlights (faces, the bubble) reading as paper, not holes
          const r = maxR * Math.sqrt(0.06 + 0.94 * dark);
          if (r < 0.25) continue;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      cv.dataset.ready = "1";
    };

    img.onload = draw;
    const ro = new ResizeObserver(() => draw());
    ro.observe(cv);
    return () => {
      disposed = true;
      ro.disconnect();
    };
  }, [src, ink, paper, cell, angle, focus, gamma, sharpen]);

  return <canvas ref={canvas} className={className} role="img" aria-label={alt} />;
}
