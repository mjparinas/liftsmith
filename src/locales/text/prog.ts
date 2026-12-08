import type { Message } from "@/lib/i18n";

// Text for keys starting "prog.", in every language. English is the source: add a key here first,
// then its Spanish and French. A missing translation falls back to English.

export const en = {
  "prog.title": "Programs",
  "prog.intro":
    "Your standing plan decides most days. Official Plans and the routine library are workout templates you can save and use any day without leaving this program.",
  "prog.standing": "Standing plan",
  "prog.adaptive": "Adaptive (recommended)",
  "prog.adaptiveBlurb": "Plans each workout from your gym, recovery and training block, sized to the time you have.",
  "prog.current": "Current",
  "prog.pro": "Pro",
  "prog.unlock": "Unlock with Pro",
  "prog.free": "Free",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.start": "Start this program",
  "prog.restart": "Restart from the beginning",
  "prog.needs": "This gym is missing {items}. Exercises it can't do are swapped for the closest match.",
  "prog.week": "A typical week, in hard sets per muscle",
  "prog.perWeek": { one: "{count} day a week", other: "{count} days a week" },
  "prog.aka": "also known as {name}",
  "prog.owners": "Names belong to their owners; this app isn't affiliated with them.",
  "prog.level.Beginner": "Beginner",
  "prog.level.Intermediate": "Intermediate",
  "prog.level.Any level": "Any level",
} as const;

type Key = keyof typeof en;

export const es: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.title": "Programas",
  "prog.intro":
    "Tu plan fijo decide la mayoría de los días. Los planes oficiales y la biblioteca son plantillas que puedes guardar y usar cualquier día sin dejar este programa.",
  "prog.standing": "Plan fijo",
  "prog.adaptive": "Adaptativo (recomendado)",
  "prog.adaptiveBlurb":
    "Planifica cada entrenamiento según tu gimnasio, tu recuperación y tu bloque de entrenamiento, ajustado al tiempo que tienes.",
  "prog.current": "Actual",
  "prog.pro": "Pro",
  "prog.unlock": "Desbloquear con Pro",
  "prog.free": "Gratis",
  "prog.builtIn": "Progresión integrada",
  "prog.builtInNote":
    "Este programa sube y baja los pesos con sus propias reglas. Una rutina guardada o un día de Planes oficiales es solo una plantilla: tu progresión habitual pone los pesos.",
  "prog.start": "Empezar este programa",
  "prog.restart": "Empezar de nuevo desde el principio",
  "prog.needs": "A este gimnasio le falta: {items}. Los ejercicios que no se pueden hacer se cambian por el más parecido.",
  "prog.week": "Una semana típica, en series duras por músculo",
  "prog.perWeek": { one: "{count} día a la semana", other: "{count} días a la semana" },
  "prog.aka": "también conocido como {name}",
  "prog.owners": "Los nombres pertenecen a sus dueños; esta app no está afiliada a ellos.",
  "prog.level.Beginner": "Principiante",
  "prog.level.Intermediate": "Intermedio",
  "prog.level.Any level": "Cualquier nivel",
};

export const fr: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.title": "Programmes",
  "prog.intro":
    "Votre plan de base décide la plupart des jours. Les plans officiels et la bibliothèque sont des modèles à enregistrer et utiliser n’importe quel jour sans quitter ce programme.",
  "prog.standing": "Plan de base",
  "prog.adaptive": "Adaptatif (recommandé)",
  "prog.adaptiveBlurb":
    "Planifie chaque séance selon votre salle, votre récupération et votre bloc d’entraînement, à la mesure du temps dont vous disposez.",
  "prog.current": "Actuel",
  "prog.pro": "Pro",
  "prog.unlock": "Débloquer avec Pro",
  "prog.free": "Gratuit",
  "prog.builtIn": "Progression intégrée",
  "prog.builtInNote":
    "Ce programme monte et baisse les charges selon ses propres règles. Une routine enregistrée ou un jour des Plans officiels n’est qu’un modèle — votre progression habituelle choisit les poids.",
  "prog.start": "Commencer ce programme",
  "prog.restart": "Recommencer depuis le début",
  "prog.needs": "Il manque à cette salle : {items}. Les exercices impossibles ici sont remplacés par le plus proche.",
  "prog.week": "Une semaine type, en séries difficiles par muscle",
  "prog.perWeek": { one: "{count} jour par semaine", other: "{count} jours par semaine" },
  "prog.aka": "aussi appelé {name}",
  "prog.owners": "Les noms appartiennent à leurs propriétaires ; cette app n’y est pas affiliée.",
  "prog.level.Beginner": "Débutant",
  "prog.level.Intermediate": "Intermédiaire",
  "prog.level.Any level": "Tous niveaux",
};

