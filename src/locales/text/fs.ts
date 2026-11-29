import type { Message } from "@/lib/i18n";

// Text for keys starting "fs.", fresh starts (src/lib/freshStart.ts: a clean slate and an easier first week after a
// break or at the start of a month), in all ten languages. English is the source.

export const en = {
  "fs.why.sets": "a set fewer and 2+ reps in reserve for an easier week",
  "fs.break.title": "Clean slate",
  "fs.break.why": {
    one: "{count} day since your last workout. Nothing to make up: this week starts fresh.",
    other: "{count} days since your last workout. Nothing to make up: this week starts fresh.",
  },
  "fs.break.advice":
    "Your first week back is easier on its own: a set fewer per exercise, every set 2 or more reps short of failure, and weights that build back over three workouts.",
  "fs.month.title": "New month, clean slate",
  "fs.month.why": {
    one: "Last month: {done} of {count} workout. That's behind you, and this month starts at zero.",
    other: "Last month: {done} of {count} workouts. That's behind you, and this month starts at zero.",
  },
  "fs.month.advice": "Ease in with an easier first week: a set fewer per exercise and every set 2 or more reps short of failure.",
  "fs.month.action": "Ease me in this week",
  "fs.chip": { one: "Easier week · {count} day left", other: "Easier week · {count} days left" },
  "fs.sheet.title": "Your easier week",
  "fs.sheet.break": {
    one: "After {count} day away, this week eases you back in: a set fewer per exercise (never under two), every set 2 or more reps short of failure, and no push days or challenges. Weights build back over your first three workouts.",
    other:
      "After {count} days away, this week eases you back in: a set fewer per exercise (never under two), every set 2 or more reps short of failure, and no push days or challenges. Weights build back over your first three workouts.",
  },
  "fs.sheet.month":
    "You chose an easier first week for the new month: a set fewer per exercise (never under two), every set 2 or more reps short of failure, and no push days or challenges.",
  "fs.sheet.left": {
    one: "{count} day left. Then your plan goes back to its usual sets and effort.",
    other: "{count} days left. Then your plan goes back to its usual sets and effort.",
  },
  "fs.sheet.off": "Train as usual",
};

type Key = keyof typeof en;

export const es: Partial<Record<Key, Message>> = {
  "fs.why.sets": "una serie menos y 2+ repeticiones en reserva por una semana más suave",
  "fs.break.title": "Borrón y cuenta nueva",
  "fs.break.why": {
    one: "{count} día desde tu último entrenamiento. No hay nada que recuperar: esta semana empieza de cero.",
    other: "{count} días desde tu último entrenamiento. No hay nada que recuperar: esta semana empieza de cero.",
  },
  "fs.break.advice":
    "Tu primera semana de vuelta es más suave por sí sola: una serie menos por ejercicio, cada serie a 2 o más repeticiones del fallo y pesos que vuelven a subir en tres entrenamientos.",
  "fs.month.title": "Mes nuevo, borrón y cuenta nueva",
  "fs.month.why": {
    one: "El mes pasado: {done} de {count} entrenamiento. Eso ya pasó, y este mes empieza de cero.",
    other: "El mes pasado: {done} de {count} entrenamientos. Eso ya pasó, y este mes empieza de cero.",
  },
  "fs.month.advice":
    "Empieza con una primera semana más suave: una serie menos por ejercicio y cada serie a 2 o más repeticiones del fallo.",
  "fs.month.action": "Empezar suave esta semana",
  "fs.chip": { one: "Semana suave · queda {count} día", other: "Semana suave · quedan {count} días" },
  "fs.sheet.title": "Tu semana más suave",
  "fs.sheet.break": {
    one: "Tras {count} día fuera, esta semana te ayuda a volver: una serie menos por ejercicio (nunca menos de dos), cada serie a 2 o más repeticiones del fallo y sin días de apretar ni retos. Los pesos vuelven a subir en tus tres primeros entrenamientos.",
    other:
      "Tras {count} días fuera, esta semana te ayuda a volver: una serie menos por ejercicio (nunca menos de dos), cada serie a 2 o más repeticiones del fallo y sin días de apretar ni retos. Los pesos vuelven a subir en tus tres primeros entrenamientos.",
  },
  "fs.sheet.month":
    "Elegiste una primera semana más suave para el mes nuevo: una serie menos por ejercicio (nunca menos de dos), cada serie a 2 o más repeticiones del fallo y sin días de apretar ni retos.",
  "fs.sheet.left": {
    one: "Queda {count} día. Después tu plan vuelve a sus series y esfuerzo de siempre.",
    other: "Quedan {count} días. Después tu plan vuelve a sus series y esfuerzo de siempre.",
  },
  "fs.sheet.off": "Entrenar como siempre",
};

