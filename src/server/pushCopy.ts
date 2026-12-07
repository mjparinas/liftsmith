import { isMsgLang, type MsgLang } from "@/lib/messageText";
import { variantIndex } from "@/lib/pushVariant";
import * as text from "@/locales/text/push";
import {
  pushExtrasDe,
  pushExtrasEn,
  pushExtrasEs,
  pushExtrasFr,
  pushExtrasIt,
  pushExtrasJa,
  pushExtrasKo,
  pushExtrasPl,
  pushExtrasPt,
  pushExtrasTr,
} from "@/server/pushExtrasText";

/** Catalogue keys span push.ts and the generated extras (titles + .vN / .titleN). */
type Key = string;
type Catalog = Record<string, unknown>;

const CATALOG: Record<MsgLang, Catalog> = {
  en: { ...text.en, ...pushExtrasEn },
  es: { ...text.es, ...pushExtrasEs },
  fr: { ...text.fr, ...pushExtrasFr },
  de: { ...text.de, ...pushExtrasDe },
  it: { ...text.it, ...pushExtrasIt },
  ja: { ...text.ja, ...pushExtrasJa },
  pt: { ...text.pt, ...pushExtrasPt },
  ko: { ...text.ko, ...pushExtrasKo },
  pl: { ...text.pl, ...pushExtrasPl },
  tr: { ...text.tr, ...pushExtrasTr },
};

const NO_VARIANT = new Set<string>(["push.channel", "push.someone"]);

const TITLE_FALLBACK: Partial<Record<string, string>> = {
  follow: "push.title.friends",
  request: "push.title.friends",
  accept: "push.title.friends",
  like: "push.title.friends",
  comment: "push.title.friends",
  sent: "push.title.friends",
  challenge: "push.title.friends",
  tag: "push.title.friends",
  mention: "push.title.friends",
  reply: "push.title.friends",
  cheer: "push.title.friends",
  posted: "push.title.friends",
  best: "push.title.friends",
  checkin: "push.title.friends",
  checkinOmw: "push.title.friends",
  checkinGo: "push.title.friends",
  checkinNext: "push.title.friends",
  coachMsg: "push.title.coaching",
  coachTrained: "push.title.coaching",
  coachQuiet: "push.title.coaching",
  coachCheckin: "push.title.coaching",
  coachCheckinDone: "push.title.coaching",
  coachVideo: "push.title.coaching",
  coachVideoNote: "push.title.coaching",
  coachBooked: "push.title.coaching",
  coachCancelled: "push.title.coaching",
  coachPaid: "push.title.coaching",
  coachProgramSold: "push.title.coaching",
  coachFull: "push.title.coaching",
  coachFullAthlete: "push.title.coaching",
  coachPain: "push.title.coaching",
  coachReview: "push.title.coaching",
  coachProgramReview: "push.title.coaching",
  coachPlan: "push.title.coaching",
  coachPlanEnd: "push.title.coaching",
  coachProgramAssign: "push.title.coaching",
  coachProgramAssignEnd: "push.title.coaching",
  teamInvite: "push.title.coaching",
  gymNews: "push.title.gym",
  gymIssue: "push.title.gym",
  gymTrainer: "push.title.gym",
  clubMsg: "push.title.club",
  crewNew: "push.title.club",
  crewSoon: "push.title.club",
  communityShipped: "push.title.community",
  communityFixed: "push.title.community",
  communityPlanned: "push.title.community",
  communityProgress: "push.title.community",
  communityWont: "push.title.community",
  communityComment: "push.title.community",
  communityTeam: "push.title.community",
  communityMention: "push.title.community",
  referralFriend: "push.title.pro",
  referralInviter: "push.title.pro",
};

function line(lang: MsgLang, key: Key, vars: Record<string, string>): string {
  const raw = (CATALOG[lang][key] ?? CATALOG.en[key]) as string | undefined;
  if (typeof raw !== "string") return key;
  return raw.replace(/\{(\w+)\}/g, (all, k: string) => vars[k] ?? all);
}

function pick(lang: MsgLang, keys: Key[], vars: Record<string, string>): string {
  for (const k of keys) {
    const raw = (CATALOG[lang][k] ?? CATALOG.en[k]) as string | undefined;
    if (typeof raw === "string") return line(lang, k, vars);
  }
  return "";
}

/** Title and body for a remote push, with rotating variants when the catalogue has them. */
export function pushLine(lang: MsgLang, key: Key, vars: Record<string, string> = {}): string {
  return line(lang, key, vars);
}

export function pushAlert(lang: MsgLang, kind: string, seed: string, vars: Record<string, string>): { title: string; body: string } {
  const base = `push.${kind}` as Key;
  if (NO_VARIANT.has(base)) {
    return { title: "", body: line(lang, base, vars) };
  }
  const i = variantIndex(seed);
  const fb = (TITLE_FALLBACK[kind] ?? "push.title.friends") as Key;
  const title = pick(
    lang,
    [
      `${base}.title${i}` as Key,
      `${base}.title0` as Key,
      ...(i === 1 ? ([`${fb}.1`] as Key[]) : i === 2 ? ([`${fb}.2`] as Key[]) : []),
      fb,
    ],
    vars,
  );
  const body = pick(lang, [`${base}.v${i}` as Key, `${base}.v0` as Key, base], vars);
  return { title, body };
}

export function pushLang(raw: string): MsgLang {
  return isMsgLang(raw) ? raw : "en";
}

/** Push kinds that should carry title + alternate bodies in every language. */
export const PUSH_KINDS_WITH_VARIANTS = Object.keys(text.en).filter(
  (k) => k.startsWith("push.") && !NO_VARIANT.has(k as Key) && !k.includes(".title") && !k.includes(".v"),
) as Key[];