export const de: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.standing": "Standing plan",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.title": "Programme",
  "prog.intro": "Wähle, wie deine Trainings geplant werden. Du kannst jederzeit wechseln; dein Verlauf und deine Statistiken bleiben.",
  "prog.adaptive": "Adaptiv (empfohlen)",
  "prog.adaptiveBlurb":
    "Plant jedes Training nach deinem Studio, deiner Erholung und deinem Trainingsblock, passend zur Zeit, die du hast.",
  "prog.current": "Aktuell",
  "prog.pro": "Pro",
  "prog.unlock": "Mit Pro freischalten",
  "prog.free": "Kostenlos",
  "prog.start": "Dieses Programm starten",
  "prog.restart": "Von vorn beginnen",
  "prog.needs": "Diesem Studio fehlt {items}. Übungen, die hier nicht gehen, werden durch die nächste Entsprechung ersetzt.",
  "prog.week": "Eine typische Woche, in harten Sätzen pro Muskel",
  "prog.perWeek": { one: "{count} Tag pro Woche", other: "{count} Tage pro Woche" },
  "prog.aka": "auch bekannt als {name}",
  "prog.owners": "Die Namen gehören ihren Inhabern; diese App ist nicht mit ihnen verbunden.",
  "prog.level.Beginner": "Anfänger",
  "prog.level.Intermediate": "Mittelstufe",
  "prog.level.Any level": "Jedes Niveau",
};

export const it: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.standing": "Standing plan",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.title": "Programmi",
  "prog.intro": "Scegli come vengono pianificati i tuoi allenamenti. Puoi cambiare quando vuoi; storico e statistiche restano.",
  "prog.adaptive": "Adattivo (consigliato)",
  "prog.adaptiveBlurb": "Pianifica ogni allenamento in base a palestra, recupero e blocco di allenamento, sul tempo che hai.",
  "prog.current": "Attuale",
  "prog.pro": "Pro",
  "prog.unlock": "Sblocca con Pro",
  "prog.free": "Gratis",
  "prog.start": "Inizia questo programma",
  "prog.restart": "Ricomincia dall’inizio",
  "prog.needs": "In questa palestra manca {items}. Gli esercizi che non si possono fare vengono sostituiti dal più simile.",
  "prog.week": "Una settimana tipo, in serie impegnative per muscolo",
  "prog.perWeek": { one: "{count} giorno a settimana", other: "{count} giorni a settimana" },
  "prog.aka": "noto anche come {name}",
  "prog.owners": "I nomi appartengono ai rispettivi proprietari; questa app non è affiliata a loro.",
  "prog.level.Beginner": "Principiante",
  "prog.level.Intermediate": "Intermedio",
  "prog.level.Any level": "Ogni livello",
};

export const ja: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.standing": "Standing plan",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.title": "プログラム",
  "prog.intro": "ワークアウトの組み方を選びます。いつでも切り替えられ、履歴と統計はそのまま残ります。",
  "prog.adaptive": "アダプティブ（おすすめ）",
  "prog.adaptiveBlurb": "ジム、回復、トレーニングブロックをもとに、使える時間に合わせて毎回のワークアウトを組みます。",
  "prog.current": "使用中",
  "prog.pro": "Pro",
  "prog.unlock": "Pro で解除",
  "prog.free": "無料",
  "prog.start": "このプログラムを開始",
  "prog.restart": "最初からやり直す",
  "prog.needs": "このジムには{items}がありません。できない種目は最も近い種目に置き換えます。",
  "prog.week": "典型的な1週間（筋肉ごとのハードセット数）",
  "prog.perWeek": { other: "週{count}日" },
  "prog.aka": "別名 {name}",
  "prog.owners": "名称は各所有者に帰属します。このアプリは所有者と提携していません。",
  "prog.level.Beginner": "初心者",
  "prog.level.Intermediate": "中級者",
  "prog.level.Any level": "すべてのレベル",
};

export const pt: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.standing": "Standing plan",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.title": "Programas",
  "prog.intro": "Escolha como seus treinos são planejados. Você pode trocar quando quiser; seu histórico e estatísticas ficam.",
  "prog.adaptive": "Adaptativo (recomendado)",
  "prog.adaptiveBlurb": "Planeja cada treino a partir da sua academia, recuperação e bloco de treino, no tamanho do tempo que você tem.",
  "prog.current": "Atual",
  "prog.pro": "Pro",
  "prog.unlock": "Liberar com o Pro",
  "prog.free": "Grátis",
  "prog.start": "Começar este programa",
  "prog.restart": "Recomeçar do início",
  "prog.needs": "Falta nesta academia: {items}. Os exercícios que ela não permite são trocados pelo mais parecido.",
  "prog.week": "Uma semana típica, em séries pesadas por músculo",
  "prog.perWeek": {
    one: "{count} dia por semana",
    other: "{count} dias por semana",
  },
  "prog.aka": "também conhecido como {name}",
  "prog.owners": "Os nomes pertencem aos seus donos; este app não é afiliado a eles.",
  "prog.level.Beginner": "Iniciante",
  "prog.level.Intermediate": "Intermediário",
  "prog.level.Any level": "Qualquer nível",
};