export const fr: Partial<Record<Key, Message>> = {
  "fs.why.sets": "une série de moins et 2+ répétitions en réserve pour une semaine plus douce",
  "fs.break.title": "On repart de zéro",
  "fs.break.why": {
    one: "{count} jour depuis ta dernière séance. Rien à rattraper : cette semaine repart à neuf.",
    other: "{count} jours depuis ta dernière séance. Rien à rattraper : cette semaine repart à neuf.",
  },
  "fs.break.advice":
    "Ta première semaine de reprise est plus douce d'elle-même : une série de moins par exercice, chaque série à 2 répétitions ou plus de l'échec, et des charges qui remontent en trois séances.",
  "fs.month.title": "Nouveau mois, page blanche",
  "fs.month.why": {
    one: "Le mois dernier : {done} séance sur {count}. C'est derrière toi, et ce mois repart à zéro.",
    other: "Le mois dernier : {done} séances sur {count}. C'est derrière toi, et ce mois repart à zéro.",
  },
  "fs.month.advice":
    "Reprends en douceur avec une première semaine plus facile : une série de moins par exercice et chaque série à 2 répétitions ou plus de l'échec.",
  "fs.month.action": "Reprendre en douceur",
  "fs.chip": { one: "Semaine douce · {count} jour restant", other: "Semaine douce · {count} jours restants" },
  "fs.sheet.title": "Ta semaine plus douce",
  "fs.sheet.break": {
    one: "Après {count} jour d'absence, cette semaine te remet en route : une série de moins par exercice (jamais moins de deux), chaque série à 2 répétitions ou plus de l'échec, et ni jour à fond ni défi. Les charges remontent sur tes trois premières séances.",
    other:
      "Après {count} jours d'absence, cette semaine te remet en route : une série de moins par exercice (jamais moins de deux), chaque série à 2 répétitions ou plus de l'échec, et ni jour à fond ni défi. Les charges remontent sur tes trois premières séances.",
  },
  "fs.sheet.month":
    "Tu as choisi une première semaine plus douce pour le nouveau mois : une série de moins par exercice (jamais moins de deux), chaque série à 2 répétitions ou plus de l'échec, et ni jour à fond ni défi.",
  "fs.sheet.left": {
    one: "Encore {count} jour. Ensuite ton plan reprend ses séries et son effort habituels.",
    other: "Encore {count} jours. Ensuite ton plan reprend ses séries et son effort habituels.",
  },
  "fs.sheet.off": "S'entraîner comme d'habitude",
};

export const de: Partial<Record<Key, Message>> = {
  "fs.why.sets": "ein Satz weniger und 2+ Wiederholungen in Reserve für eine leichtere Woche",
  "fs.break.title": "Neustart",
  "fs.break.why": {
    one: "{count} Tag seit deinem letzten Training. Nichts nachzuholen: Diese Woche fängt frisch an.",
    other: "{count} Tage seit deinem letzten Training. Nichts nachzuholen: Diese Woche fängt frisch an.",
  },
  "fs.break.advice":
    "Deine erste Woche zurück ist von selbst leichter: ein Satz weniger pro Übung, jeder Satz 2 oder mehr Wiederholungen vor dem Versagen, und die Gewichte bauen sich über drei Trainings wieder auf.",
  "fs.month.title": "Neuer Monat, neuer Anfang",
  "fs.month.why": {
    one: "Letzter Monat: {done} von {count} Training. Das liegt hinter dir, und dieser Monat startet bei null.",
    other: "Letzter Monat: {done} von {count} Trainings. Das liegt hinter dir, und dieser Monat startet bei null.",
  },
  "fs.month.advice":
    "Steig mit einer leichteren ersten Woche ein: ein Satz weniger pro Übung und jeder Satz 2 oder mehr Wiederholungen vor dem Versagen.",
  "fs.month.action": "Diese Woche sanft einsteigen",
  "fs.chip": { one: "Leichtere Woche · noch {count} Tag", other: "Leichtere Woche · noch {count} Tage" },
  "fs.sheet.title": "Deine leichtere Woche",
  "fs.sheet.break": {
    one: "Nach {count} Tag Pause bringt dich diese Woche sanft zurück: ein Satz weniger pro Übung (nie unter zwei), jeder Satz 2 oder mehr Wiederholungen vor dem Versagen, und keine Vollgas-Tage oder Challenges. Die Gewichte bauen sich über deine ersten drei Trainings wieder auf.",
    other:
      "Nach {count} Tagen Pause bringt dich diese Woche sanft zurück: ein Satz weniger pro Übung (nie unter zwei), jeder Satz 2 oder mehr Wiederholungen vor dem Versagen, und keine Vollgas-Tage oder Challenges. Die Gewichte bauen sich über deine ersten drei Trainings wieder auf.",
  },
  "fs.sheet.month":
    "Du hast für den neuen Monat eine leichtere erste Woche gewählt: ein Satz weniger pro Übung (nie unter zwei), jeder Satz 2 oder mehr Wiederholungen vor dem Versagen, und keine Vollgas-Tage oder Challenges.",
  "fs.sheet.left": {
    one: "Noch {count} Tag. Danach hat dein Plan wieder seine üblichen Sätze und Anstrengung.",
    other: "Noch {count} Tage. Danach hat dein Plan wieder seine üblichen Sätze und Anstrengung.",
  },
  "fs.sheet.off": "Normal trainieren",
};

