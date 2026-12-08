"use client";

import { useEffect, useState } from "react";

import { figureStill } from "@/components/demo/still";
import { LiftDemoCore } from "@/components/demo/LiftDemoCore";
import type { Unit } from "@/lib/types";

const EXERCISE = { id: "lateral-raise", name: "Lateral raise" };

const WEIGHTS: { w: number; unit: Unit; label: string }[] = [
  { w: 5, unit: "lb", label: "5 lb" },
  { w: 20, unit: "lb", label: "20 lb" },
  { w: 45, unit: "lb", label: "45 lb" },
  { w: 70, unit: "lb", label: "70 lb" },
  { w: 5, unit: "kg", label: "5 kg" },
  { w: 20, unit: "kg", label: "20 kg" },
];

/** Lab harness: hex dumbbells sized and stamped by weight. */
export function DumbbellLabelLab() {
  const [stills, setStills] = useState<{ key: string; label: string; url: string | null }[]>([]);
  const [live, setLive] = useState(WEIGHTS[1]!);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const out: { key: string; label: string; url: string | null }[] = [];
      for (const s of WEIGHTS) {
        const c = await figureStill({
          exerciseId: EXERCISE.id,
          body: "male",
          width: 720,
          height: 720,
          bellWeight: s.w,
          unit: s.unit,
        });
        if (cancelled) return;
        const key = `${s.w}${s.unit}`;
        out.push({ key, label: s.label, url: c ? c.toDataURL("image/png") : null });
        setStills([...out]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">Live · {EXERCISE.name}</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          {WEIGHTS.map((s) => (
            <button
              key={`${s.w}${s.unit}`}
              type="button"
              className={`rounded-lg border px-3 py-2 text-sm ${live.w === s.w && live.unit === s.unit ? "border-accent bg-accent/10" : "border-line bg-surface"}`}
              onClick={() => setLive(s)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <LiftDemoCore
          exerciseId={EXERCISE.id}
          bellWeight={live.w}
          unit={live.unit}
          controls
          bodyToggle
          labels={{}}
          fps={30}
          maxDpr={1.5}
        />
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">Still frames by weight</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WEIGHTS.map((s) => {
            const key = `${s.w}${s.unit}`;
            const hit = stills.find((x) => x.key === key);
            return (
              <figure key={key} className="overflow-hidden rounded-xl border border-line bg-[#070b14]">
                {hit?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- lab harness, data URLs
                  <img src={hit.url} alt={`${EXERCISE.name} with ${s.label} hex dumbbells`} className="block w-full" />
                ) : (
                  <div className="flex h-64 items-center justify-center text-sm text-muted">Drawing…</div>
                )}
                <figcaption className="border-t border-line px-3 py-2 text-sm">{s.label}</figcaption>
              </figure>
            );
          })}
        </div>
      </section>
    </div>
  );
}
