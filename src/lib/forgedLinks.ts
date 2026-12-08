"use client";

// Opt-in public Forged flipbook links (server: src/server/forgedLinks.ts; page: src/app/forged/[id]/).
import { api, AuthError, readAccount } from "./auth";
import type { ForgedPublicPayload } from "./forgedPublic";
import { currentLang, t } from "./i18n";

export interface ForgedLink {
  id: string;
  year: number;
  createdAt: number;
  url: string;
}

export function forgedLinkError(e: unknown): string {
  if (e instanceof AuthError) {
    if (e.message === "offline") return t("link.offline");
    if (e.message === "signedOut") return t("forged.publishNeedAccount");
    if (e.message === "full") return t("link.full");
    if (e.message === "slow") return t("link.slow");
  }
  return t("link.failed");
}

export async function createForgedLink(payload: ForgedPublicPayload): Promise<ForgedLink> {
  const account = readAccount();
  if (!account) throw new AuthError("signedOut", 401);
  const { link } = await api<{ link: ForgedLink }>("/api/forged/", {
    token: account.token,
    body: { lang: currentLang(), payload },
  });
  return link;
}
