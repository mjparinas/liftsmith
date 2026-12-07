import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// Die sieben Tools aus Batch 3 auf Deutsch (du). Dieselben Teile wie extra/en.ts.

const rpePage: ToolPageText = {
  title: "RPE-Tabelle: Gewicht für jede Wiederholungszahl und RPE",
  description:
    "RPE- und RIR-Tabelle: Gib dein Ein-Wiederholungsmaximum ein und sieh das Gewicht für 1 bis 12 Wdh. bei RPE 6,5 bis 10 oder den Prozentsatz deines Max für jeden Fall.",
  name: "RPE-Tabelle",
  intro:
    "Wie schwer soll ein Satz mit 5 Wdh. bei RPE 8 sein? Gib dein Ein-Wiederholungsmaximum ein und lies das Gewicht in der Tabelle ab oder wechsle zu Prozenten.",
  sticky: "Das Gewicht jedes Satzes, berechnet",
  mid: {
    title: "Lass die Tabelle im Gym links liegen",
    body: "{app} setzt das Gewicht jedes Satzes nach deinem RIR-Ziel und passt es an, wie dein letzter Satz lief.",
    button: "Mein Training planen",
  },
  end: {
    title: "Trainiere nach Anstrengung, ohne Rechnen",
    body: "{app} plant deine Sätze nach Wiederholungen in Reserve, senkt das Ziel durch den Block und hebt das Gewicht, wenn du es dir verdient hast.",
  },
  faq: [
    [
      "Was bedeutet RPE beim Krafttraining?",
      "Rate of perceived exertion: wie hart ein Satz auf einer Skala von 1 bis 10 war. Beim Heben heißt RPE 10, du hättest keine Wiederholung mehr geschafft, RPE 9 eine war noch drin, RPE 8 zwei, und so weiter.",
    ],
    [
      "Was ist der Unterschied zwischen RPE und RIR?",
      "Beide messen dasselbe von anderen Seiten. RIR sind Wiederholungen in Reserve. RPE ist 10 minus RIR, also RPE 8 = 2 RIR. Vielen ist Zählen der übrigen Wdh. leichter als Anstrengung einschätzen.",
    ],
    [
      "Bei welchem RPE soll ich trainieren?",
      "Die meisten Arbeitssätze liegen zwischen RPE 7 und 9 (1 bis 3 Wdh. in Reserve). Hart genug für Kraft und Muskeln, mit genug Puffer für die nächste Einheit. RPE 10 nur für gelegentliche Tests.",
    ],
    [
      "Warum passt die Tabelle nicht zu meinen echten Sätzen?",
      "Die Tabelle kommt aus Ein-Wiederholungsmax-Formeln, die für die meisten Lifter und Übungen passen, aber nicht für alle. Bist du bei hohen Wdh. besser als die Tabelle vermutet, vertrau deinen Sätzen mehr als der Tabelle.",
    ],
  ],
  more: {
    heading: "So nutzt du eine RPE-Tabelle",
    paragraphs: [
      "Such die Zeile für deine Wiederholungszahl und die Spalte für dein Anstrengungsziel. In der Zelle steht das Gewicht. Ein Satz mit 5 Wdh. bei RPE 8 ist eigentlich ein 7-Wdh.-Anstrengung (5 gemacht, 2 in Reserve) – das Gewicht, mit dem du 7 Mal bis zum Versagen könntest.",
      "Die Zahlen kommen aus derselben Max-Schätzung wie unser Ein-Wiederholungsmax-Rechner: Mittel aus Brzycki, Epley und einer neueren gewichtsabhängigen Gleichung bis 10 Wdh. bis zum Versagen, darüber Mayhew, Wathan und die neue Gleichung. Halbe Schritte (RPE 8,5) heißen „vielleicht noch eine Wdh.“.",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "Wiederholungen in Reserve" },
    { href: "/de/tools/one-rep-max-calculator/", label: "der Ein-Wiederholungsmax-Rechner" },
    { href: "/blog/should-you-train-to-failure/", label: "solltest du bis zum Versagen trainieren?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Kraftstandards: Wie stark bin ich?",
  description:
    "Vergleiche Bankdrücken, Kniebeugen, Kreuzheben, Drücken oder Rudern mit trainierten Lifterinnen und Liftern deines Körpergewichts, Alters und Geschlechts – aus einem Satz, den du gemacht hast.",
  name: "Kraftstandards",
  intro:
    "Wie stark bin ich? Gib einen kürzlichen Satz einer Grundübung ein und sieh, wo du gegenüber trainierten Menschen wie dir stehst: gleiches Körpergewicht, angepasst für Alter und Geschlecht.",
  sticky: "Verfolge deinen Kraftscore",
  mid: {
    title: "Sieh deine Platzierung steigen",
    body: "{app} bewertet jede Übung, die du loggst, mit denselben Standards, damit du siehst, was voraus ist und was Nachholbedarf hat.",
    button: "Kostenlos mittracken",
  },
  end: {
    title: "Schließe Lücken in deiner Kraft",
    body: "{app} erkennt, welche Übungen zurückfallen, plant mehr Arbeit für diese Muskeln und setzt das richtige Gewicht in jedem Satz.",
  },
  faq: [
    [
      "Was ist ein gutes Bankdrücken für mein Gewicht?",
      "Ein trainierter Lifter nach ein bis zwei Jahren drückt als Mann oft etwas mehr als sein Körpergewicht für eine Wdh., als Frau etwa zwei Drittel. Wähle oben Bankdrücken für deine Zahlen.",
    ],
    [
      "Warum zählt das Körpergewicht?",
      "Schwerere Lifter können absolut mehr heben; Kniebeuge bei 60 kg mit 100 kg zu vergleichen ist unfair. Die Standards skalieren mit deinem Gewicht.",
    ],
    [
      "Warum Anpassung für Alter und Geschlecht?",
      "Kraft ist oft zwischen etwa 23 und 40 am höchsten und fällt danach langsam; Frauen heben typischerweise etwa drei Viertel dessen, was Männer gleichen Gewichts bei Beinübungen schaffen, und etwa zwei Drittel beim Oberkörper. Die Anpassung vergleicht dich mit Ähnlichen.",
    ],
    [
      "Ist das ein Ranking echter Lifter?",
      "Nein. Es ist eine Schätzung aus typischen Standards – ein Modell, wo trainierte Lifter liegen, keine Datenbank echter Sätze. Nutze es, um Vorsprünge und Rückstände zu sehen, nicht als exakten Rang.",
    ],
  ],
  more: {
    heading: "So funktionieren die Standards",
    paragraphs: [
      "Dein Satz wird zum geschätzten Ein-Wiederholungsmaximum, wie im Ein-Wiederholungsmax-Rechner. Das wird mit dem verglichen, was ein typischer Fortgeschrittener deines Gewichts auf derselben Übung hebt, angepasst für Alter (etwas unter 23, etwa 1,2 % pro Jahr nach 40, mehr nach 60) und Geschlecht. Trainierte streuen um diesen Standard; das Ergebnis ist der Anteil, den du wahrscheinlich übertreffst.",
      "Die Tabelle zeigt das Ein-Wiederholungsmaximum an jedem Schritt dieser Verteilung für dich. Das 50. Perzentil ist der typische Fortgeschrittene; das 90. ein starker Lifter nach mehreren Jahren regelmäßigem Training.",
    ],
  },
  reading: [
    { href: "/de/tools/one-rep-max-calculator/", label: "der Ein-Wiederholungsmax-Rechner" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "Startgewichte finden" },
    { href: "/blog/strength-training-over-40/", label: "Krafttraining ab 40" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Körperfett-Rechner: Maßband-Methode",
  description:
    "Schätze deinen Körperfettanteil aus Taille, Hals, Hüfte und Größe mit der US-Navy-Methode, in Zentimetern oder Zoll, mit den üblichen Kategorien.",
  name: "Körperfett-Rechner",
  intro: "Dein Körperfettanteil mit Maßband und Größe nach der US-Navy-Methode – ohne Waage, Caliper oder Scan.",
  sticky: "Körperfett mit deinen Lifts verfolgen",
  mid: {
    title: "Deine Maße als Trend",
    body: "Logge Taille und Hals in {app}; ein Tipp speichert das heutige Körperfett, damit Kalorien, FFMI und Coach-Notizen stimmen.",
    button: "Kostenlos starten",
  },
  end: {
    title: "Fett verlieren, Muskeln behalten",
    body: "{app} plant dein Training nach Erholung und Fortschritt, und der Coach merkt, wenn Taille oder Körperfett in die falsche Richtung gehen.",
  },
  faq: [
    [
      "Wie genau ist die Maßband-Methode?",
      "Bei den meisten liegt sie 3 bis 4 Prozentpunkte neben einem DEXA-Scan. Sehr muskulöse Lifter werden oft etwas zu hoch gelesen, weil dicker Hals und muskuläre Taille der Formel wie Fett vorkommen. Gleich gemessen jedes Mal ist sie gut für Veränderungen.",
    ],
    [
      "Wo messe ich?",
      "Taille am Bauchnabel, entspannt, nach dem Ausatmen. Hals knapp unter dem Adamsapfel, Band leicht nach vorne geneigt. Frauen messen zusätzlich die Hüfte am breitesten Punkt. Dreimal messen, den Mittelwert nehmen.",
    ],
    [
      "Was ist ein gesunder Körperfettanteil?",
      "Der American Council on Exercise nennt Durchschnitt etwa 18–24 % bei Männern und 25–31 % bei Frauen, „fit“ 14–17 % und 21–24 %, Athleten noch niedriger. Essentielles Fett liegt bei etwa 2–5 % (Männer) und 10–13 % (Frauen).",
    ],
    [
      "Wie oft soll ich messen?",
      "Alle ein bis zwei Wochen, zur gleichen Tageszeit und vor dem Essen. Tages-Schwankungen sind meist Wasser.",
    ],
  ],
  more: {
    heading: "Die Formel",
    paragraphs: [
      "Die Methode stammt von Hodgdon und Beckett für die US Navy (1984). Bei Männern: Körperfett = 495 ÷ (1,0324 − 0,19077 × log(Taille − Hals) + 0,15456 × log(Größe)) − 450, in Zentimetern. Bei Frauen: Taille + Hüfte − Hals, mit eigenen Konstanten. Zoll werden zuerst in Zentimeter umgerechnet.",
    ],
  },
  reading: [
    { href: "/de/tools/ffmi-calculator/", label: "der FFMI-Rechner" },
    { href: "/de/tools/tdee-calculator/", label: "der TDEE-Rechner" },
    { href: "/de/tools/macro-calculator/", label: "der Makro-Rechner" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "FFMI-Rechner: fettfreier Massenindex",
  description:
    "Berechne deinen fettfreien Massenindex aus Gewicht, Größe und Körperfett, auf 1,8 m normiert, mit Bändern für Männer und Frauen und wie viel Magermasse zum nächsten Band fehlt.",
  name: "FFMI-Rechner",
  intro:
    "Fettfreier Massenindex: wie viel Muskel du für deine Größe trägst – etwas, das der BMI nicht zeigt – und wie viel Magermasse zum nächsten Band fehlt.",
  sticky: "Sieh deine Magermasse wachsen",
  mid: {
    title: "Dein FFMI aus deinen Wiegungen",
    body: "{app} rechnet dein FFMI aus letzter Wiegung und Körperfett und sagt dir, wie viel Magermasse zum nächsten Band fehlt.",
    button: "Kostenlos starten",
  },
  end: {
    title: "Muskel aufbauen und halten",
    body: "{app} plant in Blöcken, erhöht Gewicht und Wdh., wenn du es verdient hast, und deloadet, bevor Ermüdung dich einbremst.",
  },
  faq: [
    [
      "Was ist ein gutes FFMI?",
      "Bei Männern etwa 18–20 Durchschnitt, 20–22 darüber, 22–23 exzellent, 23–25 überlegen. Bei Frauen liegen die Bänder etwa 4 Punkte niedriger. Das sind grobe Richtwerte unter Lifterinnen und Lifter.",
    ],
    [
      "Was ist die natürliche FFMI-Grenze?",
      "Eine Studie von Kouri et al. (1995): Dopingfreie Lifter überschritten selten ein normiertes FFMI von 25, viele mit Steroiden schon. Einzelne schaffen es natürlich – es ist ein Leitfaden, kein Test.",
    ],
    [
      "Was bedeutet normiertes FFMI?",
      "Größere Menschen tragen mehr Magermasse für ihre Größe; der normierte Wert addiert 6,1 × (1,8 − deine Größe in Metern). So sind unterschiedliche Größen vergleichbar.",
    ],
    [
      "Warum FFMI statt BMI?",
      "Der BMI unterscheidet Muskel und Fett nicht; muskulöse Lifter wirken oft übergewichtig. FFMI zählt nur Magermasse.",
    ],
  ],
  more: {
    heading: "So wird es berechnet",
    paragraphs: [
      "Magermasse = Gewicht × (1 − Körperfett ÷ 100). FFMI = Magermasse in kg geteilt durch Größe in m²; normiertes FFMI addiert 6,1 × (1,8 − Größe). Pfund und Zoll werden zuerst umgerechnet. Es ist nur so gut wie dein Körperfettwert – miss ihn jedes Mal gleich.",
    ],
  },
  reading: [
    { href: "/de/tools/body-fat-calculator/", label: "der Körperfett-Rechner" },
    { href: "/de/tools/macro-calculator/", label: "der Makro-Rechner" },
    { href: "/de/tools/strength-standards/", label: "Kraftstandards" },
  ],
};

const hrPage: ToolPageText = {
  title: "Herzfrequenzzonen-Rechner: deine fünf Zonen",
  description:
    "Berechne deine maximale Herzfrequenz nach Alter und deine fünf Trainingszonen als Anteil des Maximums oder der Herzfrequenzreserve mit Ruhepuls.",
  name: "Herzfrequenzzonen-Rechner",
  intro:
    "Deine maximale Herzfrequenz und fünf Trainingszonen – nach Alter oder mit eigenem Maximum, mit Herzfrequenzreserve, wenn du deinen Ruhepuls kennst.",
  sticky: "Herzfrequenz bei jedem Satz",
  mid: {
    title: "Live-Puls beim Heben",
    body: "{app} liest Brustgurt oder Uhr im Training, zeigt die HF bei jedem Satz und kann die Pause verkürzen, sobald du erholt bist.",
    button: "Kostenlos starten",
  },
  end: {
    title: "Pause so lang wie nötig, nicht länger",
    body: "{app} timet deine Pause, liest Erholung aus Puls und Schlaf und passt das Training des Tages an.",
  },
  faq: [
    [
      "Wie wird die maximale Herzfrequenz berechnet?",
      "Aus dem Alter mit Tanaka: 208 − 0,7 × Alter, für Erwachsene genauer als das alte 220 − Alter. Formeln können ±10 Schläge danebenliegen; warst du bei Anstrengung höher, nimm diese Zahl.",
    ],
    [
      "Was ist Herzfrequenzreserve?",
      "Der Abstand zwischen Ruhe- und Maximalpuls. Zonen aus der Reserve (Karvonen) folgen deiner Fitness: sinkt der Ruhepuls, verschieben sich die Zonen.",
    ],
    [
      "Wofür sind die fünf Zonen?",
      "Zone 1 Erholung und Aufwärmen, Zone 2 leichtes Cardio, bei dem du reden könntest, Zone 3 gleichmäßig härtere Arbeit, Zone 4 harte Intervalle, Zone 5 maximale Anstrengung für ein bis zwei Minuten.",
    ],
    [
      "Wie hilft die HF beim Krafttraining?",
      "Zwischen schweren Sätzen ist ein Rückgang Richtung Oberkante Zone 2 ein gutes Zeichen für den nächsten Satz. Es zeigt auch, wie hart ein Zirkel oder Finisher wirklich war.",
    ],
  ],
  more: {
    heading: "Die Zonen",
    paragraphs: [
      "Die Zonen laufen von 50–60, 60–70, 70–80, 80–90 und 90–100 % der maximalen Herzfrequenz. Mit Reserve ist jeder Prozentsatz vom Abstand Ruhe–Max, addiert zum Ruhepuls.",
    ],
  },
  reading: [
    { href: "/de/tools/interval-timer/", label: "der Intervall-Timer" },
    { href: "/de/tools/tdee-calculator/", label: "der TDEE-Rechner" },
    { href: "/blog/", label: "der Blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Intervall-Timer: EMOM, Tabata und eigene Runden",
  description:
    "Kostenloser Online-Intervall-Timer für EMOM, Tabata und eigene Arbeit-Pause-Runden, mit Count-in, Tönen vor jedem Wechsel, ohne Anmeldung.",
  name: "Intervall-Timer",
  intro:
    "EMOM, Tabata oder eigene Arbeit-Pause-Runden, mit fünf Sekunden Count-in und Ton vor jedem Wechsel. Läuft weiter auch im Hintergrund-Tab.",
  sticky: "Der Timer, der von selbst startet",
  mid: {
    title: "Eine Pausenuhr, die von selbst losgeht",
    body: "In {app} startet die Pause, sobald du einen Satz loggst, zählt auf Sperrbildschirm und Uhr, und der Intervall-Timer ist einen Tipp entfernt.",
    button: "Kostenlos starten",
  },
  end: {
    title: "Stark fertig machen",
    body: "{app} plant dein Heben und fügt Konditions-Finisher hinzu, wenn Zeit ist – jeder Satz und jede Runde wird geloggt.",
  },
  faq: [
    [
      "Was ist EMOM?",
      "Every minute on the minute: Zu Beginn jeder Minute machst du einen Satz und pausierst den Rest der Minute. Schnellere Sätze = mehr Pause. Zehn Runden sind zehn Minuten.",
    ],
    [
      "Was ist ein Tabata-Workout?",
      "Acht Runden mit 20 Sekunden harter Arbeit und 10 Sekunden Pause, insgesamt vier Minuten. Aus Izumi Tabatas Intervallstudie von 1996.",
    ],
    [
      "Läuft der Timer weiter, wenn ich den Tab wechsle?",
      "Ja. Er rechnet aus der Startzeit, wo du bist – Hintergrund-Tab oder ausgeschalteter Bildschirm verschieben nichts. Töne können je nach Browser warten, bis du zurück bist.",
    ],
    ["Kostet das etwas?", "Nein. Kostenlos, kein Konto, und nichts von dem, was du eingibst, wird gespeichert oder gesendet."],
  ],
  reading: [
    { href: "/de/tools/heart-rate-zone-calculator/", label: "der Herzfrequenzzonen-Rechner" },
    { href: "/de/tools/warm-up-calculator/", label: "der Aufwärm-Rechner" },
    { href: "/blog/", label: "der Blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Trainingsmax-Rechner: Vier-Wochen-Wellen",
  description:
    "Berechne dein Trainingsmaximum und jeden Hauptatz für Vier-Wochen-Wellen bei Kniebeuge, Bank, Kreuzheben und Drücken: Fünfer, Dreier, 5-3-1 und leichte Woche.",
  name: "Trainingsmax-Rechner",
  intro:
    "Dein Trainingsmaximum und jeder Hauptatz für Vier-Wochen-Wellen bei Kniebeuge, Bankdrücken, Kreuzheben und Überkopfdrücken, auf ladbare Scheiben gerundet.",
  sticky: "Wellen, die sich selbst bewegen",
  mid: {
    title: "Das ganze Programm, für dich geführt",
    body: "{app}s kostenloses Programm „Trainingsmax-Wellen“ rechnet diese Sätze jede Woche aus, loggt die Wdh. des letzten Satzes und hebt das Trainingsmax, wenn du es verdient hast.",
    button: "Kostenlos starten",
  },
  end: {
    title: "Langsam, stetig, stark",
    body: "{app} führt feste Programme wie dieses kostenlos aus, mit Scheibenzeichnung bei jedem Satz und einer Pause, die von selbst startet.",
  },
  faq: [
    [
      "Was ist ein Trainingsmaximum?",
      "Eine Zahl etwas unter deinem echten Ein-Wiederholungsmaximum, meist 90 %, von der alle Prozentsätze der Woche abgeleitet werden. Leichter als dein Bestwert starten lässt Monate Fortschritt.",
    ],
    [
      "Wie laufen die vier Wochen?",
      "Woche 1: drei Sätze à 5 bei 65, 75 und 85 % des Trainingsmax. Woche 2: Dreier bei 70, 80 und 90 %. Woche 3: 5, 3 und 1 bei 75, 85 und 95 %. Letzter Satz jeder Woche: so viele saubere Wdh. wie möglich. Woche 4: leicht, 40–60 %.",
    ],
    [
      "Wann hebe ich das Trainingsmax?",
      "Nach jeden vier Wochen: etwa 2,5 kg (5 lb) bei Bank und Drücken, 5 kg (10 lb) bei Kniebeuge und Kreuzheben. Fehlst du die Wdh. in den letzten Sätzen, setz es auf 90 % des alten Werts.",
    ],
    [
      "Woher kommt das?",
      "Die Wellen folgen einem beliebten Programm von Jim Wendler; der Name gehört dem Rechteinhaber. Dieser Rechner und unser Programm sind unsere eigene Umsetzung.",
    ],
  ],
  reading: [
    { href: "/de/tools/one-rep-max-calculator/", label: "der Ein-Wiederholungsmax-Rechner" },
    { href: "/de/tools/plate-calculator/", label: "der Scheiben-Rechner" },
    { href: "/de/tools/warm-up-calculator/", label: "der Aufwärm-Rechner" },
  ],
};

export const DE_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "Dein Ein-Wiederholungsmaximum ({unit})",
      maxAria: "Ein-Wiederholungsmaximum",
      show: "Anzeigen",
      pct: "% vom Max",
      captionWeight:
        "Gewicht in {unit}, auf {step} gerundet pro Satz (Zeilen: Wdh.; Spalten: RPE, mit Wiederholungen in Reserve darunter).",
      captionPct: "Anteil deines Ein-Wiederholungsmaximums pro Satz (Zeilen: Wdh.; Spalten: RPE, mit Wiederholungen in Reserve darunter).",
      reps: "Wdh.",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "Einheiten und Geschlecht",
      man: "Mann",
      woman: "Frau",
      lift: "Übung",
      lifts: {
        "back-squat": "Kniebeuge",
        "bench-press": "Bank",
        deadlift: "Kreuzheben",
        "overhead-press": "Drücken",
        "barbell-row": "Rudern",
      },
      bw: "Körpergewicht ({unit})",
      bwAria: "Körpergewicht",
      age: "Alter",
      ageAria: "Alter",
      weight: "Gehobenes Gewicht ({unit})",
      weightAria: "gehobenes Gewicht",
      reps: "Wdh. (bis Versagen)",
      repsAria: "Wiederholungen",
      e1rm: "Geschätztes Ein-Wiederholungsmaximum {weight}",
      noE1rm: "–",
      standing: "Stärker als etwa {n} % der trainierten Lifter wie du",
      enterSet: "Gib einen Satz ein, um deine Position zu sehen",
      tableCaption: "Geschätztes Ein-Wiederholungsmaximum je Perzentil für dein Körpergewicht, Alter und Geschlecht",
      typical: "50. (typischer Fortgeschrittener)",
      nth: "{n}.",
      note: "Schätzung aus typischen Standards, kein Ranking echter Menschen. Vergleicht unter gleichen Bedingungen: gleiches Körpergewicht, angepasst für Alter und Geschlecht.",
      nextGoal: "+{gap} auf deine Schätzung erreicht das {n}. Perzentil.",
      topBand: "Das liegt über dem 95. Perzentil, dem oberen Ende dieser Tabelle. Starke Leistung: Jetzt halte sie.",
      median: "Der mittlere Liftsmith-Lifter deines Geschlechts und Körpergewichts schätzt {weight} (aus {n} Liftern).",
      medianBehind: "Dir fehlen {gap}.",
      medianPast: "Du liegst {gap} darüber.",
      medianLevel: "Du bist gleichauf.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "Einheiten",
      cm: "Zentimeter",
      inches: "Zoll",
      sex: "Geschlecht",
      female: "Frau",
      male: "Mann",
      height: "Größe",
      waist: "Taille, am Bauchnabel",
      neck: "Hals, unter dem Adamsapfel",
      hips: "Hüfte, am breitesten Punkt",
      check: "Maße prüfen",
      women: "Frauen",
      men: "Männer",
      range: "{from}–{to} %",
      andUp: "{from} % und mehr",
      note: "Kategorien nach American Council on Exercise. Die Maßband-Methode liegt meist 3–4 Punkte neben DEXA; sehr muskulöse Lifter werden etwas hoch gelesen.",
      labels: {
        essential: "Essentielles Fett",
        athletic: "Athletisch",
        fit: "Fit",
        average: "Durchschnitt",
        high: "Hoch",
      },
    },
  },
  "ffmi-calculator": {
    page: ffmiPage,
    ui: {
      units: "Einheiten",
      metric: "Metrisch",
      imperial: "Imperial",
      sex: "Geschlecht",
      female: "Frau",
      male: "Mann",
      weightKg: "Gewicht (kg)",
      weightLb: "Gewicht (lb)",
      heightCm: "Größe (cm)",
      heightIn: "Größe (in)",
      fat: "Körperfett (%)",
      lean: "Magermasse {lean}.",
      before: "Vor Höhenanpassung: {n}.",
      next: "Etwa {lean} mehr Magermasse erreichen {band}.",
      women: "Frauen",
      men: "Männer",
      under: "unter {n}",
      range: "{from}–{to}",
      andUp: "{n} und mehr",
      labels: {
        below: "Unter Durchschnitt",
        average: "Durchschnitt",
        above: "Über Durchschnitt",
        excellent: "Exzellent",
        superior: "Überlegen",
        rare: "Selten ohne Doping",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "Alter",
      max: "Maximale Herzfrequenz (bpm)",
      estimated: "Geschätzt nach Alter: 208 − 0,7 × {age} = {max}.",
      own: "Deine eigene Zahl.",
      useEstimate: "Schätzung verwenden",
      method: "Methode",
      ofMax: "% vom Max",
      reserve: "Herzfrequenzreserve",
      resting: "Ruhepuls (bpm)",
      zone: "Zone {n} · {name}",
      underZone2: "Zwischen schweren Sätzen: starte den nächsten, wenn du wieder unter etwa {bpm} bpm bist, der Oberkante von Zone 2.",
      zones: [
        ["Erholung", "Aufwärmen, Abkühlen und Gehen zwischen Sätzen."],
        ["Ausdauer", "Leichtes Cardio, bei dem du reden könntest – Basis für Erholung zwischen Sätzen."],
        ["Tempo", "Gleichmäßiges Cardio, das sich anfühlt wie Arbeit."],
        ["Schwelle", "Harte Intervalle und Zirkel."],
        ["Maximum", "Maximale Anstrengung, höchstens ein bis zwei Minuten."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "Art",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "Eigene" },
      every: "Alle (Sekunden)",
      work: "Arbeit (Sekunden)",
      rest: "Pause (Sekunden)",
      rounds: "Runden",
      total: "Gesamt {time}, mit 5-Sekunden-Count-in.",
      phases: { ready: "Mach dich bereit", work: "Arbeit", rest: "Pause", done: "Fertig" },
      waiting: "Bereit, wenn du es bist",
      roundOf: "Runde {round} von {of}",
      workRound: "Arbeit, Runde {round} von {of}",
      start: "Start",
      pause: "Pause",
      resume: "Weiter",
      reset: "Zurücksetzen",
      again: "Nochmal starten",
      finished: "Runden: {rounds} · Arbeit: {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "Einheiten",
      tm: "Trainingsmaximum",
      pct90: "90 % vom Max",
      pct85: "85 % vom Max",
      hint: "Starte bei 90 %. Wenn der letzte Satz in Woche 3 den Single nicht mit Reserve schafft, nimm 85 %.",
      lifts: ["Kniebeuge", "Bankdrücken", "Kreuzheben", "Überkopfdrücken"],
      max: "{name}-Max ({unit})",
      tmLine: "Trainingsmaximum {weight} {unit}",
      weeks: ["Woche 1: Fünfer", "Woche 2: Dreier", "Woche 3: 5, 3, 1", "Woche 4: leichte Woche"],
      caption: "{name}: vier Wochen Hauptätze",
      bump: "„+“ heißt so viele saubere Wdh. wie möglich. Nach jeweils vier Wochen +2,5 kg (5 lb) auf Bank und Drücken-Trainingsmax und +5 kg (10 lb) auf Kniebeuge und Kreuzheben.",
    },
  },
};
