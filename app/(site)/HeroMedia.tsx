import Image from "next/image";
import type { CSSProperties } from "react";

export type HeroPhoto = { src: string; alt: string; position: string; still?: string; zoom?: number };

/**
 * Where the photo sits in its frame. `position` ("x% y%") picks the focal point and
 * `zoom` (1 = fit) enlarges the photo around it, so any part of the original can be framed.
 */
export function framing(position: string, zoom = 1): CSSProperties {
  const [x, y] = position.split(" ").map((v) => parseFloat(v) / 100);
  const z = Math.max(1, zoom);
  return {
    position: "absolute",
    width: `${z * 100}%`,
    height: `${z * 100}%`,
    left: `${(1 - z) * (x ?? 0.5) * 100}%`,
    top: `${(1 - z) * (y ?? 0.5) * 100}%`,
    objectFit: "cover",
    objectPosition: position,
    maxWidth: "none",
  };
}

/** Animated loops (with a still) play as animated WebP; reduced motion gets the still frame. */
export default function HeroMedia({ photo, sizes, priority }: { photo: HeroPhoto; sizes: string; priority?: boolean }) {
  const style = framing(photo.position, photo.zoom);
  if (photo.still) {
    return (
      <picture>
        <source srcSet={photo.still} media="(prefers-reduced-motion: reduce)" />
        {/* animated WebP: the image optimizer would flatten it to one frame */}
        <img src={photo.src} alt={photo.alt} style={style} fetchPriority={priority ? "high" : undefined} />
      </picture>
    );
  }
  return <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes={sizes} style={style} />;
}
