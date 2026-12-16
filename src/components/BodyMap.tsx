"use client";

import { useId } from "react";

import { num, t } from "@/lib/i18n";
import { bandOf, BANDS, type Band } from "@/lib/recovery";
import { MUSCLE_LABEL, type Muscle } from "@/lib/types";

import { BACK, BandMarks, FRONT, SILHOUETTE, type Shape } from "./bodyShapes";

// An original front-and-back body map. Each muscle is drawn once for the left half and mirrored.
// Colours come from the recovery bands, and every region has a title for screen readers. Colour is
// never the only cue (WCAG 1.4.1): Recovering muscles carry dots and Fatigued ones diagonal hatching,
// and the legend shows the same marks, so the map reads with any kind of colour blindness, in
// greyscale and in forced-colour modes.

/** The pattern drawn over each band, if any. */
export const BAND_MARK: Record<Band, "dots" | "hatch" | null> = { fresh: null, ready: null, recovering: "dots", fatigued: "hatch" };

function Figure({
  shapes,
  rec,
  label,
  focus,
  picked,
}: {
  shapes: Shape[];
  rec: Record<Muscle, number>;
  label: string;
  focus?: Muscle[];
  picked?: Muscle | null;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <figure className="flex flex-1 flex-col items-center">
      <svg
        viewBox="20 0 160 412"
        className="keep-colours h-auto w-full max-w-[180px]"
        role="img"
        aria-label={t("map.label", { side: label })}
      >
        <BandMarks id={id} />
        <path d={SILHOUETTE} fill="var(--color-raised)" stroke="var(--color-line)" strokeWidth={1.2} />
        {[1, -1].map((side) => (
          <g key={side} transform={side === -1 ? "translate(200,0) scale(-1,1)" : undefined}>
            {shapes.map((s) => {
              const r = rec[s.m];
              const b = bandOf(r);
              const hot = picked ? picked === s.m : focus?.includes(s.m);
              // a picked muscle gets a thick outline and the rest fade back, so even a small one is obvious
              const faded = !!picked && !hot;
              const mark = BAND_MARK[b.band];
              return (
                <g key={s.m}>
                  <path
                    d={s.d}
                    fill={b.colour}
                    fillOpacity={hot ? 1 : faded ? 0.22 : 0.82}
                    stroke={hot ? "var(--color-ink)" : "var(--color-bg)"}
                    strokeWidth={hot ? (picked ? 3 : 1.6) : 1}
                    data-picked={picked === s.m || undefined}
                  >
                    <title>{t("map.muscle", { muscle: MUSCLE_LABEL[s.m], pct: r, band: b.label })}</title>
                  </path>
                  {mark && (
                    <path
                      d={s.d}
                      fill={`url(#${id}-${mark})`}
                      opacity={faded ? 0.3 : 1}
                      pointerEvents="none"
                      aria-hidden="true"
                      data-mark={mark}
                    />
                  )}
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 text-xs uppercase tracking-wider text-faint">{label}</figcaption>
    </figure>
  );
}

export function BodyMap({
  rec,
  focus,
  picked,
  compact,
}: {
  rec: Record<Muscle, number>;
  focus?: Muscle[];
  /** The muscle the lifter tapped: outlined, with every other muscle faded back. */
  picked?: Muscle | null;
  compact?: boolean;
}) {
  return (
    <div>
      <div className={`flex gap-2 ${compact ? "max-w-[300px]" : "max-w-[380px]"} mx-auto`}>
        <Figure shapes={FRONT} rec={rec} label={t("map.front")} focus={focus} picked={picked} />
        <Figure shapes={BACK} rec={rec} label={t("map.back")} focus={focus} picked={picked} />
      </div>
      <Legend />
    </div>
  );
}

/** A legend swatch: the band's colour with the same mark the map uses. */
export function Swatch({ band, colour, hatchOnly }: { band: Band; colour: string; hatchOnly?: boolean }) {
  const id = useId().replace(/:/g, "");
  // the 3D map marks only Fatigued muscles (bright cross lines), so its legend does too
  const mark = hatchOnly ? (band === "fatigued" ? "hatch" : null) : BAND_MARK[band];
  return (
    <svg viewBox="0 0 12 12" className="keep-colours h-3.5 w-3.5 shrink-0" aria-hidden="true">
      {mark && <BandMarks id={id} />}
      <circle cx="6" cy="6" r="6" fill={colour} />
      {mark && <circle cx="6" cy="6" r="6" fill={`url(#${id}-${mark})`} data-mark={mark} />}
    </svg>
  );
}

export function Legend({ hatchOnly }: { hatchOnly?: boolean } = {}) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-4" aria-label={t("map.legend")}>
      {BANDS.map((b) => (
        <li key={b.band} className="flex flex-wrap items-center gap-x-2">
          <Swatch band={b.band} colour={b.colour} hatchOnly={hatchOnly} />
          <span className="text-ink">{b.label}</span>
          <span className="text-faint num">
            {b.min === 0 ? `<${num(0.4, { style: "percent" })}` : `${num(b.min / 100, { style: "percent" })}+`}
          </span>
        </li>
      ))}
    </ul>
  );
}
