import type { Metadata } from "next";

import { StretchLibraryView, stretchMeta, stretchParams } from "@/components/site/StretchLibraryView";

export const dynamicParams = false;
export const generateStaticParams = stretchParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return stretchMeta("pl", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <StretchLibraryView lang="pl" slug={(await params).slug} />;
}
