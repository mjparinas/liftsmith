// /forged/<id>/: the public Forged flipbook. Server build only (named page.api.tsx, so the static export
// for the native shells leaves it out). The story is the same interactive book as the app. Never indexed.
import type { Metadata } from "next";

import { ForgedPublicView } from "@/components/site/ForgedPublicView";
import { cleanInvite, INVITE_PARAM } from "@/lib/inviteLink";
import { forgedPageMeta, getForgedLink, isId } from "@/server/forgedLinks";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function one(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const link = isId(id) ? await getForgedLink(id).catch(() => null) : null;
  const meta = forgedPageMeta(link);
  return {
    title: { absolute: meta.title },
    description: meta.description,
    robots: { index: false, follow: false },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: meta.url,
      type: "website",
      siteName: "Liftsmith",
    },
    twitter: { card: "summary", title: meta.title, description: meta.description },
  };
}

export default async function ForgedPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const invite = cleanInvite(one(sp[INVITE_PARAM]));
  const link = isId(id) ? await getForgedLink(id).catch(() => null) : null;
  return <ForgedPublicView key={id} lang={link?.lang ?? "en"} payload={link?.payload ?? null} invite={invite} />;
}
