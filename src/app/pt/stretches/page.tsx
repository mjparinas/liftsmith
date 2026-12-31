import type { Metadata } from "next";

import { stretchIndexMeta, StretchIndexView } from "@/components/site/StretchLibraryView";

export const metadata: Metadata = stretchIndexMeta("pt");

export default function Page() {
  return <StretchIndexView lang="pt" />;
}
