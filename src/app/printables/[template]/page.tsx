import type { Metadata } from "next";

import { printableMeta, printableParams, PrintableView } from "@/components/site/PrintablesView";

export const dynamicParams = false;
export const generateStaticParams = printableParams;

type Props = { params: Promise<{ template: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return printableMeta((await params).template);
}

export default async function Page({ params }: Props) {
  return <PrintableView slug={(await params).template} />;
}