export const it: Partial<Record<Key, Message>> = {
  "fs.why.sets": "una serie in meno e 2+ ripetizioni di riserva per una settimana più leggera",
  "fs.break.title": "Si riparte da zero",
  "fs.break.why": {
    one: "{count} giorno dal tuo ultimo allenamento. Niente da recuperare: questa settimana si riparte da capo.",
    other: "{count} giorni dal tuo ultimo allenamento. Niente da recuperare: questa settimana si riparte da capo.",
  },
  "fs.break.advice":
    "La prima settimana di ritorno è più leggera da sola: una serie in meno per esercizio, ogni serie a 2 o più ripetizioni dal cedimento e carichi che risalgono in tre allenamenti.",
  "fs.month.title": "Nuovo mese, pagina bianca",
  "fs.month.why": {
    one: "Il mese scorso: {done} allenamento su {count}. È alle spalle, e questo mese parte da zero.",
    other: "Il mese scorso: {done} allenamenti su {count}. È alle spalle, e questo mese parte da zero.",
  },
  "fs.month.advice":
    "Riparti con una prima settimana più leggera: una serie in meno per esercizio e ogni serie a 2 o più ripetizioni dal cedimento.",
  "fs.month.action": "Ripartire con calma",
  "fs.chip": { one: "Settimana leggera · manca {count} giorno", other: "Settimana leggera · mancano {count} giorni" },
  "fs.sheet.title": "La tua settimana più leggera",
  "fs.sheet.break": {
    one: "Dopo {count} giorno di stop, questa settimana ti riporta in pista con calma: una serie in meno per esercizio (mai sotto due), ogni serie a 2 o più ripetizioni dal cedimento, e niente giorni a tutta né sfide. I carichi risalgono nei tuoi primi tre allenamenti.",
    other:
      "Dopo {count} giorni di stop, questa settimana ti riporta in pista con calma: una serie in meno per esercizio (mai sotto due), ogni serie a 2 o più ripetizioni dal cedimento, e niente giorni a tutta né sfide. I carichi risalgono nei tuoi primi tre allenamenti.",
  },
  "fs.sheet.month":
    "Hai scelto una prima settimana più leggera per il nuovo mese: una serie in meno per esercizio (mai sotto due), ogni serie a 2 o più ripetizioni dal cedimento, e niente giorni a tutta né sfide.",
  "fs.sheet.left": {
    one: "Manca {count} giorno. Poi il piano torna alle sue serie e al suo sforzo di sempre.",
    other: "Mancano {count} giorni. Poi il piano torna alle sue serie e al suo sforzo di sempre.",
  },
  "fs.sheet.off": "Allenarsi come sempre",
};

