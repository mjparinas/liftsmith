import type { Metadata } from "next";

import { plansIndexMeta, PlansIndexView } from "@/components/site/PlanView";

export const metadata: Metadata = plansIndexMeta("it");

export default function Page() {
  return <PlansIndexView lang="it" />;
}
