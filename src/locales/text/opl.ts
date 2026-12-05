import type { Message } from "@/lib/i18n";

// Official Plans shelf UI (`OfficialPlans.tsx`, docs/decisions/official-plans.md). Plan titles/abouts stay
// English in the catalogue in v1; this file is the chrome around them.

export const en = {
  "opl.title": "Plans",
  "opl.kicker": "From Liftsmith",
  "opl.intro":
    "About two hundred ready-made workouts and multi-week programs. Search, like the ones you want — likes stay at the top — and save a day to your routines.",
  "opl.introShort": "Ready-made workouts and multi-week programs from Liftsmith.",
  "opl.browse": "Browse plans",
  "opl.search": "Search plans",
  "opl.searchPlaceholder": "PPL, glutes, full body, beginner…",
  "opl.allGoals": "All goals",
  "opl.goal": "Goal",
  "opl.level": "Level",
  "opl.allLevels": "All levels",
  "opl.sortBy": "Sort by",
  "opl.sort.forYou": "For you",
  "opl.sort.popular": "Popular",
  "opl.sort.new": "New",
  "opl.fitsGym": "Fits my gym",
  "opl.fitsGymHint": "Only plans {gym} has the equipment for.",
  "opl.forWhom": "Best for",
  "opl.liked": "Liked",
  "opl.like": "Like",
  "opl.unlike": "Unlike",
  "opl.likeAria": "Like {title}",
  "opl.unlikeAria": "Unlike {title}",
  "opl.matches": "{why}",
  "opl.free": "Free",
  "opl.pro": "Pro",
  "opl.workout": "Workout",
  "opl.program": "Program",
  "opl.weeks": { one: "{count} week", other: "{count} weeks" },
  "opl.days": { one: "{count} day a week", other: "{count} days a week" },
  "opl.minutes": "About {count} min",
  "opl.none": "No plans match",
  "opl.noneBody": "Try fewer words, another goal, or turn off Fits my gym.",
  "opl.gone": "That plan isn't here",
  "opl.goneBody": "It may have been renamed. Browse plans to find another.",
  "opl.back": "Back to plans",
  "opl.saveDay": "Save to my routines",
  "opl.saveAll": "Save all days to my routines",
  "opl.saved": "Saved",
  "opl.unlock": "See Pro to unlock",
  "opl.dayN": "Day {n}: {name}",
  "opl.exercises": { one: "{count} exercise", other: "{count} exercises" },
  "opl.fromLiftsmith": "Plans from Liftsmith",
};

export type Key = keyof typeof en;

export const es: Partial<Record<Key, Message>> = {
  "opl.title": "Planes",
  "opl.kicker": "De Liftsmith",
  "opl.introShort": "Entrenamientos y programas de varias semanas de Liftsmith.",
  "opl.browse": "Ver planes",
  "opl.search": "Buscar planes",
  "opl.searchPlaceholder": "PPL, glúteos, cuerpo completo…",
  "opl.sort.forYou": "Para ti",
  "opl.sort.popular": "Populares",
  "opl.sort.new": "Nuevos",
  "opl.like": "Me gusta",
  "opl.unlike": "Quitar me gusta",
  "opl.forWhom": "Ideal para",
  "opl.fromLiftsmith": "Planes de Liftsmith",
};

export const fr: Partial<Record<Key, Message>> = {
  "opl.title": "Programmes",
  "opl.kicker": "Par Liftsmith",
  "opl.browse": "Parcourir les programmes",
  "opl.search": "Rechercher",
  "opl.sort.forYou": "Pour vous",
  "opl.sort.popular": "Populaires",
  "opl.sort.new": "Nouveaux",
  "opl.like": "J’aime",
  "opl.unlike": "Je n’aime plus",
  "opl.forWhom": "Idéal pour",
  "opl.fromLiftsmith": "Programmes Liftsmith",
};

export const de: Partial<Record<Key, Message>> = {
  "opl.title": "Pläne",
  "opl.browse": "Pläne durchsuchen",
  "opl.sort.forYou": "Für dich",
  "opl.sort.popular": "Beliebt",
  "opl.sort.new": "Neu",
  "opl.like": "Gefällt mir",
  "opl.unlike": "Gefällt mir nicht mehr",
  "opl.forWhom": "Am besten für",
  "opl.fromLiftsmith": "Pläne von Liftsmith",
};

export const it: Partial<Record<Key, Message>> = {
  "opl.title": "Piani",
  "opl.browse": "Sfoglia i piani",
  "opl.sort.forYou": "Per te",
  "opl.sort.popular": "Popolari",
  "opl.sort.new": "Nuovi",
  "opl.like": "Mi piace",
  "opl.unlike": "Non mi piace più",
  "opl.forWhom": "Ideale per",
  "opl.fromLiftsmith": "Piani di Liftsmith",
};

export const ja: Partial<Record<Key, Message>> = {
  "opl.title": "プラン",
  "opl.browse": "プランを見る",
  "opl.sort.forYou": "おすすめ",
  "opl.sort.popular": "人気",
  "opl.sort.new": "新着",
  "opl.like": "いいね",
  "opl.unlike": "いいね解除",
  "opl.forWhom": "向いている人",
  "opl.fromLiftsmith": "Liftsmithのプラン",
};

export const pt: Partial<Record<Key, Message>> = {
  "opl.title": "Planos",
  "opl.browse": "Ver planos",
  "opl.sort.forYou": "Para você",
  "opl.sort.popular": "Populares",
  "opl.sort.new": "Novos",
  "opl.like": "Curtir",
  "opl.unlike": "Descurtir",
  "opl.forWhom": "Ideal para",
  "opl.fromLiftsmith": "Planos da Liftsmith",
};

export const ko: Partial<Record<Key, Message>> = {
  "opl.title": "플랜",
  "opl.browse": "플랜 보기",
  "opl.sort.forYou": "추천",
  "opl.sort.popular": "인기",
  "opl.sort.new": "최신",
  "opl.like": "좋아요",
  "opl.unlike": "좋아요 취소",
  "opl.forWhom": "이런 분께",
  "opl.fromLiftsmith": "Liftsmith 플랜",
};

export const tr: Partial<Record<Key, Message>> = {
  "opl.title": "Planlar",
  "opl.browse": "Planlara göz at",
  "opl.sort.forYou": "Senin için",
  "opl.sort.popular": "Popüler",
  "opl.sort.new": "Yeni",
  "opl.like": "Beğen",
  "opl.unlike": "Beğenmekten vazgeç",
  "opl.forWhom": "Kimler için",
  "opl.fromLiftsmith": "Liftsmith planları",
};

export const pl: Partial<Record<Key, Message>> = {
  "opl.title": "Plany",
  "opl.browse": "Przeglądaj plany",
  "opl.sort.forYou": "Dla ciebie",
  "opl.sort.popular": "Popularne",
  "opl.sort.new": "Nowe",
  "opl.like": "Lubię",
  "opl.unlike": "Nie lubię",
  "opl.forWhom": "Najlepsze dla",
  "opl.fromLiftsmith": "Plany Liftsmith",
};
