// Experiment harness: white weight stamps on 3D dumbbell heads. Not linked; noindex.
import type { Metadata } from "next";

import { DumbbellLabelLab } from "@/components/site/DumbbellLabelLab";

export const metadata: Metadata = {
  title: "Dumbbell weight labels (lab)",
  robots: { index: false, follow: false },
};

export default function DumbbellLabelsLabPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 text-ink">
      <h1 className="mb-2 text-2xl font-extrabold tracking-tight">Dumbbell weight labels</h1>
      <p className="mb-6 text-sm text-muted">
        Experiment: black rubber hex heads; size and white stamp grow with the weight. Lab only.
      </p>
      <DumbbellLabelLab />
    </main>
  );
}