export const ja: Partial<Record<Key, Message>> = {
  "fs.why.sets": "軽めの週なので1セット少なく、余力2回以上",
  "fs.break.title": "まっさらな再スタート",
  "fs.break.why": {
    other: "前回のトレーニングから{count}日。取り戻す必要はありません。今週はここから新しく始まります。",
  },
  "fs.break.advice":
    "復帰の最初の1週間は自動で軽めになります。各種目1セット少なく、どのセットも限界まで2回以上の余力を残し、重量は3回のトレーニングで元に戻ります。",
  "fs.month.title": "新しい月、まっさらなスタート",
  "fs.month.why": {
    other: "先月は{count}回中{done}回。それはもう過去のこと。今月はゼロから始まります。",
  },
  "fs.month.advice": "最初の1週間を軽めにして入りましょう。各種目1セット少なく、どのセットも限界まで2回以上の余力を残します。",
  "fs.month.action": "今週は軽めに始める",
  "fs.chip": { other: "軽めの週 · 残り{count}日" },
  "fs.sheet.title": "軽めの1週間",
  "fs.sheet.break": {
    other:
      "{count}日空いたので、今週はゆるやかに戻ります。各種目1セット少なく（2セット未満にはしません）、どのセットも限界まで2回以上の余力を残し、攻める日やチャレンジはありません。重量は最初の3回のトレーニングで元に戻ります。",
  },
  "fs.sheet.month":
    "新しい月の最初の1週間を軽めにしました。各種目1セット少なく（2セット未満にはしません）、どのセットも限界まで2回以上の余力を残し、攻める日やチャレンジはありません。",
  "fs.sheet.left": { other: "残り{count}日。その後はいつものセット数と強度に戻ります。" },
  "fs.sheet.off": "いつも通りトレーニング",
};

export const pt: Partial<Record<Key, Message>> = {
  "fs.why.sets": "uma série a menos e 2+ repetições na reserva por uma semana mais leve",
  "fs.break.title": "Página em branco",
  "fs.break.why": {
    one: "{count} dia desde o seu último treino. Nada para compensar: esta semana começa do zero.",
    other: "{count} dias desde o seu último treino. Nada para compensar: esta semana começa do zero.",
  },
  "fs.break.advice":
    "Sua primeira semana de volta já fica mais leve: uma série a menos por exercício, cada série a 2 ou mais repetições da falha e cargas que voltam a subir em três treinos.",
  "fs.month.title": "Mês novo, página em branco",
  "fs.month.why": {
    one: "Mês passado: {done} de {count} treino. Isso ficou para trás, e este mês começa do zero.",
    other: "Mês passado: {done} de {count} treinos. Isso ficou para trás, e este mês começa do zero.",
  },
  "fs.month.advice":
    "Comece com uma primeira semana mais leve: uma série a menos por exercício e cada série a 2 ou mais repetições da falha.",
  "fs.month.action": "Começar leve esta semana",
  "fs.chip": { one: "Semana leve · falta {count} dia", other: "Semana leve · faltam {count} dias" },
  "fs.sheet.title": "Sua semana mais leve",
  "fs.sheet.break": {
    one: "Depois de {count} dia parado, esta semana traz você de volta com calma: uma série a menos por exercício (nunca menos de duas), cada série a 2 ou mais repetições da falha e sem dias puxados nem desafios. As cargas voltam a subir nos seus três primeiros treinos.",
    other:
      "Depois de {count} dias parado, esta semana traz você de volta com calma: uma série a menos por exercício (nunca menos de duas), cada série a 2 ou mais repetições da falha e sem dias puxados nem desafios. As cargas voltam a subir nos seus três primeiros treinos.",
  },
  "fs.sheet.month":
    "Você escolheu uma primeira semana mais leve para o mês novo: uma série a menos por exercício (nunca menos de duas), cada série a 2 ou mais repetições da falha e sem dias puxados nem desafios.",
  "fs.sheet.left": {
    one: "Falta {count} dia. Depois o plano volta às séries e ao esforço de sempre.",
    other: "Faltam {count} dias. Depois o plano volta às séries e ao esforço de sempre.",
  },
  "fs.sheet.off": "Treinar como sempre",
};

