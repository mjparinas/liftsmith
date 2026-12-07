// Unsubscribe from every reminder email. GET (the footer link) shows a page with a button; POST is the
// button and also RFC 8058 one-click unsubscribe from mail apps (List-Unsubscribe-Post), so it always stops
// everything. Keeping only some kinds happens in the app, whose switches are the ones the phone syncs.
import { timingSafeEqual } from "node:crypto";

import { BRAND } from "@/lib/brand";
import { say, type MsgLang } from "@/lib/messageText";
import { APP_PATH, SITE_URL } from "@/lib/site";
import { langFrom } from "@/server/publicProfile";
import { page } from "@/server/reminderEmails";
import { fields, html, setup } from "@/server/reminderHttp";
import { unsubscribe, unsubToken } from "@/server/reminders";

const CHOOSE_URL = `${SITE_URL}${APP_PATH}#/settings/reminders`;

/** The language the emails go out in when the link is genuine, else the reader's browser language. */
async function langOf(req: Request, f: URLSearchParams, s: ReturnType<typeof setup>): Promise<MsgLang> {
  const id = f.get("s") ?? "";
  const token = Buffer.from(f.get("t") ?? "");
  if (s && /^[0-9a-f]{32}$/.test(id)) {
    const want = Buffer.from(unsubToken(id, s.env.secret));
    if (token.length === want.length && timingSafeEqual(token, want)) {
      try {
        const lang = (await s.store.get(id))?.plan.lang;
        if (lang) return lang;
      } catch {
        // the database is down: the browser's language will do
      }
    }
  }
  return langFrom(req);
}

const choose = (lang: MsgLang) => ({ label: say(lang, "rmd.unsub.choose"), url: CHOOSE_URL });

export async function GET(req: Request) {
  const f = await fields(req);
  const lang = await langOf(req, f, setup());
  return html(
    page(
      say(lang, "rmd.unsub.title"),
      say(lang, "rmd.unsub.ask", { brand: BRAND.name }),
      {
        action: "/api/reminders/unsubscribe/",
        fields: { s: f.get("s") ?? "", t: f.get("t") ?? "" },
        button: say(lang, "rmd.unsub.button"),
      },
      { lang, note: say(lang, "rmd.unsub.keepSome"), link: choose(lang) },
    ),
  );
}

export async function POST(req: Request) {
  const s = setup();
  const f = await fields(req);
  const lang = await langOf(req, f, s);
  if (!s) return html(page(say(lang, "rmd.unsub.na"), say(lang, "rmd.unsub.naBody"), undefined, { lang }), 503);
  const ok = await unsubscribe(f.get("s") ?? "", f.get("t") ?? "", s.store, s.mail, s.env, Date.now());
  if (!ok) return html(page(say(lang, "rmd.unsub.bad"), say(lang, "rmd.unsub.badBody"), undefined, { lang }), 400);
  return html(
    page(say(lang, "rmd.unsub.done"), say(lang, "rmd.unsub.doneBody"), undefined, {
      lang,
      done: true,
      note: say(lang, "rmd.unsub.back"),
      link: choose(lang),
    }),
  );
}
