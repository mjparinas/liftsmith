import type { Metadata } from "next";

import { homeMetadata, HomeView } from "@/components/site/HomeView";
import { localArticleList } from "@/components/site/LocalArticleLinks";

// The home page in this language (src/lib/siteLang.ts). English is src/app/page.tsx; the page itself is HomeView.

export const metadata: Metadata = homeMetadata("tr");

export default async function Home() {
  return <HomeView lang="tr" articles={await localArticleList("tr")} />;
}
