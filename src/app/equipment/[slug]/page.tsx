import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Crumbs, CtaBanner, CtaInline, JsonLd, LinkGrid, SitePage } from "@/components/site/SiteChrome";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/pageMeta";
import {
  EQUIPMENT_NAME,
  equipmentBySlug,
  equipmentLabel,
  equipmentSlug,
  equipmentWithPages,
  exerciseCollection,
  exercisesWith,
  lowerName,
  MUSCLE_NAME,
  muscleSlug,
  needsText,
  pairsWith,
} from "@/lib/seo";
import type { Equipment, Exercise, Muscle } from "@/lib/types";
import { encodeGen, GEN_DEFAULTS } from "@/lib/webWorkout";

export const dynamicParams = false;
export const generateStaticParams = () => equipmentWithPages().map((eq) => ({ slug: equipmentSlug(eq) }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const eq = equipmentBySlug((await params).slug);
  if (!eq || !exercisesWith(eq).length) return {};
  const n = exercisesWith(eq).length;
  return pageMeta({
    title: `${n} ${lowerName(equipmentLabel(eq))} exercise${n === 1 ? "" : "s"}`,
    description: `${n} exercises you can do with ${lowerName(EQUIPMENT_NAME[eq])}, grouped by muscle, with setup, form cues and a 3D demo for each.`,
    path: `/equipment/${equipmentSlug(eq)}/`,
  });
}

const AREAS: [string, Muscle[]][] = [
  ["chest", ["chest"]],
  ["back", ["lats", "upperBack", "traps", "lowerBack"]],
  ["shoulders", ["frontDelts", "sideDelts", "rearDelts"]],
  ["arms", ["biceps", "triceps", "forearms"]],
  ["legs", ["quads", "hamstrings", "glutes", "adductors", "calves"]],
  ["core", ["abs", "obliques"]],
];

/** The areas the exercises needing only this piece (and body weight) train as a main muscle. */
function coverage(list: Exercise[], eq: Equipment): string[] {
  const muscles = new Set(list.filter((e) => !e.cardio && e.needs.length === 1 && e.needs[0] === eq).flatMap((e) => e.primary));
  return AREAS.filter(([, ms]) => ms.some((m) => muscles.has(m))).map(([area]) => area);
}

const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export default async function EquipmentPage({ params }: Props) {
  const eq = equipmentBySlug((await params).slug);
  if (!eq) notFound();
  const list = exercisesWith(eq);
  if (!list.length) notFound();
  const name = lowerName(EQUIPMENT_NAME[eq]);
  const pairs = pairsWith(eq);
  const areas = coverage(list, eq);
  const jsonLd = exerciseCollection(`${equipmentLabel(eq)} exercises`, `/equipment/${equipmentSlug(eq)}/`, list);
  return (
    <SitePage kind="equipment" sticky={`Workouts for your ${name}`}>
      <JsonLd data={jsonLd} />
      <Crumbs items={[{ href: "/equipment/", label: "Equipment" }, { label: EQUIPMENT_NAME[eq] }]} />
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">{equipmentLabel(eq)} exercises</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        {list.length} exercise{list.length === 1 ? "" : "s"} that use {name}, with what else each one needs.
      </p>
      {areas.length > 0 && (
        <p className="mt-3 max-w-2xl text-muted">
          With just this and your body weight, you can train your {areas.length === AREAS.length ? "whole body: " : ""}
          {andList(areas)}.{" "}
          <Link
            href={`/tools/workout-generator/?w=${encodeGen({ ...GEN_DEFAULTS, equipment: [eq] })}`}
            prefetch={false}
            data-cta="equipment-generator"
            className="font-semibold text-accent underline underline-offset-2"
          >
            Build a free workout with it
          </Link>
        </p>
      )}
      {pairs.length > 0 && (
        <p className="mt-4 flex flex-wrap gap-2 text-sm">
          <span className="self-center text-muted">By muscle:</span>
          {pairs.map((p) => (
            <Link
              key={p.muscle}
              href={`/muscles/${muscleSlug(p.muscle)}/${equipmentSlug(eq)}/`}
              className="press inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 hover:border-accent/60"
            >
              {MUSCLE_NAME[p.muscle]} ({p.count})
            </Link>
          ))}
        </p>
      )}
      <LinkGrid
        items={list.map((e) => ({
          href: `/exercises/${e.id}/`,
          title: e.name,
          meta: `${e.primary.map((m) => MUSCLE_NAME[m]).join(", ")} · ${needsText(e)}`,
        }))}
      />
      <CtaInline
        cta="equipment-mid"
        title={`Workouts built around your ${name}`}
        body={`${BRAND.name} picks from these when the muscles they train have recovered, and works out the weight for every set.`}
        button="Plan with my equipment"
      />
      <CtaBanner
        cta="equipment-end"
        title="Never wonder what to do next"
        body={`Tell ${BRAND.name} what your gym has once. Every workout after that is planned for you, set by set.`}
      />
    </SitePage>
  );
}
