import type { Metadata } from "next";

import { plansIndexMeta, PlansIndexView } from "@/components/site/PlanView";

export const metadata: Metadata = plansIndexMeta("de");

export default function Page() {
  return <PlansIndexView lang="de" />;
}
