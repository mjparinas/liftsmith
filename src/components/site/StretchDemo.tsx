"use client";

// A stretch on the public website's 3D figure. Every word comes from the server, so no language catalogue reaches
// the browser.
import { LiftDemoCore, type DemoWords } from "@/components/demo/LiftDemoCore";
import type { Muscle } from "@/lib/types";

export function StretchDemo({
  id,
  name,
  highlight,
  view,
  labels,
  words,
  phases,
  fallbackImage,
}: {
  id: string;
  name: string;
  highlight: Partial<Record<Muscle, number>>;
  view: "side" | "three";
  labels: Partial<Record<Muscle, string>>;
  words: DemoWords;
  phases: Record<string, string>;
  fallbackImage?: string;
}) {
  return (
    <LiftDemoCore
      exerciseId={`stretch:${id}`}
      name={name}
      highlight={highlight}
      view={view}
      labels={labels}
      words={words}
      phaseText={(label) => {
        if (phases[label]) return phases[label]!;
        const m = /^(.*?)( · [\d.]+s)?$/.exec(label);
        return m && phases[m[1]!] ? phases[m[1]!]! + (m[2] ?? "") : label;
      }}
      fallbackImage={fallbackImage}
      frameClassName="aspect-[4/3] sm:aspect-square lg:aspect-[4/3]"
      fps={30}
      maxDpr={1.5}
      dance={false}
    />
  );
}
