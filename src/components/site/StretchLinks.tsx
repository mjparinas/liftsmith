// Links from muscle and exercise pages into the public stretching library.
import Link from "next/link";

import { appLine } from "@/components/site/StretchLibraryView";
import { localPath, type SiteLang } from "@/lib/siteLang";
import { STRETCHES } from "@/lib/stretches";
import { collectionForMuscle, publicStretchPath, STRETCH_COLLECTIONS, stretchPath, WARMUP_ROUTINES } from "@/lib/stretchLibrary";
import type { Exercise, Muscle } from "@/lib/types";
import { STRETCH_TEXT } from "@/locales/site/stretches";
import { STRETCH_FOOTER } from "@/locales/site/stretches/footer";

export function StretchLinks({ lang = "en", muscle, exercise }: { lang?: SiteLang; muscle?: Muscle; exercise?: Exercise }) {
  const t = STRETCH_TEXT[lang];
  const muscles = muscle ? [muscle] : (exercise?.primary ?? []);
  const items: { href: string; label: string }[] = [];
  const add = (path: string, label: string) => {
    const href = localPath(lang, path);
    if (!items.some((i) => i.href === href)) items.push({ href, label });
  };
  if (exercise) {
    const routines = WARMUP_ROUTINES.filter((r) => r.lift === exercise.id);
    for (const r of routines) add(stretchPath(r.id), t.routineText[r.id].name);
  }
  const collections = [
    ...new Set(muscles.flatMap((m) => STRETCH_COLLECTIONS.filter((c) => c === collectionForMuscle(m) && c.muscles.includes(m)))),
  ];
  for (const c of collections.slice(0, 2)) add(stretchPath(c.id), t.collections[c.id].name);
  const matching = STRETCHES.filter((s) => s.for[0] && muscles.includes(s.for[0]));
  const warm = matching.find((s) => s.kind === "warm");
  const cool = matching.filter((s) => s.kind === "cool");
  for (const s of [...(warm ? [warm] : []), ...cool].slice(0, 3)) add(publicStretchPath(s.id), appLine(lang, s.textKey));
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold tracking-tight">{STRETCH_FOOTER[lang]}</h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {items.map((i) => (
          <li key={i.href}>
            <Link
              href={i.href}
              className="press inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm hover:border-accent/60"
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
