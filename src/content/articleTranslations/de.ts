// Article translations: de.
import type { LanguageArticles } from "./types";

const data: LanguageArticles = {
  words: {
    tip: "Tipp:",
    updated: "Aktualisiert am",
    minutes: "{n} Min. Lesezeit",
    free: "Kostenlos starten, kein Konto nötig.",
    questions: "Fragen",
    editorial: "Wie wir unsere Artikel schreiben und prüfen: [redaktionelle Standards](/editorial-standards/).",
    keepReading: "Weiterlesen",
    inEnglish: "auf Englisch",
    tryApp: "App ausprobieren",
    heroAlt: "{title}: die 3D-Figur von Liftsmith neben dem Titel",
    figureAlt: "{name}, gezeigt von der 3D-Figur von Liftsmith mitten in einer Wiederholung; hervorgehobene Muskeln: {muscles}",
    figureCaption: "{name}, aus der 3D-Demo in der App. Am stärksten beteiligt: {muscles}.",
    homeArticles: "Trainingsartikel und Anleitungen",
    topics: {
      workouts: "Trainings",
      programming: "Trainingsplanung",
      strength: "Kraft",
      beginners: "Anfänger",
      "home-workouts": "Training zu Hause",
      recovery: "Erholung",
      nutrition: "Ernährung",
      tracking: "Aufzeichnung und Fortschritt",
      coaching: "Coaching",
    },
    cta: {
      plan: {
        title: "Hol dir ein Training, das heute für dich geplant ist",
        body: "Liftsmith wählt deine Übungen, Sätze, Wiederholungen und Gewichte passend zu deiner Ausrüstung und Erholung aus und steigert sie in jeder Einheit.",
        button: "Heutiges Training holen",
      },
      time: {
        title: "Wähle deine Minuten und erhalte ein Training",
        body: "Stelle Liftsmith auf 20, 30 oder 45 Minuten ein, und die App erstellt ein passendes Training, einschließlich Aufwärmen und Pausen.",
        button: "Kurzes Training erstellen",
      },
      home: {
        title: "Ein Plan für dein Heimstudio",
        body: "Sag Liftsmith, was du besitzt, bis hin zu Hantelscheiben und Kurzhanteln, und jedes Training nutzt nur das.",
        button: "Mein Heimtraining planen",
      },
      bodyweight: {
        title: "Vollständige Trainings ohne Ausrüstung",
        body: "Wähle in Liftsmith das Studio für Eigengewicht und erhalte einen vollständigen Plan für jeden Muskel, mit schwierigeren Varianten, sobald du stärker wirst.",
        button: "Training mit Eigengewicht starten",
      },
      progress: {
        title: "Wisse genau, was du beim nächsten Mal heben solltest",
        body: "Liftsmith fügt eine Wiederholung oder einen Gewichtsschritt hinzu, wenn du es dir verdient hast, und nimmt etwas zurück, wenn du dein Ziel verfehlst, damit dich jede Einheit voranbringt.",
        button: "Jetzt Fortschritte machen",
      },
    },
    screens: {
      today: {
        alt: "Der Heute-Bildschirm von Liftsmith: das für heute geplante Training mit jeder Übung, ihren Sätzen und dem Grund für ihre Auswahl",
        caption: "Heute in Liftsmith: Das Training ist geplant, bevor du die App öffnest, mit einer Begründung neben jeder Übung.",
      },
      progress: {
        alt: "Der Fortschritt-Bildschirm von Liftsmith: was als Nächstes zu tun ist, steigende geschätzte Maximalwerte und die Sätze pro Muskel dieser Woche",
        caption: "Fortschritt: zuerst, was als Nächstes zu tun ist, dann deine geschätzten Maximalwerte und die Sätze dieser Woche.",
      },
      training: {
        alt: "Die Trainingseinstellungen von Liftsmith: Ziel, Tage pro Woche, Trainingsdauer, Optionen für adaptives Training und Supersätze",
        caption: "Einstellungen › Training: dein Ziel, deine Tage, deine Minuten und wie adaptive Trainings aufgebaut werden.",
      },
      plates: {
        alt: "Der Hantelscheiben-Rechner von Liftsmith: welche Scheiben für ein Zielgewicht auf jede Seite der Stange kommen",
        caption: "Tools › Hantelscheiben: was auf jede Seite der Stange kommt, mit den Scheiben, die dein Studio hat.",
      },
      gyms: {
        alt: "Studios und Ausrüstung in Liftsmith: die Geräte, Hantelscheiben und Stangen jedes Studios",
        caption: "Studios und Ausrüstung: Sag der App, was dein Studio hat, und jedes Training nutzt nur das.",
      },
      warmup: {
        alt: "Der Aufwärmrechner von Liftsmith: ansteigende Sätze bis zum ersten Arbeitsgewicht",
        caption:
          "Tools › Aufwärmen: ansteigende Sätze bis zu deinem ersten Arbeitsgewicht, mit Gewichten, die deine Hantelscheiben ermöglichen.",
      },
    },
  },
  articles: {
    "/blog/beginner-gym-workout-plan/": {
      source: "01f332cf",
      text: {
        title: "Deine ersten 8 Wochen im Fitnessstudio: ein Plan für Anfänger",
        seoTitle: "Trainingsplan für Anfänger: 3 Tage pro Woche, 8 Wochen lang",
        description:
          "Kostenloser Trainingsplan für Anfänger im Fitnessstudio: 8 Wochen lang dreimal pro Woche Ganzkörpertraining, mit Übungen, Sätzen, Wiederholungen und Gewichten.",
        tag: "Anfänger",
        "body.0.p":
          "Am Anfang machst du die schnellsten Fortschritte überhaupt. Du brauchst kein kompliziertes Programm. Du brauchst ein paar gute Übungen, drei Tage pro Woche und eine klare Methode, um das Gewicht zu steigern.",
        "body.1.h2": "Der Plan",
        "body.2.p":
          "Trainiere an drei nicht aufeinanderfolgenden Tagen (Montag, Mittwoch und Freitag passen gut). Wechsle zwischen zwei Trainingseinheiten ab:",
        "body.3.p":
          "**Training A:** [Goblet Squat](/exercises/goblet-squat/) 3×8 bis 12, [Kurzhantel-Bankdrücken](/exercises/db-bench-press/) 3×8 bis 12, [einarmiges Kurzhantelrudern](/exercises/db-row/) 3×8 bis 12, [Unterarmstütz](/exercises/plank/) 3×30 s.",
        "body.4.p":
          "**Training B:** [Rumänisches Kreuzheben](/exercises/db-rdl/) mit Kurzhanteln 3×8 bis 12, [Latziehen](/exercises/lat-pulldown/) 3×8 bis 12, [Kurzhantel-Schulterdrücken im Sitzen](/exercises/db-shoulder-press/) 3×8 bis 12, [Ausfallschritt rückwärts](/exercises/reverse-lunge/) 2×10 pro Bein.",
        "body.5.p": "Mach etwa 2 Minuten Pause zwischen den Sätzen. Jede Einheit dauert mit Aufwärmen 45 bis 60 Minuten.",
        "body.7.h2": "Deine Startgewichte wählen",
        "body.8.p":
          "Fang leichter an, als du denkst. Deine ersten zwei Wochen dienen zum Üben. Wähle ein Gewicht, mit dem du etwa 12 bis 14 Wiederholungen schaffen könntest, und mache 10. Wenn es sich leicht angefühlt hat, steigere beim nächsten Mal. Niemand verletzt sich, weil er zu leicht anfängt.",
        "body.9.h2": "Gewicht steigern",
        "body.10.p":
          "Nutze die [doppelte Progression](/guides/progressive-overload/): Wenn du in jedem Satz 12 Wiederholungen schaffst, nimm den kleinsten Gewichtsschritt dazu und gehe zurück auf 8. Die meisten Anfänger steigern monatelang bei jeder Übung alle ein bis zwei Wochen das Gewicht.",
        "body.11.h2": "Nach 8 Wochen",
        "body.12.p":
          "Sobald sich die Bewegungen natürlich anfühlen, gehe nach und nach zu Übungen mit der Langhantel über: [Kniebeuge mit Langhantel](/exercises/back-squat/), [Bankdrücken](/exercises/bench-press/) und [Kreuzheben](/exercises/deadlift/). Damit kannst du jahrelang in kleinen Schritten mehr Gewicht auflegen.",
        "body.13.tip":
          "Schreib alles auf. Anfänger machen so schnell Fortschritte, dass du zu leicht oder zu schwer trainierst, wenn du die Werte der letzten Woche nur errätst.",
        "body.14.h2": "Spar dir die Planung",
        "body.15.p":
          "Sag Liftsmith, dass du neu bist, welche Ausrüstung du hast und an wie vielen Tagen du trainieren kannst. Die App erstellt dann jedes Training für dich. Die Startgewichte werden anhand deines Körpergewichts und deiner Erfahrung geschätzt und für deine erste Einheit eher leicht gewählt. Zeigt die erste Einheit, dass es zu leicht war, zieht die nächste sofort nach.",
      },
    },
    "/blog/30-minute-strength-workout/": {
      source: "1095801c",
      text: {
        title: "30-Minuten-Trainings, die trotzdem Kraft aufbauen",
        seoTitle: "30-Minuten-Krafttraining: 3 kurze Einheiten im Studio",
        description:
          "Drei 30-minütige Krafttrainings für heute und Tipps für kurze Einheiten im Studio: Grundübungen, kombinierte Übungen, kurzes Aufwärmen und sinnvolle Pausen.",
        tag: "Kurze Trainings",
        "body.0.p":
          "Dreißig Minuten reichen für echte Fortschritte, wenn du sie für das Richtige nutzt. Das Geheimnis ist nicht, härter zu trainieren. Es geht darum, Unwichtiges wegzulassen.",
        "body.1.h2": "Fünf Regeln für kurze Einheiten",
        "body.2.ol.0":
          "**Wähle Grundübungen**, die mehrere Muskeln gleichzeitig trainieren: Kniebeugen, Drückübungen, Rudern und Hüftbeugen.",
        "body.2.ol.1":
          "**Kombiniere Übungen**, die sich nicht in die Quere kommen, und führe sie abwechselnd aus. Lies dazu [Supersätze erklärt](/blog/supersets-explained/).",
        "body.2.ol.2": "**Weniger Aufwärmsätze:** Steigere dich nur bei der ersten Übung gründlich.",
        "body.2.ol.3": "**Zwei bis drei harte Sätze** pro Übung. Die ersten Sätze bringen dir den größten Nutzen.",
        "body.2.ol.4":
          "**Trainiere häufiger:** Drei Einheiten à 30 Minuten sind besser als eine 90-minütige Einheit, für die du keine Zeit findest.",
        "body.4.h2": "Drei Beispiele für 30-Minuten-Trainings",
        "body.5.p":
          "**Ganzkörper A:** [Goblet Squat](/exercises/goblet-squat/) kombiniert mit [einarmigem Kurzhantelrudern](/exercises/db-row/), 3 Runden; danach [Kurzhantel-Bankdrücken](/exercises/db-bench-press/) kombiniert mit [rumänischem Kreuzheben mit Kurzhanteln](/exercises/db-rdl/), 3 Runden.",
        "body.6.p":
          "**Ganzkörper B (Langhantel):** [Kniebeuge mit Langhantel](/exercises/back-squat/) 3 Sätze, danach [Bankdrücken](/exercises/bench-press/) kombiniert mit [Langhantelrudern](/exercises/barbell-row/), 3 Runden.",
        "body.7.p":
          "**Ohne Ausrüstung:** [Split Squat](/exercises/split-squat/) mit [Liegestütz](/exercises/push-up/), danach [einbeiniges rumänisches Kreuzheben](/exercises/single-leg-rdl/) mit [Rudern mit Handtuch an der Tür](/exercises/towel-row/), jeweils 3 Runden, dazu ein [Unterarmstütz](/exercises/plank/).",
        "body.8.tip":
          "Plane, bevor du ankommst. Wer zwischen den Geräten umherwandert und überlegt, was als Nächstes kommt, verliert bei kurzen Einheiten die ganze Zeit.",
        "body.9.h2": "Lass die App das Training an deine Zeit anpassen",
        "body.10.p":
          "Stelle die Trainingsdauer in Liftsmith auf 30 Minuten, und die App erstellt einen passenden Plan, in dem Aufwärmsätze, Pausen und Aufbauzeit eingerechnet sind. Wenn du den Regler bewegst, fügt sie am Ende Übungen hinzu oder entfernt welche, statt alles neu zu mischen. Wird dir mitten im Training die Zeit knapp, kann Pro den Rest des Plans auf deine verbleibenden Minuten kürzen.",
      },
    },
    "/blog/home-gym-dumbbell-workout/": {
      source: "33107e46",
      text: {
        title: "Heimtraining nur mit Kurzhanteln, das echte Kraft aufbaut",
        seoTitle: "Kurzhanteltraining zu Hause: Ganzkörperplan für mehr Kraft",
        description:
          "So trainierst du jeden Muskel nur mit Kurzhanteln und einer Bank: die besten Übungen, ein Wochenplan und wie du mit wenigen Hanteln Fortschritte machst.",
        tag: "Heimstudio",
        "body.0.p":
          "Mit einem Paar verstellbarer Kurzhanteln und einer Bank kannst du einen beeindruckenden Körper aufbauen. Du kannst nicht ganz so schwer trainieren wie mit einer Langhantel, gewinnst aber Bewegungsfreiheit, Gleichgewicht und die Möglichkeit, jede Seite einzeln zu trainieren.",
        "body.1.h2": "Die Übungen",
        "body.3.h2": "Ein Plan für drei Tage",
        "body.4.p":
          "**Tag 1:** Kurzhantel-Bankdrücken, einarmiges Rudern, Goblet Squat, Seitheben, Curls. **Tag 2:** Bulgarische Kniebeuge, rumänisches Kreuzheben, Schrägbankdrücken, Reverse Flys für die hintere Schulter. **Tag 3:** Schulterdrücken im Sitzen, Rudern mit Brustauflage, gehende Ausfallschritte, Trizepsstrecken über Kopf, Hammercurls. Jeweils drei oder vier Sätze mit 8 bis 15 Wiederholungen.",
        "body.6.h2": "Fortschritte, wenn die Kurzhanteln nicht mehr schwerer werden",
        "body.7.p":
          "Schwere Beinübungen sind mit Kurzhanteln das Schwierigste. Wenn Goblet Squats leicht werden, trainiere jedes Bein einzeln: [Bulgarische Kniebeugen](/exercises/bulgarian-split-squat/) verdoppeln die Belastung pro Bein. Weitere Tricks:",
        "body.8.ul.0": "**Füge Wiederholungen hinzu**, bis etwa 20, und mache die Übung dann schwieriger statt schwerer.",
        "body.8.ul.1": "**Senke das Gewicht langsamer ab**, über drei oder vier Sekunden.",
        "body.8.ul.2": "**Halte inne** am schwierigsten Punkt, zum Beispiel unten in der Kniebeuge.",
        "body.8.ul.3":
          "**Trainiere eine Seite nach der anderen:** einarmiges Rudern, einbeiniges rumänisches Kreuzheben, einarmiges Drücken.",
        "body.9.tip":
          "Kaufe als Nächstes das Paar Kurzhanteln, das dir tatsächlich als Erstes fehlen wird. Für die meisten ist das ein schwereres Paar für Beine und Rudern.",
        "body.10.h2": "Plane genau mit dem, was du besitzt",
        "body.11.p":
          "Wähle in Liftsmith „Heimstudio“ und gib an, welche Kurzhanteln du hast. Jedes vorgeschlagene Gewicht kannst du dann tatsächlich verwenden. Der Bildschirm Studios schlägt außerdem vor, was du als Nächstes kaufen solltest: die Hantelscheiben oder Geräte, die dir die meisten neuen Übungen oder kleinere Gewichtsschritte ermöglichen, ohne Shop-Links oder gesponserte Empfehlungen.",
      },
    },
    "/blog/no-equipment-strength-workout/": {
      source: "252c97da",
      text: {
        title: "Krafttraining ohne Ausrüstung",
        seoTitle: "Krafttraining ohne Ausrüstung: Übungen und Wochenplan",
        description:
          "So baust du ohne Ausrüstung zu Hause, im Hotel oder im Park Kraft auf: die wichtigsten Übungen, wie du sie schwieriger machst, und ein einfacher Wochenplan.",
        tag: "Eigengewicht",
        "body.0.p":
          "Du kannst allein mit deinem Körper und dem Boden stark werden. Der Trick ist derselbe wie mit Gewichten: Mach das Training immer wieder schwieriger. Da du keine Hantelscheiben hinzufügen kannst, änderst du dafür die Übung.",
        "body.1.h2": "Die Übungen",
        "body.3.h2": "Mach es nach und nach schwieriger",
        "body.4.p": "Wenn du etwa 15 bis 20 saubere Wiederholungen schaffst, gehe eine Stufe höher:",
        "body.5.ul.0":
          "**Drücken:** [Wand-Liegestütz](/exercises/wall-push-up/) → [Liegestütz](/exercises/push-up/) → [Liegestütz mit erhöhten Füßen](/exercises/decline-push-up/) → [Liegestütz mit Vorlage](/exercises/pseudo-planche-push-up/).",
        "body.5.ul.1":
          "**Beine:** [Kniebeuge ohne Gewicht](/exercises/bodyweight-squat/) → [Split Squat](/exercises/split-squat/) → [Shrimp Squat](/exercises/shrimp-squat/) → [einbeinige Kniebeuge](/exercises/pistol-squat/).",
        "body.5.ul.2":
          "**Hüftbeuge:** [Glute Bridge](/exercises/glute-bridge/) → [einbeiniges rumänisches Kreuzheben](/exercises/single-leg-rdl/) → [Nordic Curl](/exercises/nordic-curl/).",
        "body.5.ul.3":
          "**Ziehen:** [Rudern mit Handtuch an der Tür](/exercises/towel-row/) und eine Klimmzugstange, wenn du eine anbringen kannst.",
        "body.7.h2": "Ein einfacher Plan",
        "body.8.p":
          "Dreimal pro Woche Ganzkörpertraining: eine Drückübung, eine Zugübung, eine Kniebeuge, eine Hüftbeuge und eine Rumpfübung, jeweils drei Sätze, bei denen du ein bis zwei Wiederholungen vor dem Muskelversagen aufhörst. Langsames Absenken (drei Sekunden nach unten) macht leichte Wiederholungen wirksamer.",
        "body.9.tip":
          "Ziehen ist die Schwachstelle des Trainings mit dem eigenen Körpergewicht. Wenn möglich, besorge dir eine Klimmzugstange oder Turnringe: Damit kannst du Klimmzüge im Ober- und Untergriff sowie Rudern machen.",
        "body.10.h2": "Ein vollständiger Plan mit deinem Körpergewicht",
        "body.11.p":
          "Das Studio „Eigengewicht“ in Liftsmith erstellt vollständige Trainingseinheiten für jeden großen Muskel, ganz ohne Ausrüstung. Das Programm Körpergewichts-Skills führt jede Bewegung über immer schwierigere Stufen nach oben, sobald du deine Wiederholungen schaffst.",
      },
    },
    "/guides/progressive-overload/": {
      source: "c0ef7aa8",
      text: {
        title: "Progressive Überlastung: wie du immer stärker wirst",
        description:
          "Progressive Überlastung erklärt: Wege zu mehr Fortschritt, doppelte Progression Schritt für Schritt, wie schnell du steigerst und was bei Stillstand hilft.",
        tag: "Fortschritt",
        "body.0.p":
          "Progressive Überlastung bedeutet, deinem Körper mit der Zeit etwas mehr abzuverlangen. Wenn du immer dasselbe Gewicht für dieselben Wiederholungen hebst, hat dein Körper keinen Grund, sich zu verändern. Füge hier eine Wiederholung und dort ein paar Kilo hinzu, und er passt sich weiter an. Das ist das Prinzip, das alle guten Programme gemeinsam haben.",
        "body.1.h2": "Wege zu mehr Fortschritt",
        "body.2.ul.0": "**Mehr Gewicht** bei gleichen Wiederholungen: der Klassiker und das deutlichste Zeichen, dass du stärker bist.",
        "body.2.ul.1": "**Mehr Wiederholungen** bei gleichem Gewicht: der einfachste Weg, wenn der nächste Gewichtsschritt zu groß ist.",
        "body.2.ul.2":
          "**Mehr Sätze** für einen Muskel über die Woche verteilt: mehr Gesamtumfang, bis zu dem Maß, von dem du dich erholen kannst.",
        "body.2.ul.3":
          "**Bessere Wiederholungen:** eine tiefere Kniebeuge, ein kontrolliertes Absenken, eine Pause. Schwieriger bei gleichem Gewicht.",
        "body.2.ul.4": "**Weniger Pause** bei gleicher Arbeit: ein kleinerer Hebel, vor allem für die Fitness nützlich.",
        "body.3.p": "Für die meisten sind Wiederholungen und Gewicht fast alles, worauf es ankommt.",
        "body.4.h2": "Doppelte Progression Schritt für Schritt",
        "body.5.p":
          "Die doppelte Progression ist der zuverlässigste Weg, das von Woche zu Woche umzusetzen. Wähle einen Wiederholungsbereich, zum Beispiel 6 bis 10:",
        "body.6.ol.0":
          "Beginne mit einem Gewicht, das du in jedem Satz 6-mal heben kannst, wobei noch ein bis zwei Wiederholungen übrig sind.",
        "body.6.ol.1": "Versuche in jeder Einheit, deinen Sätzen eine Wiederholung hinzuzufügen.",
        "body.6.ol.2":
          "Wenn du in jedem Satz 10 Wiederholungen schaffst, nimm den kleinstmöglichen Gewichtsschritt dazu und gehe zurück auf 6.",
        "body.6.ol.3": "Wenn dir zwei oder mehr Wiederholungen fehlen, gehe einen Schritt zurück und baue wieder auf.",
        "body.7.p": "Du weißt immer, was als Nächstes kommt, und das Gewicht steigt erst, wenn du es dir verdient hast.",
        "body.9.h2": "Wie schnell sollte das Gewicht steigen?",
        "body.10.ul.0":
          "**Anfänger** können in den ersten Monaten oft in jeder Einheit das Gewicht steigern, besonders bei Kniebeugen und Kreuzheben.",
        "body.10.ul.1": "**Fortgeschrittene** machen meist von Woche zu Woche oder über einen Trainingsblock hinweg Fortschritte.",
        "body.10.ul.2":
          "**Sehr erfahrene Trainierende** brauchen möglicherweise einen ganzen Block, um bei einer großen Übung ein paar Kilo draufzulegen.",
        "body.11.p":
          "Kleine Hantelscheiben helfen sehr. Von 60 auf 62,5 kg sind es 4 % mehr; von 60 auf 65 kg sind es 8 %, was sich nur schwer wiederholen lässt. Wenn die Schritte in deinem Studio groß sind, überbrücke die Lücke mit Wiederholungen. Der [Hantelscheiben-Rechner](/tools/plate-calculator/) zeigt, was du mit deinen Scheiben zusammenstellen kannst.",
        "body.12.h2": "Wenn der Fortschritt ausbleibt",
        "body.13.p":
          "Irgendwann stagniert jeder. Bevor du alles änderst, prüfe die Grundlagen: Schläfst du genug, isst du genug Protein, pausierst du lange genug zwischen den Sätzen und machst du genug Wochensätze für den Muskel? Probiere dann eine Änderung nach der anderen aus, zum Beispiel eine kurze Rückkehr zu einem leichteren Gewicht, einen anderen Wiederholungsbereich oder eine [Entlastungswoche](/guides/deload-week/). Mehr dazu unter [wie du ein Kraftplateau durchbrichst](/blog/how-to-break-a-strength-plateau/).",
        "body.14.tip":
          "Zeichne deine Sätze auf. Du kannst dem Wert der letzten Woche keine Wiederholung hinzufügen, wenn du nicht weißt, wie er war.",
        "body.15.h2": "Wie Liftsmith das umsetzt",
        "body.16.p":
          "Liftsmith führt die doppelte Progression für dich durch und berücksichtigt dabei die Anstrengungsziele deines Blocks. Jeder Satz ist mit dem nächsten Gewicht und den nächsten Wiederholungen vorausgefüllt, gerundet auf das, was deine Hantelscheiben ermöglichen. Schaffst du jeden Satz, kommt in der nächsten Einheit eine Wiederholung dazu; erreichst du das obere Ende des Bereichs, steigt das Gewicht um einen möglichen Schritt. Fehlen dir zwei oder mehr Wiederholungen, geht die App einen Schritt zurück. Tippe unter einem beliebigen Ziel auf „Warum?“, um die Begründung in einfachen Worten zu sehen.",
        "faq.0.q": "Was ist progressive Überlastung?",
        "faq.0.a":
          "Deinen Muskeln mit der Zeit schrittweise mehr abzuverlangen, meist durch mehr Wiederholungen oder mehr Gewicht, damit sie sich weiter anpassen.",
        "faq.1.q": "Wie viel Gewicht sollte ich pro Woche hinzufügen?",
        "faq.1.a":
          "Den kleinsten Schritt, den deine Hantelscheiben erlauben, und erst, wenn du in jedem Satz das obere Ende deines Wiederholungsbereichs erreicht hast.",
        "faq.2.q": "Was mache ich, wenn ich kein Gewicht hinzufügen kann?",
        "faq.2.a":
          "Füge zuerst Wiederholungen hinzu. Wenn auch die Wiederholungen stagnieren, prüfe Schlaf, Ernährung, Pausen und Wochensätze und probiere dann eine kurze Gewichtsreduktion oder eine Entlastung.",
      },
    },
  },
};

export default data;
