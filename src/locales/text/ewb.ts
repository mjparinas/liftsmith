import type { Message } from "@/lib/i18n";

// Text for keys starting "ewb.": Earn the week back (game.ts goalStreak, docs/decisions/engagement-and-juice.md):
// a missed week saved by one workout past the goal the week after, on Today's game card, Awards and Done.
// English is the source.

export const en = {
  "ewb.offer": {
    one: "Last week fell short, but you can earn it back. {count} more workout this week, one past your goal, keeps your {weeks}-week streak.",
    other:
      "Last week fell short, but you can earn it back. {count} more workouts this week, one past your goal, keep your {weeks}-week streak.",
  },
  "ewb.earned": {
    one: "Last week earned back. Your {count}-week streak keeps going.",
    other: "Last week earned back. Your {count}-week streak keeps going.",
  },
  "ewb.next": {
    one: "This week's goal is out of reach, but your {count}-week streak isn't over: one workout past your goal next week earns this week back.",
    other:
      "This week's goal is out of reach, but your {count}-week streak isn't over: one workout past your goal next week earns this week back.",
  },
} as const;

type Key = keyof typeof en;

export const es: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    one: "La semana pasada te quedaste corto, pero puedes recuperarla. {count} entrenamiento más esta semana, uno por encima de tu objetivo, mantiene tu racha de {weeks} semanas.",
    other:
      "La semana pasada te quedaste corto, pero puedes recuperarla. {count} entrenamientos más esta semana, uno por encima de tu objetivo, mantienen tu racha de {weeks} semanas.",
  },
  "ewb.earned": {
    one: "Semana pasada recuperada. Tu racha de {count} semana sigue en pie.",
    other: "Semana pasada recuperada. Tu racha de {count} semanas sigue en pie.",
  },
  "ewb.next": {
    one: "El objetivo de esta semana ya no se puede cumplir, pero tu racha de {count} semana no ha terminado: un entrenamiento por encima de tu objetivo la próxima semana recupera esta.",
    other:
      "El objetivo de esta semana ya no se puede cumplir, pero tu racha de {count} semanas no ha terminado: un entrenamiento por encima de tu objetivo la próxima semana recupera esta.",
  },
};

export const fr: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    one: "La semaine dernière n’a pas suffi, mais vous pouvez la rattraper. Encore {count} séance cette semaine, une de plus que votre objectif, garde votre série de {weeks} semaines.",
    other:
      "La semaine dernière n’a pas suffi, mais vous pouvez la rattraper. Encore {count} séances cette semaine, une de plus que votre objectif, gardent votre série de {weeks} semaines.",
  },
  "ewb.earned": {
    one: "Semaine dernière rattrapée. Votre série de {count} semaine continue.",
    other: "Semaine dernière rattrapée. Votre série de {count} semaines continue.",
  },
  "ewb.next": {
    one: "L’objectif de cette semaine est hors de portée, mais votre série de {count} semaine n’est pas finie : une séance de plus que votre objectif la semaine prochaine rattrape celle-ci.",
    other:
      "L’objectif de cette semaine est hors de portée, mais votre série de {count} semaines n’est pas finie : une séance de plus que votre objectif la semaine prochaine rattrape celle-ci.",
  },
};

export const de: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    one: "Letzte Woche hat nicht gereicht, aber du kannst sie zurückholen. Noch {count} Training diese Woche, eins mehr als dein Ziel, hält deine Serie von {weeks} Wochen.",
    other:
      "Letzte Woche hat nicht gereicht, aber du kannst sie zurückholen. Noch {count} Trainings diese Woche, eins mehr als dein Ziel, halten deine Serie von {weeks} Wochen.",
  },
  "ewb.earned": {
    one: "Letzte Woche zurückgeholt. Deine Serie von {count} Woche läuft weiter.",
    other: "Letzte Woche zurückgeholt. Deine Serie von {count} Wochen läuft weiter.",
  },
  "ewb.next": {
    one: "Das Wochenziel ist nicht mehr zu schaffen, aber deine Serie von {count} Woche ist nicht vorbei: Ein Training mehr als dein Ziel nächste Woche holt diese Woche zurück.",
    other:
      "Das Wochenziel ist nicht mehr zu schaffen, aber deine Serie von {count} Wochen ist nicht vorbei: Ein Training mehr als dein Ziel nächste Woche holt diese Woche zurück.",
  },
};

export const it: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    one: "La settimana scorsa non è bastata, ma puoi recuperarla. Ancora {count} allenamento questa settimana, uno oltre il tuo obiettivo, mantiene la tua serie di {weeks} settimane.",
    other:
      "La settimana scorsa non è bastata, ma puoi recuperarla. Ancora {count} allenamenti questa settimana, uno oltre il tuo obiettivo, mantengono la tua serie di {weeks} settimane.",
  },
  "ewb.earned": {
    one: "Settimana scorsa recuperata. La tua serie di {count} settimana continua.",
    other: "Settimana scorsa recuperata. La tua serie di {count} settimane continua.",
  },
  "ewb.next": {
    one: "L’obiettivo di questa settimana non è più raggiungibile, ma la tua serie di {count} settimana non è finita: un allenamento oltre il tuo obiettivo la prossima settimana recupera questa.",
    other:
      "L’obiettivo di questa settimana non è più raggiungibile, ma la tua serie di {count} settimane non è finita: un allenamento oltre il tuo obiettivo la prossima settimana recupera questa.",
  },
};

