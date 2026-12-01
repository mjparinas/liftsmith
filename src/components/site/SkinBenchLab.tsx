"use client";

// Lab: hybrid flesh on the procedural figure, any exercise with a motion. For model testing only
// (not linked from the sitemap). Deployable; robots noindex on the page.
import { useMemo, useState } from "react";

import {
  DEMO_SKIN_GROUP_LABELS,
  DEMO_SKIN_GROUP_ORDER,
  DEMO_SKIN_PRESETS,
  demoSkinPreset,
  type DemoSkin,
  type DemoSkinGroup,
} from "@/components/demo/colours";
import { LiftDemoCore } from "@/components/demo/LiftDemoCore";
import { hasMotion } from "@/lib/demo/motions";
import { EXERCISES } from "@/lib/exercises";

const LAB_EXERCISES = EXERCISES.filter((e) => hasMotion(e.id))
  .map((e) => ({ id: e.id, name: e.name }))
  .sort((a, b) => a.name.localeCompare(b.name, "en-CA"));

const SKINS_BY_GROUP = DEMO_SKIN_GROUP_ORDER.map((group) => ({
  group,
  label: DEMO_SKIN_GROUP_LABELS[group],
  skins: (Object.keys(DEMO_SKIN_PRESETS) as DemoSkin[]).filter((id) => DEMO_SKIN_PRESETS[id].group === group),
}));

export function SkinBenchLab() {
  const [i, setI] = useState(() =>
    Math.max(
      0,
      LAB_EXERCISES.findIndex((e) => e.id === "bench-press"),
    ),
  );
  const [q, setQ] = useState("");
  const [skin, setSkin] = useState<DemoSkin>("hybrid");
  const [group, setGroup] = useState<DemoSkinGroup>("classic");
  const cur = LAB_EXERCISES[i] ?? LAB_EXERCISES[0]!;
  const go = (next: number) => setI(((next % LAB_EXERCISES.length) + LAB_EXERCISES.length) % LAB_EXERCISES.length);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return LAB_EXERCISES;
    return LAB_EXERCISES.filter((e) => e.name.toLowerCase().includes(needle) || e.id.includes(needle));
  }, [q]);
  const skinsInGroup = useMemo(() => SKINS_BY_GROUP.find((g) => g.group === group)?.skins ?? SKINS_BY_GROUP[0]!.skins, [group]);
  const preset = demoSkinPreset(skin);

  return (
    <section>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <label htmlFor="lab-search" className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted">
              Search
            </label>
            <input
              id="lab-search"
              type="search"
              placeholder="e.g. leg curl"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="mt-1 w-full max-w-xl rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label htmlFor="lab-exercise" className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted">
              Exercise
              {q.trim() ? (
                <span className="ml-2 normal-case tracking-normal text-muted">
                  {filtered.length} match{filtered.length === 1 ? "" : "es"}
                </span>
              ) : null}
            </label>
            <select
              id="lab-exercise"
              className="mt-1 w-full max-w-xl rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
              value={filtered.some((e) => e.id === cur.id) ? cur.id : (filtered[0]?.id ?? cur.id)}
              onChange={(e) => {
                const j = LAB_EXERCISES.findIndex((x) => x.id === e.target.value);
                if (j >= 0) setI(j);
              }}
            >
              {filtered.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex max-w-xl flex-col gap-2 sm:flex-row">
            <div className="min-w-0 flex-1">
              <label htmlFor="lab-skin-group" className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted">
                Skin style
              </label>
              <select
                id="lab-skin-group"
                className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
                value={group}
                onChange={(e) => {
                  const next = e.target.value as DemoSkinGroup;
                  setGroup(next);
                  const first = SKINS_BY_GROUP.find((g) => g.group === next)?.skins[0];
                  if (first) setSkin(first);
                }}
              >
                {SKINS_BY_GROUP.map((g) => (
                  <option key={g.group} value={g.group}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0 flex-1">
              <label htmlFor="lab-skin" className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted">
                Look
              </label>
              <select
                id="lab-skin"
                className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
                value={skinsInGroup.includes(skin) ? skin : skinsInGroup[0]!}
                onChange={(e) => setSkin(e.target.value as DemoSkin)}
              >
                {skinsInGroup.map((id) => (
                  <option key={id} value={id}>
                    {DEMO_SKIN_PRESETS[id].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="press min-h-11 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-accent/60"
            onClick={() => go(i - 1)}
          >
            Back
          </button>
          <button
            type="button"
            className="press min-h-11 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-accent/60"
            onClick={() => go(i + 1)}
          >
            Next
          </button>
        </div>
      </div>
      <p className="mb-3 text-sm text-muted">
        {preset.label} · {cur.name}
        <span className="ml-2 font-mono text-[0.6875rem] text-muted">
          {i + 1}/{LAB_EXERCISES.length}
        </span>
      </p>
      <LiftDemoCore exerciseId={cur.id} skin={skin} controls bodyToggle labels={{}} fps={30} maxDpr={1.5} autoPlay2d={false} />
      <p className="mt-2 text-xs text-muted">Lab only — not in the sitemap. Live site stays on classic cyan.</p>
    </section>
  );
}