export const ko: Partial<Record<Key, Message>> = {
  "fs.why.sets": "가벼운 주라서 1세트 적게, 여유 2회 이상",
  "fs.break.title": "깨끗한 새 출발",
  "fs.break.why": {
    other: "마지막 운동 후 {count}일이 지났어요. 만회할 건 없어요. 이번 주는 새로 시작해요.",
  },
  "fs.break.advice":
    "복귀 첫 주는 자동으로 가벼워져요. 운동마다 1세트 적게, 모든 세트를 한계 전 2회 이상 남기고, 무게는 세 번의 운동에 걸쳐 다시 올라가요.",
  "fs.month.title": "새로운 달, 깨끗한 시작",
  "fs.month.why": {
    other: "지난달: {count}회 중 {done}회. 이미 지난 일이에요. 이번 달은 0부터 시작해요.",
  },
  "fs.month.advice": "첫 주를 가볍게 시작해 보세요. 운동마다 1세트 적게, 모든 세트를 한계 전 2회 이상 남겨요.",
  "fs.month.action": "이번 주는 가볍게 시작",
  "fs.chip": { other: "가벼운 주 · {count}일 남음" },
  "fs.sheet.title": "가벼운 한 주",
  "fs.sheet.break": {
    other:
      "{count}일 쉬었으니 이번 주는 천천히 돌아와요. 운동마다 1세트 적게(2세트 미만으로는 줄이지 않아요), 모든 세트를 한계 전 2회 이상 남기고, 강하게 미는 날이나 챌린지는 없어요. 무게는 처음 세 번의 운동에 걸쳐 다시 올라가요.",
  },
  "fs.sheet.month":
    "새로운 달의 첫 주를 가볍게 하기로 했어요. 운동마다 1세트 적게(2세트 미만으로는 줄이지 않아요), 모든 세트를 한계 전 2회 이상 남기고, 강하게 미는 날이나 챌린지는 없어요.",
  "fs.sheet.left": { other: "{count}일 남았어요. 그다음엔 평소 세트 수와 강도로 돌아가요." },
  "fs.sheet.off": "평소대로 운동",
};

export const pl: Partial<Record<Key, Message>> = {
  "fs.why.sets": "seria mniej i 2+ powtórzenia zapasu na lżejszy tydzień",
  "fs.break.title": "Czysta karta",
  "fs.break.why": {
    one: "{count} dzień od ostatniego treningu. Nie ma czego nadrabiać: ten tydzień zaczyna się od nowa.",
    few: "{count} dni od ostatniego treningu. Nie ma czego nadrabiać: ten tydzień zaczyna się od nowa.",
    many: "{count} dni od ostatniego treningu. Nie ma czego nadrabiać: ten tydzień zaczyna się od nowa.",
    other: "{count} dnia od ostatniego treningu. Nie ma czego nadrabiać: ten tydzień zaczyna się od nowa.",
  },
  "fs.break.advice":
    "Pierwszy tydzień po powrocie jest lżejszy sam z siebie: seria mniej na ćwiczenie, każda seria 2 lub więcej powtórzeń przed upadkiem mięśniowym, a ciężary wracają przez trzy treningi.",
  "fs.month.title": "Nowy miesiąc, czysta karta",
  "fs.month.why": {
    one: "Zeszły miesiąc: {done} z {count} treningu. To już za Tobą, a ten miesiąc zaczyna się od zera.",
    few: "Zeszły miesiąc: {done} z {count} treningów. To już za Tobą, a ten miesiąc zaczyna się od zera.",
    many: "Zeszły miesiąc: {done} z {count} treningów. To już za Tobą, a ten miesiąc zaczyna się od zera.",
    other: "Zeszły miesiąc: {done} z {count} treningu. To już za Tobą, a ten miesiąc zaczyna się od zera.",
  },
  "fs.month.advice":
    "Wejdź łagodnie z lżejszym pierwszym tygodniem: seria mniej na ćwiczenie i każda seria 2 lub więcej powtórzeń przed upadkiem mięśniowym.",
  "fs.month.action": "Zacznij łagodnie w tym tygodniu",
  "fs.chip": {
    one: "Lżejszy tydzień · został {count} dzień",
    few: "Lżejszy tydzień · zostały {count} dni",
    many: "Lżejszy tydzień · zostało {count} dni",
    other: "Lżejszy tydzień · zostało {count} dnia",
  },
  "fs.sheet.title": "Twój lżejszy tydzień",
  "fs.sheet.break": {
    one: "Po {count} dniu przerwy ten tydzień łagodnie Cię wprowadza: seria mniej na ćwiczenie (nigdy poniżej dwóch), każda seria 2 lub więcej powtórzeń przed upadkiem mięśniowym, bez mocnych dni i wyzwań. Ciężary wracają przez pierwsze trzy treningi.",
    few: "Po {count} dniach przerwy ten tydzień łagodnie Cię wprowadza: seria mniej na ćwiczenie (nigdy poniżej dwóch), każda seria 2 lub więcej powtórzeń przed upadkiem mięśniowym, bez mocnych dni i wyzwań. Ciężary wracają przez pierwsze trzy treningi.",
    many: "Po {count} dniach przerwy ten tydzień łagodnie Cię wprowadza: seria mniej na ćwiczenie (nigdy poniżej dwóch), każda seria 2 lub więcej powtórzeń przed upadkiem mięśniowym, bez mocnych dni i wyzwań. Ciężary wracają przez pierwsze trzy treningi.",
    other:
      "Po {count} dnia przerwy ten tydzień łagodnie Cię wprowadza: seria mniej na ćwiczenie (nigdy poniżej dwóch), każda seria 2 lub więcej powtórzeń przed upadkiem mięśniowym, bez mocnych dni i wyzwań. Ciężary wracają przez pierwsze trzy treningi.",
  },
  "fs.sheet.month":
    "Wybrano lżejszy pierwszy tydzień nowego miesiąca: seria mniej na ćwiczenie (nigdy poniżej dwóch), każda seria 2 lub więcej powtórzeń przed upadkiem mięśniowym, bez mocnych dni i wyzwań.",
  "fs.sheet.left": {
    one: "Został {count} dzień. Potem plan wraca do zwykłych serii i wysiłku.",
    few: "Zostały {count} dni. Potem plan wraca do zwykłych serii i wysiłku.",
    many: "Zostało {count} dni. Potem plan wraca do zwykłych serii i wysiłku.",
    other: "Zostało {count} dnia. Potem plan wraca do zwykłych serii i wysiłku.",
  },
  "fs.sheet.off": "Trenuj jak zwykle",
};

