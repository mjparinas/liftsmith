import type { Metadata } from "next";
import Link from "next/link";

import { SitePage } from "@/components/site/SiteChrome";
import { SkinBenchLab } from "@/components/site/SkinBenchLab";

export const metadata: Metadata = {
  title: "Skin lab · hybrid figure",
  robots: { index: false, follow: false },
};

/** Lab only: hybrid flesh on the procedural figure, any exercise. Not in the sitemap; safe to deploy. */
export default function SkinBenchLabPage() {
  return (
    <SitePage kind="exercise" sticky="Back to exercises" path="/exercises/">
      <p className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted">Lab · not indexed</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Hybrid flesh · model lab</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Private model-testing page for the procedural 3D figure (Option C hybrid). Pick any exercise with a motion, or step with Back /
        Next. Same engine as{" "}
        <Link href="/exercises/bench-press/" className="text-accent underline-offset-2 hover:underline">
          the live demos
        </Link>
        ; not linked from the public nav or sitemap.
      </p>
      <div className="mt-8">
        <SkinBenchLab />
      </div>
    </SitePage>
  );
}