export const ja: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    other: "先週は目標に届きませんでしたが、取り戻せます。今週あと{count}回（目標より1回多く）で{weeks}週間の連続記録をキープ。",
  },
  "ewb.earned": { other: "先週を取り戻しました。{count}週間の連続記録は続きます。" },
  "ewb.next": {
    other:
      "今週の目標は達成できなくなりましたが、{count}週間の連続記録はまだ終わりません。来週、目標より1回多くトレーニングすれば今週を取り戻せます。",
  },
};

export const pt: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    one: "A semana passada ficou abaixo da meta, mas dá para recuperá-la. Mais {count} treino nesta semana, um acima da sua meta, mantém sua sequência de {weeks} semanas.",
    other:
      "A semana passada ficou abaixo da meta, mas dá para recuperá-la. Mais {count} treinos nesta semana, um acima da sua meta, mantêm sua sequência de {weeks} semanas.",
  },
  "ewb.earned": {
    one: "Semana passada recuperada. Sua sequência de {count} semana continua.",
    other: "Semana passada recuperada. Sua sequência de {count} semanas continua.",
  },
  "ewb.next": {
    one: "A meta desta semana ficou fora de alcance, mas sua sequência de {count} semana não acabou: um treino acima da sua meta na próxima semana recupera esta.",
    other:
      "A meta desta semana ficou fora de alcance, mas sua sequência de {count} semanas não acabou: um treino acima da sua meta na próxima semana recupera esta.",
  },
};

export const ko: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    other:
      "지난주는 목표에 못 미쳤지만 되찾을 수 있어요. 이번 주에 {count}번 더(목표보다 한 번 더) 운동하면 {weeks}주 연속 기록이 이어져요.",
  },
  "ewb.earned": { other: "지난주를 되찾았어요. {count}주 연속 기록이 계속돼요." },
  "ewb.next": {
    other:
      "이번 주 목표는 달성하기 어렵지만 {count}주 연속 기록은 끝나지 않았어요. 다음 주에 목표보다 한 번 더 운동하면 이번 주를 되찾아요.",
  },
};

export const tr: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    one: "Geçen hafta hedefin altında kaldı ama geri kazanabilirsin. Bu hafta {count} antrenman daha, hedefinin bir fazlası, {weeks} haftalık serini korur.",
    other:
      "Geçen hafta hedefin altında kaldı ama geri kazanabilirsin. Bu hafta {count} antrenman daha, hedefinin bir fazlası, {weeks} haftalık serini korur.",
  },
  "ewb.earned": {
    one: "Geçen hafta geri kazanıldı. {count} haftalık serin devam ediyor.",
    other: "Geçen hafta geri kazanıldı. {count} haftalık serin devam ediyor.",
  },
  "ewb.next": {
    one: "Bu haftanın hedefine ulaşamazsın ama {count} haftalık serin bitmedi: gelecek hafta hedefinden bir fazla antrenman bu haftayı geri kazandırır.",
    other:
      "Bu haftanın hedefine ulaşamazsın ama {count} haftalık serin bitmedi: gelecek hafta hedefinden bir fazla antrenman bu haftayı geri kazandırır.",
  },
};

export const pl: Partial<Record<Key, Message>> = {
  "ewb.offer": {
    one: "W zeszłym tygodniu zabrakło do celu, ale możesz go odrobić. Jeszcze {count} trening w tym tygodniu, o jeden więcej niż cel, utrzyma Twoją passę ({weeks} tyg.).",
    few: "W zeszłym tygodniu zabrakło do celu, ale możesz go odrobić. Jeszcze {count} treningi w tym tygodniu, o jeden więcej niż cel, utrzymają Twoją passę ({weeks} tyg.).",
    many: "W zeszłym tygodniu zabrakło do celu, ale możesz go odrobić. Jeszcze {count} treningów w tym tygodniu, o jeden więcej niż cel, utrzyma Twoją passę ({weeks} tyg.).",
    other:
      "W zeszłym tygodniu zabrakło do celu, ale możesz go odrobić. Jeszcze {count} treningu w tym tygodniu, o jeden więcej niż cel, utrzyma Twoją passę ({weeks} tyg.).",
  },
  "ewb.earned": {
    one: "Zeszły tydzień odrobiony. Twoja passa ({count} tydz.) trwa dalej.",
    few: "Zeszły tydzień odrobiony. Twoja passa ({count} tyg.) trwa dalej.",
    many: "Zeszły tydzień odrobiony. Twoja passa ({count} tyg.) trwa dalej.",
    other: "Zeszły tydzień odrobiony. Twoja passa ({count} tyg.) trwa dalej.",
  },
  "ewb.next": {
    one: "W tym tygodniu nie osiągniesz już celu, ale Twoja passa ({count} tydz.) się nie kończy: trening ponad cel w przyszłym tygodniu odrobi ten tydzień.",
    few: "W tym tygodniu nie osiągniesz już celu, ale Twoja passa ({count} tyg.) się nie kończy: trening ponad cel w przyszłym tygodniu odrobi ten tydzień.",
    many: "W tym tygodniu nie osiągniesz już celu, ale Twoja passa ({count} tyg.) się nie kończy: trening ponad cel w przyszłym tygodniu odrobi ten tydzień.",
    other:
      "W tym tygodniu nie osiągniesz już celu, ale Twoja passa ({count} tyg.) się nie kończy: trening ponad cel w przyszłym tygodniu odrobi ten tydzień.",
  },
};