export const tr: Partial<Record<Key, Message>> = {
  "fs.why.sets": "daha hafif bir hafta için bir set eksik ve 2+ tekrar yedekte",
  "fs.break.title": "Temiz sayfa",
  "fs.break.why": {
    one: "Son antrenmanından bu yana {count} gün geçti. Telafi edecek bir şey yok: bu hafta sıfırdan başlıyor.",
    other: "Son antrenmanından bu yana {count} gün geçti. Telafi edecek bir şey yok: bu hafta sıfırdan başlıyor.",
  },
  "fs.break.advice":
    "Dönüşteki ilk haftan kendiliğinden daha hafif: hareket başına bir set eksik, her set tükenmeye 2 veya daha fazla tekrar kala biter ve ağırlıklar üç antrenmanda geri gelir.",
  "fs.month.title": "Yeni ay, temiz sayfa",
  "fs.month.why": {
    one: "Geçen ay: {count} antrenmandan {done}. Bu geride kaldı ve bu ay sıfırdan başlıyor.",
    other: "Geçen ay: {count} antrenmandan {done}. Bu geride kaldı ve bu ay sıfırdan başlıyor.",
  },
  "fs.month.advice":
    "Daha hafif bir ilk haftayla gir: hareket başına bir set eksik ve her set tükenmeye 2 veya daha fazla tekrar kala biter.",
  "fs.month.action": "Bu hafta yavaş başla",
  "fs.chip": { one: "Hafif hafta · {count} gün kaldı", other: "Hafif hafta · {count} gün kaldı" },
  "fs.sheet.title": "Daha hafif haftan",
  "fs.sheet.break": {
    one: "{count} gün aradan sonra bu hafta seni yavaşça geri getirir: hareket başına bir set eksik (asla ikinin altında değil), her set tükenmeye 2 veya daha fazla tekrar kala biter, zorlama günü ve meydan okuma yok. Ağırlıklar ilk üç antrenmanında geri gelir.",
    other:
      "{count} gün aradan sonra bu hafta seni yavaşça geri getirir: hareket başına bir set eksik (asla ikinin altında değil), her set tükenmeye 2 veya daha fazla tekrar kala biter, zorlama günü ve meydan okuma yok. Ağırlıklar ilk üç antrenmanında geri gelir.",
  },
  "fs.sheet.month":
    "Yeni ay için daha hafif bir ilk hafta seçtin: hareket başına bir set eksik (asla ikinin altında değil), her set tükenmeye 2 veya daha fazla tekrar kala biter, zorlama günü ve meydan okuma yok.",
  "fs.sheet.left": {
    one: "{count} gün kaldı. Sonra planın her zamanki set sayısına ve eforuna döner.",
    other: "{count} gün kaldı. Sonra planın her zamanki set sayısına ve eforuna döner.",
  },
  "fs.sheet.off": "Her zamanki gibi antrenman",
};
