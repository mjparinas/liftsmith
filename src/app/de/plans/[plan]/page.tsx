import type { Metadata } from "next";

import { planMeta, planParams, PlanView } from "@/components/site/PlanView";

export const dynamicParams = false;
export const generateStaticParams = planParams;

type Props = { params: Promise<{ plan: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return planMeta("de", (await params).plan);
}

export default async function Page({ params }: Props) {
  return <PlanView lang="de" id={(await params).plan} />;
}
