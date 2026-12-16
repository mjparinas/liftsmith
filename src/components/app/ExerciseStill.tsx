"use client";

import { useState } from "react";

import { isNative } from "@/lib/juice";
import { SITE_URL } from "@/lib/site";

/** Pre-rendered 3D still for an exercise. Native shells leave `stills/` out of the bundle (app size), so they load from the site. */
export function stillUrl(id: string): string {
  const path = `/stills/${id}.webp`;
  return isNative() ? `${SITE_URL}${path}` : path;
}

type Props = {
  id: string;
  /** Plan order badge on the thumb; without it the image is decorative only. */
  n?: number;
  hue?: string;
  className?: string;
};

/** 44px. A grid, not an inline span: width and height are ignored on an inline box, so the still was filling the row. */
const THUMB = "relative grid h-11 w-11 min-h-11 min-w-11 max-h-11 max-w-11 shrink-0 overflow-hidden rounded-xl";

/**
 * Mini still for a Today plan or done row. Shows the figure when the still loads; with a number, falls
 * back to the coloured order square if the image is missing (native offline, or a stretch without a still).
 */
export function ExerciseStill({ id, n, hue, className = "" }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    if (n == null || !hue) return null;
    return (
      <span
        className={`num ${THUMB} place-items-center text-sm font-bold ${className}`}
        style={{ background: `color-mix(in srgb, ${hue} 16%, transparent)`, color: hue }}
      >
        {n}
      </span>
    );
  }
  return (
    <span className={`${THUMB} ${className}`} style={{ background: "#05080c" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- stills are static public assets, not Next Image */}
      <img
        src={stillUrl(id)}
        alt=""
        width={44}
        height={44}
        loading="lazy"
        decoding="async"
        className="h-11 w-11 min-h-0 min-w-0 max-h-11 max-w-11 object-contain"
        onError={() => setFailed(true)}
      />
      {n != null && hue && (
        <span
          className="num absolute bottom-0.5 right-0.5 grid h-4 min-w-4 place-items-center rounded-md px-0.5 text-[0.625rem] font-bold leading-none text-ink"
          style={{ background: `color-mix(in srgb, ${hue} 85%, #05080c)` }}
          aria-hidden
        >
          {n}
        </span>
      )}
    </span>
  );
}
