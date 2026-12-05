import type { Metadata } from "next";

import { planMeta, planParams, PlanView } from "@/components/site/PlanView";

export const dynamicParams = false;
export const generateStaticParams = planParams;

type Props = { params: Promise<{ plan: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return planMeta("tr", (await params).plan);
}

export default async function Page({ params }: Props) {
  return <PlanView lang="tr" id={(await params).plan} />;
}
