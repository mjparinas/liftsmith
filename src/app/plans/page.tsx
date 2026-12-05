import type { Metadata } from "next";

import { plansIndexMeta, PlansIndexView } from "@/components/site/PlanView";

export const metadata: Metadata = plansIndexMeta("en");

export default function Page() {
  return <PlansIndexView lang="en" />;
}