export const ko: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.standing": "Standing plan",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.title": "프로그램",
  "prog.intro": "운동을 어떻게 계획할지 고르세요. 언제든 바꿀 수 있고 기록과 통계는 그대로 남아요.",
  "prog.adaptive": "적응형(추천)",
  "prog.adaptiveBlurb": "헬스장, 회복 상태, 트레이닝 블록에 맞춰 매 운동을 계획하고, 가진 시간에 맞춰 분량을 조절해요.",
  "prog.current": "현재",
  "prog.pro": "Pro",
  "prog.unlock": "Pro로 열기",
  "prog.free": "무료",
  "prog.start": "이 프로그램 시작",
  "prog.restart": "처음부터 다시 시작",
  "prog.needs": "이 헬스장에는 {items}이(가) 없어요. 할 수 없는 운동 동작은 가장 비슷한 동작으로 교체돼요.",
  "prog.week": "일반적인 한 주, 근육별 고강도 세트 수",
  "prog.perWeek": {
    other: "주 {count}일",
  },
  "prog.aka": "{name}(으)로도 알려져 있어요",
  "prog.owners": "이름은 각 소유자의 것이며, 이 앱은 그들과 관련이 없어요.",
  "prog.level.Beginner": "초급",
  "prog.level.Intermediate": "중급",
  "prog.level.Any level": "모든 수준",
};

export const tr: Partial<Record<Key, Message>> = {
  "prog.standing": "Standing plan",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.title": "Programlar",
  "prog.intro": "Antrenmanlarının nasıl planlanacağını seç. İstediğin zaman değiştirebilirsin; geçmişin ve istatistiklerin kalır.",
  "prog.adaptive": "Uyarlanabilir (önerilen)",
  "prog.adaptiveBlurb": "Her antrenmanı salonuna, toparlanmana ve antrenman bloğuna göre, ayırdığın süreye uygun şekilde planlar.",
  "prog.current": "Mevcut",
  "prog.pro": "Pro",
  "prog.unlock": "Pro ile aç",
  "prog.free": "Ücretsiz",
  "prog.start": "Bu programa başla",
  "prog.restart": "Baştan başla",
  "prog.needs": "Bu salonda {items} eksik. Yapılamayan egzersizler en yakın karşılıklarıyla değiştirilir.",
  "prog.week": "Kas başına zorlu setlerle tipik bir hafta",
  "prog.perWeek": {
    one: "Haftada {count} gün",
    other: "Haftada {count} gün",
  },
  "prog.aka": "{name} olarak da bilinir",
  "prog.owners": "İsimler sahiplerine aittir; bu uygulamanın onlarla bir bağlantısı yoktur.",
  "prog.level.Beginner": "Başlangıç",
  "prog.level.Intermediate": "Orta seviye",
  "prog.level.Any level": "Her seviye",
};

export const pl: Partial<Record<Key, Message>> = {
  "prog.templatesNote":
    "Need a one-off day (arms, hotel, machines) without leaving this plan? Browse Official Plans or the routine library, save a day, and use it from Today.",
  "prog.standing": "Standing plan",
  "prog.builtIn": "Built-in progression",
  "prog.builtInNote":
    "This program raises and lowers weights from its own rules (hit, miss, waves or tiers). A saved routine or Official Plan day is only a template — your usual progression fills the weights.",
  "prog.title": "Programy",
  "prog.intro": "Wybierz, jak planowane są twoje treningi. Możesz zmienić w dowolnej chwili; historia i statystyki zostają.",
  "prog.adaptive": "Adaptacyjny (polecany)",
  "prog.adaptiveBlurb": "Planuje każdy trening na podstawie siłowni, regeneracji i bloku treningowego, dopasowany do czasu, jaki masz.",
  "prog.current": "Obecny",
  "prog.pro": "Pro",
  "prog.unlock": "Odblokuj z Pro",
  "prog.free": "Darmowy",
  "prog.start": "Zacznij ten program",
  "prog.restart": "Zacznij od początku",
  "prog.needs": "Tej siłowni brakuje: {items}. Ćwiczenia, których nie da się tu zrobić, są zamieniane na najbliższe odpowiedniki.",
  "prog.week": "Typowy tydzień, w ciężkich seriach na mięsień",
  "prog.perWeek": {
    one: "{count} dzień w tygodniu",
    few: "{count} dni w tygodniu",
    many: "{count} dni w tygodniu",
    other: "{count} dnia w tygodniu",
  },
  "prog.aka": "znany też jako {name}",
  "prog.owners": "Nazwy należą do ich właścicieli; ta aplikacja nie jest z nimi powiązana.",
  "prog.level.Beginner": "Początkujący",
  "prog.level.Intermediate": "Średniozaawansowany",
  "prog.level.Any level": "Każdy poziom",
};
