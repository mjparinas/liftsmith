import type { FeaturesText } from "./types";

// The features page in German (du). English is src/content/features.ts plus en.ts; keep the same ids and {placeholders}.
// Fixed terms as in the app: Satz eintragen, Bereitschaft, Deload, Erholungskarte, Pause, Studio.

export const de: FeaturesText = {
  chrome: {
    title: "{name}: alle Funktionen und womit es funktioniert",
    description:
      "Alle Funktionen von {name}, welche kostenlos sind, die neuesten und eine Tabelle der Uhren, Gesundheits-Apps, Waagen und Dienste, mit denen es auf Android, iPhone und im Web funktioniert.",
    crumb: "Funktionen",
    h1: "Alle Funktionen von {name}",
    intro:
      "Alle {count} Funktionen, welche kostenlos sind, was womit funktioniert und was neu ist. Das meiste ist kostenlos; was Pro dazu bringt, steht bei den {pricing}.",
    pricing: "Preisen",
    onThisPage: "Auf dieser Seite",
    newestNav: "Neu",
    worksWithNav: "Funktioniert mit",
    newestH: "Die neuesten Funktionen",
    newestIntro: "Vor Kurzem dazugekommen, nach Bereich. Jede Änderung, auch Fehlerbehebungen, steht unter {whatsNew}.",
    whatsNew: "Neuigkeiten",
    midTitle: "Probier es selbst",
    midBody: "Kostenlos, ohne Konto. Dein erstes Training ist in unter einer Minute geplant.",
    midButton: "Kostenlos starten",
    worksH: "Womit {name} funktioniert",
    worksIntro:
      "Apps, Uhren und Geräte, und wo jedes funktioniert. „Über Health“ heißt, die Daten kommen über Health Connect auf Android oder Apple Health auf dem iPhone zu {name}. „Chrome“ heißt die Web-App in Chrome, das Web Bluetooth kann.",
    tableLabel: "Kompatibilitätstabelle",
    cols: { connection: "Verbindung", does: "Was es macht", android: "Android", iphone: "iPhone", web: "Web", plan: "Tarif" },
    footnote:
      "„Bald verfügbar“ heißt, es ist fertig und wartet auf seinen Store-Eintrag. „In Prüfung“ heißt, wir arbeiten daran, können es aber noch nicht versprechen, weil es von der Zustimmung des anderen Unternehmens abhängt. Fitnessdienste verbindest du über ein kostenloses {name}-Konto. Labs sind Experimente in Pro, die du unter Einstellungen › Labs einschaltest. Produktnamen sind Marken ihrer Inhaber.",
    endTitle: "Kostenlos starten, ohne Konto",
    endBody: "Dein erstes Training ist in unter einer Minute geplant. Keine Werbung, niemals.",
    filterAll: "Alle",
    searchPlaceholder: "Funktionen filtern…",
    searchLabel: "Funktionen filtern",
    clearFilter: "Filter zurücksetzen",
    showingCount: "{shown} von {total}",
    noMatches: "Keine Funktion passt zu diesem Filter.",
    suggestIt: "In der Community vorschlagen",
    jumpTable: "Womit es arbeitet",
    screenAlt: "Ansicht {title} in {name}",
    heroShotAlt: "Training, Heute und 3D-Erholungskarte in {name}",
  },
  tiers: { free: "Kostenlos", pro: "Pro", both: "Kostenlos + Pro", lab: "Labs (Pro)" },
  where: { all: "Android, iPhone und Web", phones: "Android- und iPhone-App" },
  support: { yes: "Ja", no: "Nein", soon: "Bald verfügbar", investigating: "In Prüfung", chrome: "Chrome", health: "Über Health" },
  groups: {
    plan: {
      title: "Ein Plan, der sich anpasst",
      intro: "Das heutige Training entsteht aus deinem Studio, deiner Erholung und deinem Trainingsblock, und jede Zahl sagt, warum.",
    },
    workout: { title: "Das Training", intro: "Ein Tippen trägt einen Satz wie geplant ein. Alles andere wartet, bis du Pause machst." },
    progress: {
      title: "Fortschritt und Coaching",
      intro: "Zuerst, was du als Nächstes tun solltest. Zahlen erscheinen, wenn du etwas mit ihnen anfangen kannst.",
    },
    body: {
      title: "Körper und Gesundheit",
      intro: "Gewicht, Körperfett und Gesundheitswerte kommen von selbst, wo es geht, und werden zu Ratschlägen.",
    },
    programs: {
      title: "Programme, Routinen und Übungen",
      intro: "Folge einem klassischen Programm, baue eigene Routinen oder lass die App planen. Alles aus einer Bibliothek.",
    },
    gyms: { title: "Studios und Geräte", intro: "Jeder Plan beginnt mit den Geräten, die du wirklich hast." },
    friends: { title: "Freunde und Teilen", intro: "Trainiere mit Menschen, nicht für ein Publikum. Freunde ist kostenlos." },
    coaches: { title: "Für Coaches", intro: "Kunde von jemandem zu sein ist für alle kostenlos." },
    fun: { title: "Belohnungen", intro: "Ein bisschen Spaß, der nie einem Satz im Weg steht." },
    phone: { title: "Auf dem Handy und am Handgelenk", intro: "Liftsmith nutzt, was jedes Handy am besten kann." },
    data: { title: "Deine Daten", intro: "Funktioniert offline, ohne Konto, und deine Daten bleiben deine." },
    access: {
      title: "Aussehen, Bedienung und Sprachen",
      intro: "Angenehm für alle, einhändig im Studio oder auf einem großen Bildschirm zu Hause.",
    },
    labs: {
      title: "Labs",
      intro: "Experimente, die du mit Pro unter Einstellungen › Labs einschalten kannst. Sie können sich ändern oder wegfallen.",
    },
  },
  features: {
    "today-swap-exclude": {
      name: "Übungen vor dem Start tauschen und ausschließen",
      body: "Tippe vor dem Start auf eine geplante Übung unter Heute, um die 3D-Anleitung zu prüfen, sie direkt zu tauschen oder eine Übung auszuschließen, damit der adaptive Plan und Tauschvorschläge sie nie wieder anbieten. Neue Varianten schätzen ihr Startgewicht außerdem aus verwandten Übungen, die du bereits eingetragen hast.",
    },
    "gym-widgets": {
      name: "Widgets für die Website deines Studios",
      body: "Offizielle Studios zeigen ihren Kursplan, ihre Geräte oder ein „Finde uns auf Liftsmith“-Abzeichen mit einer Zeile Code auf ihrer eigenen Website. Sie bleiben von selbst aktuell, in der gewählten Sprache und Optik, und verlinken auf die Seite des Studios.",
      note: "Keine Skripte, Cookies oder Tracking auf der Website des Studios.",
    },
    "gym-insights": {
      name: "Einblicke für Gym-Betreiber",
      body: "Betreiber und Team offizieller Gyms sehen, wie viele Sportler dort in den letzten vier Wochen trainiert haben, die vollen und ruhigen Stunden, die genutzten Geräte und offene Problemmeldungen, mit einem nächsten Schritt.",
      note: "Nur Summen und Anteile, von Sportlern, die ihre Besuche mitzählen lassen, und erst ab fünf Sportlern.",
    },
    adaptive: {
      name: "Tägliche adaptive Trainings",
      body: "Wählt Übungen, die dein Studio hergibt und für die deine Muskeln bereit sind, und legt jedes Gewicht und jede Wiederholung anhand deiner letzten Trainings fest.",
      proPart: "Ohne Pro bekommst du ein adaptives Training pro Woche neben deinem kostenlosen Programm; Pro plant jeden Tag.",
    },
    "mid-workout-adjust": {
      name: "Sätze, die sich mitten im Training anpassen",
      body: "Spätere Sätze derselben Übung — und die nächste — passen sich daran an, wie diese Einheit läuft: eine Stufe leichter nach einem klaren Verfehlen oder hartem Effort, eine Wdh. oder mehr Gewicht wenn noch Luft war, immer mit kurzem Warum unter dem Ziel. Kein Extra-Tipp während eines Satzes.",
    },
    "auto-supersets": {
      name: "Automatische Supersätze",
      body: "Schalte Supersätze ein und der adaptive Plan verbindet Übungen ohne gemeinsame Muskeln, etwa Drücken und Rudern, mit kürzerer Pause nach jeder Runde, damit mehr in deine Zeit passt. Schwere Kniebeugen und Kreuzheben bleiben einzeln, und Aufwärmsätze kannst du auch ausschalten.",
    },
    "pick-weights": {
      name: "Lernt die Übungen, die du magst",
      body: "Beliebte Übungen werden am häufigsten gewählt. Markiere eine mit einem Stern und sie kommt viel öfter; tausche eine aus und sie kommt ein paar Monate lang seltener.",
    },
    splits: {
      name: "Adaptive Splits",
      body: "Push, Pull, Beine oder Ober- und Unterkörper, trotzdem jeden Tag an deine Erholung angepasst.",
    },
    readiness: {
      name: "Die heutige Ansage",
      body: "Gas geben, wie geplant oder locker, nach Erholung, verpassten Wiederholungen und wie schwer sich deine letzten Sätze angefühlt haben. Du kannst sie immer ändern.",
    },
    "health-readiness": {
      name: "Schlaf und HRV bewegen die Ansage",
      body: "Schlaf, Herzfrequenzvariabilität, Ruhepuls und Atemfrequenz aus der Gesundheits-App deines Handys schieben die heutige Ansage nach oben oder unten.",
    },
    blocks: {
      name: "Trainingsblöcke und Deloads",
      body: "Vierwöchige Blöcke mit einem Ziel für Wiederholungen in Reserve, die in eine leichtere Woche münden, damit du weiter Fortschritte machst, ohne auszubrennen.",
    },
    why: {
      name: "Jede Empfehlung sagt, warum",
      body: "Jede Übung, Satzzahl, Wiederholungsvorgabe und jedes Gewicht hat einen kurzen Grund, auf dem Bildschirm, nie hinter einem Tippen versteckt.",
    },
    "short-on-time": {
      name: "Wenig Zeit",
      body: "Sag dem Training, dass du weniger Zeit hast, und es kürzt, was am wenigsten zählt.",
      proPart: "Um eine Bank oder ein Rack herumzuplanen, die gerade jemand anderes nutzt, ist Pro.",
    },
    injury: {
      name: "Verletzungsmodus",
      body: "Sag, was wehtut, und es lässt weg, was es verschlimmern würde, warnt dich vor riskanten Übungen und verfolgt einen Schmerzwert von 0 bis 10 über die Zeit.",
    },
    "rehab-done": {
      name: "Reha von deiner Physiotherapie, erledigt",
      body: "Ein Programm deiner Physiotherapie wartet auf Heute und ist mit einem Tipp gespeichert, samt der Verletzung, für die es gedacht ist. Es folgt den gewünschten Malen pro Woche, erscheint an Ruhetagen und fragt nur für diese Verletzung nach Schmerzen.",
      note: "Reha-Erinnerungen und die Mitteilung zu einem neuen Programm gibt es auf Android und iPhone.",
    },
    "rehab-self": {
      name: "Sanfte Reha ohne Physiotherapie",
      body: "Du hast eine Verletzung eingetragen und keine Physiotherapie? Verletzungen und ein Hinweis des Coaches bieten eine kurze Routine mit dem eigenen Körpergewicht für zu Hause. Es ist ein Anfang, keine Behandlung.",
    },
    "rehab-end": {
      name: "Wenn die Physiotherapie ein Programm zurücknimmt",
      body: "Nimmt deine Physiotherapie ein Programm zurück, fragt Heute, ob du es beendest oder allein weiterführst. Beenden entfernt die Routine und ihre Erinnerungen.",
    },
    cycle: {
      name: "Bereitschaft nach Zyklus",
      body: "Wenn du möchtest, trägst du deinen Zyklus ein, und die heutige Ansage berücksichtigt ihn.",
    },
    pregnancy: {
      name: "Modus für Schwangerschaft und Rückbildung",
      body: "Sag, dass du schwanger bist oder dein Baby da ist, und jedes Training passt zur Woche: leichtere Lasten, keine Sätze bis zum Limit, später in der Schwangerschaft nichts in Rückenlage und ein schrittweiser Wiedereinstieg über etwa 16 Wochen nach der Geburt.",
    },
    "goal-planner": {
      name: "Zielplaner",
      body: "Wähle eine Übung und ein Ziel, und es berechnet ein realistisches Datum und den Weg dorthin.",
    },
    logger: {
      name: "Sätze mit einem Tippen eintragen",
      body: "Der nächste Satz ist immer schon ausgefüllt. Tasten, die beim Halten wiederholen, ändern Gewicht und Wiederholungen; Tippen ist nur der Notfall.",
    },
    "rest-timer": {
      name: "Pausentimer auf dem Sperrbildschirm",
      body: "Startet nach jedem Satz von selbst und zählt auf dem Sperrbildschirm herunter, mit dem nächsten Satz, den Scheiben, dem Puls und Tasten für Satz eintragen und +30 s, die auch bei geschlossener App funktionieren. Beenden hinterlässt eine kurze Karte Training fertig mit Zeit, Sätzen und Volumen. Eine sanfte Vibration 10 Sekunden vor dem Ende gibt dir Zeit, dich bereit zu machen, auf dem Handy und der Uhr.",
      note: "Android: eine dauerhafte Benachrichtigung, ein Live Update unter Android 16 (Fortschritt in einem Segment je Übung) und Samsungs Now Bar. iPhone: eine Live Activity auf dem Sperrbildschirm und in der Dynamic Island, mit Satz eintragen vor Ort unter iOS 17+. Web: eine Benachrichtigung, solange die Seite offen ist.",
    },
    plates: {
      name: "Scheibenrechner",
      body: "Zeigt, welche Scheiben auf jede Seite kommen, berechnet für die Scheiben deines Studios, jede Größe in ihrer eigenen Farbe.",
    },
    bumperPlates: {
      name: "Bumper Plates",
      body: "Sag der App, dass dein Studio Bumper Plates hat, und die Scheiben auf der Stange, in der Scheibengrafik und an der 3D-Figur sind alle gleich groß in olympischen Farben, schwerere dicker.",
    },
    warmups: {
      name: "Aufwärmsätze",
      body: "Steigernde Sätze für jede schwere Übung, damit du bereit bei deinem Arbeitsgewicht ankommst.",
    },
    demos: {
      name: "3D-Übungsdemos",
      body: "Jede Übung hat eine 3D-Figur, die die Bewegung mit dem passenden Gerät zeigt, mit Schritten zum Aufbau und Hinweisen.",
    },
    "form-mistakes": {
      name: "Häufige Fehler und wie du sie behebst",
      body: "Jede Übung und jede Dehnung zeigt neben der 3D-Figur ihre zwei oder drei häufigsten Technikfehler, jeweils mit Lösung und warum es wichtig ist, und der Pausentimer zeigt dir einen für den nächsten Satz. Funktioniert offline.",
    },
    "set-types": { name: "Dropsätze und Rest-Pause", body: "Füge zwischen den Sätzen einen Dropsatz oder einen Rest-Pause-Satz hinzu." },
    "timed-sets": {
      name: "Satztimer für Halten, Tragen und Cardio",
      body: "Übungen auf Zeit wie Planks, Tragen, Hängen und Cardio bekommen einen Satztimer, auch auf dem Sperrbildschirm und den Uhren.",
    },
    "each-side": {
      name: "Pro Seite und pro Hand",
      body: "Einseitige Übungen sagen das, und Kurzhantelgewichte werden pro Hand angezeigt.",
    },
    swaps: {
      name: "Übungen tauschen",
      body: "Tausche jede Übung gegen eine, die dieselben Muskeln mit den Geräten deines Studios trainiert.",
    },
    "heart-rate": {
      name: "Live-Puls",
      body: "Verbinde einen Bluetooth-Brustgurt oder deine Uhr und sieh deinen Puls bei jedem Satz und jeder Pause.",
      note: "Web: nur Chrome.",
    },
    breathing: {
      name: "Box-Atmung",
      body: "Eine Atemführung unter Werkzeuge, mit Box-Atmung, Voreinstellungen oder deinem eigenen Muster.",
    },

    "voice-coach": {
      name: "Sprachcoach",
      body: "Spricht während des Trainings, etwa wenn die Pause vorbei ist, damit du nicht aufs Handy schauen musst.",
      note: "Android sagt das Pausenende auch bei gesperrtem Bildschirm an; iPhone und Web, solange die App offen ist.",
    },
    "voice-amy": {
      name: "Amy-Stimme",
      body: "Eine klare englische Stimme in der App für den Sprachcoach. Wähle Amy oder die Telefon-Sprachausgabe unter Einstellungen › Training; Amy fällt auf die Telefonstimme zurück, wenn sie nicht lädt.",
    },
    stretching: {
      name: "Dehnen",
      body: "61 Dehnübungen mit 3D-Demos: ein optionales Aufwärmen vorher, ein Cool-down danach oder eine Dehnroutine an jedem Tag. Ein paar Sekunden, um vor jeder Dehnung und jeder Seite in Position zu kommen, und der Bildschirm bleibt an.",
    },
    "workout-parts": {
      name: "Training in Teilen",
      body: "Ein Training kann Aufwärmen, Krafttraining und Cool-down nacheinander ablaufen lassen, mit Überspringen dazwischen. Sperrbildschirm und Uhr zeigen, in welchem Teil du bist, der Verlauf zeigt jeden Teil, und Dehntage ab 10 Minuten halten deine Serie. Routinen können ihr eigenes Aufwärmen und Cool-down enthalten, auch in geteilten Links und von deinem Coach. Die Coach-Hinweise lesen jeden Teil: Schmerzen nach der Reha, die nachlassen oder zunehmen, und ein Puls, der im Cool-down hoch bleibt. Die Reha von deiner Physiotherapie kann an den fälligen Tagen neben dem Krafttraining im selben Training laufen, und Cardio kann danach folgen, Gerät und Minuten mit einem Tippen gewählt.",
    },
    "workout-length": {
      name: "Die Trainingsdauer umfasst alle Teile",
      body: "Der Dauer-Regler auf Heute legt das ganze Training fest. Aufwärmen, Cardio, Reha oder Cool-down nehmen ihre Minuten vom Krafttraining, und ein schmaler Balken unter dem Regler zeigt, wohin die Zeit geht. Krafttraining behält mindestens 15 Minuten: Zuerst wird das Cardio kürzer, mit einer Zeile, die sagt, warum. An einem Tag mit Cardio und Dehnen schaltest du das Krafttraining aus, und Cardio bekommt seine Zeit.",
    },
    notes: {
      name: "Coach-Notizen",
      body: "Weist auf wachsende Ermüdung, eine stagnierende Übung, einen Muskel mit zu wenigen Sätzen, ein gefährdetes Wochenziel oder steigendes Körperfett hin, jeweils mit einer Sache, die du tun kannst, oft mit einem Tippen.",
    },
    plateau: {
      name: "Plateau-Detektiv",
      body: "Wenn eine Übung stagniert, nennt er die wahrscheinliche Ursache und eine dreiwöchige Lösung mit einem Tippen und sagt dir danach, ob sie gewirkt hat.",
    },
    "recovery-map": {
      name: "Erholungskarte",
      body: "Deine Muskeln leuchten auf einer 3D-Figur je nachdem, wie erholt sie sind. Tippe auf einen, um zu sehen, was das für heute bedeutet.",
    },
    "advanced-stats": {
      name: "Erweiterte Statistiken",
      body: "Wöchentliche Sätze pro Muskel gegenüber dem Ziel, Verläufe des Einwiederholungsmaximums und in welche Richtung jede Übung geht.",
    },
    bests: {
      name: "Bestleistungen und Verlauf",
      body: "Jeder Bestwert, geschätztes Maximum, Forge Score und vergangenes Training, ohne Limit beim Verlauf.",
    },
    "forge-score": {
      name: "Forge Score",
      body: "Eine relative Kraftzahl aus deinen geschätzten Maxima (50 ist typisch für deine Größe). Kniebeuge, Bankdrücken, Kreuzheben und Schulterdrücken nutzen den mittleren Liftsmith-Lifter in deiner Geschlechts- und Gewichtsgruppe, sobald genug Leute drin sind. Eine Nachziehen-Zeile nennt die schwächste Übung, und du kannst die Zahl teilen.",
    },

    "calendar-history": {
      name: "Trainingskalender",
      body: "Ein Monatskalender vergangener Trainings unter Fortschritt, jeder Tag mit Namen.",
    },
    "edit-history": {
      name: "Vergangene Trainings bearbeiten und wiederholen",
      body: "Korrigiere einen Satz, füge eine Notiz hinzu, benenne ein Training oder mach es noch einmal, und jede Übung hat ihre eigene Seite mit ihrem Verlauf. Lösche eines mit Rückgängig, und alle Werte werden neu berechnet.",
    },
    "exercise-stats": {
      name: "Werte für jede Übung",
      body: "Tippe in der Bibliothek auf eine Übung und sieh deine Sätze, das insgesamt bewegte Gewicht, dein geschätztes Maximum und deinen Vergleich mit Trainierten deines Gewichts, Alters und Geschlechts nach veröffentlichten Kraftstandards.",
      proPart:
        "Die erweiterten Statistiken von Pro bringen die Diagramme, von einer Woche bis zur gesamten Zeit: Tippe auf eine Einheit für ihren Wert, neue Bestleistungen sind markiert.",
    },
    "log-past": {
      name: "Vergangenes Training eintragen",
      body: "Handy vergessen? Trag das Training hinterher ein, und es zählt wie jedes andere.",
    },
    recap: { name: "Monatsrückblick", body: "Ein kurzer Blick zurück auf deinen Monat, bereit zum Teilen." },
    forged: {
      name: "Forged year story",
      body: "From 26 December through mid-January, your year in lifting unfolds page by page: workouts, volume, personal bests and how you trained. Share story cards or a link. Pick a New Year challenge (4, 8 or 12 workouts by 31 January) and earn the badge when you finish.",
    },
    anniversary: {
      name: "Dein Trainingsjahrestag",
      body: "Jedes Jahr am Tag deines ersten Trainings stellt Heute Tag eins neben heute: Trainings, Sätze, bewegtes Gewicht und die Übung, die am meisten gewachsen ist, mit einer Karte zum Teilen. Sie bleibt eine Woche.",
    },
    milestones: {
      name: "Meilensteine bekommen ihren Moment",
      body: "Dein erstes Training, Training 10, 25, 50 und weiter, eine Scheibe mehr pro Seite, dein eigenes Körpergewicht auf der Stange und ein abgeschlossener Deload, Block oder ein Programm: Jeder wird sofort und am Ende des Trainings benannt, mit dem, was als Nächstes kommt. Der schlanke Modus behält die Karten und nimmt nur die Bewegung heraus.",
    },
    body: {
      name: "Gewicht, Körperfett und Fotos",
      body: "Trage Gewicht und Körperfett ein oder lass sie über die Gesundheits-App deines Handys von deiner Waage kommen, und behalte Fortschrittsfotos auf deinem Handy.",
    },
    "photo-compare": {
      name: "Fortschrittsfotos, die zueinander passen",
      body: "Die Kamera zeigt dein letztes Foto als blassen Umriss zum Ausrichten, mit Selbstauslöser zum Zurücktreten. Vergleiche zwei beliebige Tage per Schieberegler oder nebeneinander, jeweils mit deinem Gewicht an dem Tag. Fotos bleiben auf deinem Handy; eine Sicherungsdatei bringt sie auf ein neues.",
    },
    measurements: {
      name: "Körpermaße",
      body: "Neun Stellen in Zentimetern oder Zoll. Ein wachsender oder schrumpfender Bauchumfang wird zur Coach-Notiz, wenn es keinen Körperfettwert gibt.",
    },
    "body-figure": {
      name: "Eine 3D-Figur in deiner Form",
      body: "Schalte sie ein, und die Figuren unter Gesundheit, in der Erholungskarte und in den Übungsvorführungen übernehmen deinen Körperbau aus Größe, Gewicht, Körperfett und Umfängen.",
    },
    "health-twin": {
      name: "Gesundheitszwilling und Fitnessalter",
      body: "Schlaf, HRV, Ruhepuls, Schritte, Atemfrequenz und VO₂max an einem Ort, mit deinem Trend und einem Fitnessalter aus deiner VO₂max.",
      note: "Gesundheitswerte kommen von Health Connect auf Android und Apple Health auf dem iPhone. Die Web-App zeigt Gewicht, Körperfett, BMI und Kalorien.",
    },
    "fitness-tests": {
      name: "Fitnesstests",
      body: "Toter Hang, Einbeinstand und 30-Sekunden-Aufstehtest vom Stuhl, jeweils mit Timer, einem typischen Bereich und dem, was hilft.",
    },
    food: {
      name: "Coach-Notizen aus deiner Ernährungs-App",
      body: "Kalorien, Eiweiß, Kohlenhydrate und Fett aus einer Ernährungs-App kommen über die Gesundheits-App deines Handys zu Liftsmith und werden zu Notizen wie „drei Tage in Folge zu wenig Eiweiß“, gemessen an einem einzigen Satz Ziele für dein Ziel. Auch nur Eiweiß zu erfassen zählt. Die App selbst erfasst keine Ernährung.",
    },
    "measured-maintenance": {
      name: "Erhaltungsbedarf, gemessen an dem, was du isst",
      body: "Zwei Wochen Ernährung und Wiegungen messen deinen echten täglichen Kalorienbedarf, mit dem dann Makros, TDEE und deine Ernährungsnotizen rechnen. Eine Karte „Ernährung“ unter Körper zeigt deine Woche im Vergleich zu deinen Zielen.",
      note: "Unter 18 gibt es nur Tipps zum Eiweiß: kein Ziel zum Fettverlust und keine Kalorien-Notizen.",
    },
    "your-stats": {
      name: "Deine Angaben",
      body: "Ein Ort für Geschlecht, Alter und Größe, den jedes Tool liest, auf dem iPhone aus Apple Health übernommen.",
    },
    "fixed-programs": {
      name: "Klassische Programme",
      body: "Klassisches 5×5, Einsteiger-3×5, 5×5 plus Arme, steigerndes 5×5, gestufte Progression, Trainingsmaximum-Wellen, Körpergewichts-Skills und Ganzkörper mit Kurzhanteln. Das kostenlose Programm passt zu deinem Studio.",
    },
    routines: {
      name: "Eigene Routinen",
      body: "Baue Routinen aus dem Übungskatalog, so viele du willst, und teile sie als Link.",
    },
    "workout-generator": {
      name: "Kostenloser Trainingsplan-Generator auf der Website",
      body: "Wähle deine Geräte, deine Minuten und was du trainieren willst, und dieselbe Engine schreibt ein Workout mit Sätzen, Wiederholungen, Pausen und dem Grund für jede Übung. Jedes Workout hat einen eigenen Link zum Teilen, und In der App starten öffnet es als Routine.",
      note: "In der App starten öffnet die Android-App; auf dem iPhone und am Computer öffnet es die Web-App.",
    },
    "earn-week-back": {
      name: "Hol dir die Woche zurück",
      body: "Wochenziel verpasst? Deine Serie muss nicht neu starten: Ein Training mehr als dein Ziel in der Woche danach holt die verpasste Woche zurück. Die gerettete Woche hält die Serie, zählt aber nie dazu, das geht einmal alle vier Wochen, und Heute sagt genau, wie viele Trainings es braucht, solange noch Zeit ist.",
    },
    "fresh-start": {
      name: "Neustart nach einer Pause",
      body: "Zurück nach 10 Tagen oder mehr? Die Coach-Notizen zeigen einen Neustart, und deine erste Woche zurück ist von selbst leichter: ein Satz weniger pro Übung, jeder Satz 2 oder mehr Wiederholungen vor dem Versagen, und Gewichte, die sich über drei Trainings wieder aufbauen. Nach einem Monat unter deinem Wochenziel bietet der 1. dieselbe leichtere Woche mit einem Tippen.",
    },
    "usual-time": {
      name: "Erinnerungen zu deiner üblichen Zeit",
      body: "Erinnerungen kommen 30 Minuten vor deiner üblichen Startzeit, gelernt aus deinen echten Trainings der letzten acht Wochen, für jeden Wochentag einzeln. Eine geplante oder festgelegte Zeit hat Vorrang, und ein Schalter unter Einstellungen › Erinnerungen geht zurück zur gewählten Zeit.",
    },
    "just-one-lift": {
      name: "Nur 1 Übung und smarte Gewohnheits-Impulse",
      body: "An Tagen mit wenig Energie startest du mit 1 Hauptübung (~10 Min.) und entfaltest den Rest mit einem Tipp, sobald du warm bist. Lege deinen nächsten Termin am Ende fest und erhalte Hinweise auf nahe Meisterschaftssterne und Top-Erholungsfenster. Steht deine Woche oder Serie auf der Kippe, hat schon die Erinnerung eine Taste Nur 1 Übung.",
    },
    "plan-my-week": {
      name: "Plane deine Woche",
      body: "Wähle in wenigen Tippern die Trainingstage dieser Woche, eine Uhrzeit für jeden und das Studio. An diesen Tagen kommt deine Erinnerung zur gewählten Zeit und wiederholt deinen eigenen Plan, und Heute zeigt die Woche mit dem, was erledigt ist.",
      note: "Push-Erinnerungen auf Android und iPhone; im Web wiederholt die Montags-E-Mail den Plan.",
    },
    "routine-library": {
      name: "Routinen-Bibliothek",
      body: "Durchsuche Routinen, die andere veröffentlicht haben, nach Ziel, Stichwort und dem, was dein Studio hat, speichere eine mit einem Tippen und bewerte sie mit Sternen. Offizielle Eintages-Vorlagen erscheinen unter Von Liftsmith. Veröffentliche deine eigene aus ihrem Editor, mit oder ohne deinen Namen, und sie bekommt eine eigene Seite auf der Website. Nur Übungen und Sätze gehen raus, nie deine Gewichte oder Notizen.",
      note: "Zum Veröffentlichen brauchst du ein Konto und musst 18 sein. Stöbern kann jeder.",
    },
    "official-plans": {
      name: "Offizielle Pläne",
      body: "Etwa zweihundert Liftsmith-Workouts und Mehrwochenprogramme, jedes mit kurzer Beschreibung und Tags — auch gerätespezifische Tage wie Trap Bar, leise Wohnung und kurze Sessions. Filtere nach Gesäß, Brust, Armen und mehr, markiere Favoriten (sie bleiben oben) und speichere einen Tag. Sortiert nach Erfahrung, Ziel und Vorlieben — Speicherzahlen helfen Beliebt und Für dich. Etwa dreißig gratis Starter; der Rest ist Pro. Sobald ein Plan ein paar Speicherungen hat, kann die Zahl auf der Karte und der öffentlichen Seite stehen.",
      proPart: "Pro schaltet den ganzen Katalog jenseits der Gratis-Starter frei.",
      note: "Klassische Festprogramme mit eigener Progression bleiben unter Klassische Programme kostenlos.",
    },
    "thirty-day": {
      name: "30-Tage-Challenges",
      body: "Zwölf 30-Tage-Challenges, von Kniebeugen, Liegestützen und Plank bis zu Klimmzügen und Burpees, jede in drei Stufen: eine Übung am Tag, jeden Tag ein bisschen mehr, mit einem Ruhetag an jedem vierten Tag. Heute zeigt die Zahl des Tages mit einem Tipp auf Geschafft, und ein verpasster Tag wartet auf dich. Jede Challenge hat eine Seite auf der Website mit einem Kalender zum Ausdrucken.",
    },
    "printable-plans": {
      name: "Trainingspläne zum Ausdrucken",
      body: "Drucke jedes Programm und jede Routine auf einer Seite: jedes Training mit Sätzen, Wiederholungen und Pausen, Kästchen für vier Einheiten zum Eintragen von Hand und ein QR-Code, der es in der App öffnet. Jede Programmseite auf der Website hat ein kostenloses PDF in zehn Sprachen, und Routine drucken in der App fügt die Gewichte hinzu, die sie fürs nächste Mal plant.",
      note: "Auf dem Handy kann das Druckfenster es auch als PDF speichern.",
    },
    library: {
      name: "1.000 Übungen",
      body: "Kraft, Körpergewicht, Maschinen, Bänder, Kettlebells und Cardio, mit Suche, Muskel-Filtern und einem Filter für dieses Studio. Cardio speichert Zeit und Strecke.",
    },
    remix: { name: "Remix-Links", body: "Schick einem Freund ein Training als Link, das er selbst machen kann." },
    gyms: {
      name: "Deine Studios und ihre Geräte",
      body: "Richte jedes Studio einmal ein: Stangen, Scheiben, Kurzhanteln und Kettlebells, wie sie wirklich sind, Maschinen und ihre Einstellungen.",
    },
    "gym-location": { name: "Studio nach Standort", body: "Wählt das richtige Studio, wenn du ankommst." },
    "gym-share": {
      name: "Studio-Ausstattung teilen",
      body: "Schick die Geräte deines Studios als Link, damit dein Trainingspartner mit derselben Ausstattung startet.",
    },
    "gym-finder": {
      name: "Studiosuche und Studioseiten",
      body: "Finde Studios in deiner Nähe auf einer großen Karte, jedes Studio auf einer durchscheinenden Karte darüber, offizielle zuerst, jedes mit eigener Seite: Geräte, Öffnungszeiten, Karte und Mitglieder. Inhaber können ihr Studio beanspruchen und Logo und Fotos hinzufügen. Ein Studio fehlt? Füge es hinzu. Betreiber sehen, wie viele Sportler es hinzugefügt oder das Plakat gescannt haben, und was als Nächstes zu tun ist. Offizielle Studios können einen Club mit wöchentlicher Rangliste führen. Stimmt etwas auf einer Seite nicht? Melde es, und unser Team korrigiert es.",
    },
    "gym-amenities": {
      name: "Ausstattung und Preise auf Studioseiten",
      body: "Betreiber zeigen, was es neben den Geräten gibt (Duschen, Parkplätze, Zugang rund um die Uhr, Frauenbereich und mehr) und was Tageskarte, Wochenkarte oder Mitgliedschaft kosten.",
    },
    "gym-news": {
      name: "Ankündigungen deines Studios",
      body: "Offizielle Studios veröffentlichen Feiertagszeiten, neue Geräte oder geänderte Kurse auf ihrer Seite, und die Mitglieder ihres Clubs bekommen eine Mitteilung.",
    },
    "gym-problems": {
      name: "Kaputte Geräte melden",
      body: "Sag deinem Studio, dass ein Gerät kaputt ist oder fehlt. Alle, die dort trainieren, bekommen einen Plan ohne es, und der Betreiber sieht es mit einem Knopf für Repariert.",
    },
    "gym-trainers": {
      name: "Trainer auf Studioseiten",
      body: "Coaches zeigen sich in den Studios, in denen sie ihre Kunden trainieren, mit einer Zeile über sich und einem Knopf, um mit ihnen zu trainieren. Bei einem offiziellen Studio gibt der Betreiber sie zuerst frei.",
    },
    "gym-staff": {
      name: "Teamkonten für Studios",
      body: "Der Inhaber eines offiziellen Studios lädt Leitung und Empfangsteam mit einem Einmal-Link ein. Alle halten mit ihrem eigenen Konto die Seite, Ankündigungen und gemeldete Probleme aktuell.",
    },
    "gym-classes": {
      name: "Kurspläne auf Studioseiten",
      body: "Offizielle Studios stellen ihre wöchentlichen Kurse mit Trainer und Raum ein und markieren Tage, an denen ein Kurs ausfällt. Mitglieder sehen die Woche auf der Studioseite in der App und im Web und tragen den nächsten Kurs mit einem Tippen in ihren Kalender ein.",
    },
    "gym-chains": {
      name: "Alle Standorte einer Studiokette",
      body: "Studios einer Kette zeigen ihr Logo und verlinken auf eine Seite mit allen Standorten, in der App die nächsten zuerst. Auf der Website hat jede Kette ihre eigene Seite.",
      note: "Ketten erkennen wir an der Marke auf der Karte oder an einem Namen, den Studios in mehreren Städten tragen. Beanspruchte Studios behalten ihr eigenes Logo.",
    },
    "gym-open-now": {
      name: "Jetzt geöffnet in der Studiosuche",
      body: "Studios in deiner Nähe zeigen, ob sie gerade geöffnet haben und wann sie schließen oder wieder öffnen. Ein Tippen auf Jetzt geöffnet zeigt nur die, in die du gleich gehen kannst.",
      note: "Berechnet aus den Öffnungszeiten jedes Studios und deiner eigenen Uhrzeit, für Studios in deiner Nähe.",
    },
    "gym-starter": {
      name: "Einsteigerprogramme der Studios",
      body: "Offizielle Studios empfehlen neuen Mitgliedern ein Programm auf ihrer Seite in der App und im Web, mit einem Tippen gespeichert. Liftsmith setzt die eigenen Gewichte ein.",
    },
    "buy-next": {
      name: "Was du als Nächstes kaufst",
      body: "Für Heimstudios: das eine Gerät, das die meisten neuen Übungen ermöglichen würde.",
    },
    feed: {
      name: "Freunde-Feed",
      body: "Folge Leuten und sieh ihre Trainings, mit Likes, Kommentaren, Antworten und @Erwähnungen, und entscheide, wer jedes deiner Trainings sieht.",
    },
    cheers: {
      name: "Gerade am Trainieren und Anfeuern",
      body: "Sieh, wer gerade trainiert, und schick einen Anfeuerungsruf, der über den Trainingsbildschirm schwebt.",
    },
    "invite-friends": {
      name: "Freunde einladen, Pro verdienen",
      body: "Teile deinen Einladungslink über Freunde, am Ende eines Trainings oder mit jeder Karte. Ein Freund, der damit beitritt, folgt dir zurück, und sobald er drei Trainings geschafft hat, bekommt ihr beide einen Monat Pro. Deine Einladungen zeigt, wie weit jeder ist.",
      note: "Bis zu 12 Monate im Jahr. Unter 18-Jährige können Freunde einladen, bekommen die Belohnung aber nicht angeboten.",
    },
    "check-in": {
      name: "Im Studio einchecken",
      body: "Ein Tipp unter Heute sagt den Freunden, die du auswählst, dass du im Studio bist. Sie bekommen eine Mitteilung und einen Hinweis in der App, bis sie ihn schließen. Sie können mit einem Tipp antworten (Bin unterwegs, Hau rein!, Nächstes Mal), und du bekommst es mit.",
      note: "Ab 18 Jahren. Mitteilungen gibt es auf Android und iPhone; die Web-App zeigt den Hinweis, wenn sie offen ist.",
    },
    challenges: {
      name: "Challenges, Clubs und Bestenlisten",
      body: "Fordere einen Freund heraus, tritt einem Club oder der Crew deines Studios mit Wochenrangliste bei und nimm mit allen die Monats-Challenge an.",
    },
    "club-chat": {
      name: "Club-Chat und Crew-Trainings",
      body: "Schreib mit deinem Club zwischen den Trainings, schlag eine Zeit und einen Ort für ein gemeinsames Training vor und sieh, wer dabei ist. Alle, die dabei sind, bekommen eine Stunde vorher eine Erinnerung, und wer danach sein Training postet, steht als trainiert da, mit den Freunden markiert, die mittrainiert haben.",
      note: "Ab 18 Jahren. Mitteilungen gibt es auf Android und dem iPhone; die Web-App zeigt neue Nachrichten, solange der Chat offen ist.",
    },
    "chat-gifs": {
      name: "GIFs im Chat",
      body: "Durchsuche Giphy und sende ein GIF im Coach-Chat oder Club-Chat. Jeder im Thread kann eines senden; es erscheinen nur GIFs mit Freigabe G oder PG.",
      note: "Club-Chat ist für Lifter ab 18. Coach-Chat funktioniert für verknüpfte Coaches und Klienten, auch Schulteams.",
    },
    "coach-voice-messages": {
      name: "Sprachnachrichten im Coach-Chat",
      body: "Halte das Mikro neben Senden, um eine kurze Sprachnachricht für deinen Coach oder Klienten aufzunehmen, bis zu einer Minute. Loslassen zum Senden; tippe Play im Thread zum Anhören. Club- und Team-Chat bleiben vorerst Text.",
      proPart: "Klient zu sein ist kostenlos; Klienten zu coachen ist Pro.",
      note: "Das Mikrofon wird gebraucht. Sprachclips bleiben zwischen dir und diesem verknüpften Coach oder Klienten.",
    },

    "campus-clubs": {
      name: "Pro für aktive Club-Leitungen",
      body: "Leite einen Club, in dem 5 oder mehr Mitglieder, du eingeschlossen, in den letzten 14 Tagen je ein Training beendet haben, und Pro ist für dich kostenlos, solange das so bleibt.",
      note: "Einem fremden Club beizutreten zählt nicht, und zwei Clubs werden nicht zusammengerechnet.",
    },
    profiles: { name: "Öffentliche Profile", body: "Eine optionale öffentliche Seite mit deinen besten Lifts und Trainings." },
    "tagline-gym": {
      name: "Motto und Stammstudio",
      body: "Füge eine kurze Zeile unter deinem Namen hinzu und wähl dein Stammstudio aus der Studiosuche, damit deine Freunde wissen, wo du trainierst. Das sehen alle, die deine Workouts sehen, und es steht auf deiner öffentlichen Seite.",
      note: "Das Stammstudio gibt es ab 18 Jahren.",
    },
    safety: {
      name: "Blockieren, stummschalten und melden",
      body: "Blockiere oder schalte jeden stumm und melde einen Post, einen Kommentar oder ein Profil mit einem Tipp auf den Grund. Unser Team prüft jede Meldung und kann verwarnen, vorübergehend sperren oder ausschließen.",
    },
    share: {
      name: "Teilkarten und Links",
      body: "Teile ein Training, eine neue Bestleistung oder einen Meilenstein als Bild oder als öffentlichen Link mit Vorschau. Eine neue Bestleistung leuchtet golden auf und lässt sich gleich in der Pause teilen.",
    },
    "screenshot-share": {
      name: "Teilkarten beim Screenshot",
      body: "Mach einen Screenshot, und ein Blatt mit Trainingskarten fährt hoch: dein letzter Monat, drei Monate, sechs Monate, das Jahr oder alles, als Summen, als Aufteilung deiner Sätze oder als deine besten Lifts. Wisch durch, blende die Gewichte mit dem Auge aus und teile sie mit deinem Einladungslink auf der Karte. Dieselben Karten findest du unter Mein Training teilen im Fortschritt. Jeder Link, den du teilst, trägt jetzt deine Einladung, in einem Link, der das auch sagt.",
      note: "Screenshots öffnen es unter Android 14 und neuer und auf dem iPhone, und es lässt sich ausschalten. Sonst öffnest du es im Fortschritt. Unter 18-Jährige teilen ohne Einladungslink.",
    },
    "share-stats": {
      name: "Jede Bestleistung und jedes Maximum teilen",
      body: "Neben deinen geschätzten Maxima, deinem schwersten Satz, jeder Bestleistung je Wiederholungszahl und deinen neuen Bestleistungen sitzt ein kleiner Teilen-Knopf. Ein Tippen macht daraus eine Karte mit dieser Zahl, dem Liftsmith-Logo und der Website im Look der App, bereit zum Posten oder Speichern.",
    },
    coaching: {
      name: "Kunden coachen",
      body: "Verknüpfe Kunden, sieh ihre Ergebnisse und weise ihnen Routinen zu, am Handy oder auf einem großen Bildschirm.",
    },
    "coach-chat": {
      name: "Chat, Hinweise und Körperdaten",
      body: "Schreib jedem Kunden, erhalte eine Mitteilung, wenn er trainiert oder eine Woche pausiert, und sieh Wiegen, Umfänge und eine danach geformte 3D-Figur, wenn er sie teilt.",
      note: "Mitteilungen gibt es auf Android und iPhone. Die Web-App zeigt neue Nachrichten, wenn sie offen ist.",
    },
    physio: {
      name: "Für Physiotherapie und Reha",
      body: "Weise sanfte Reha-Programme mit Häufigkeit pro Woche zu, sieh, wie oft deine Klienten sie einhalten, und sieh Schmerzen und Verletzungen, die sie teilen, Übung für Übung, mit einer Benachrichtigung bei starken Schmerzen.",
      note: "Liftsmith zeigt, was Klienten eintragen. Es stellt keine Diagnosen und behandelt nichts.",
    },
    "rehab-phases": {
      name: "Reha-Protokolle in Phasen, gesteuert vom Schmerz",
      body: "Jedes Reha-Programm hat drei Phasen, vom Beruhigen bis zur vollen Belastung. Eine einfache Schmerzregel liest die Bewertungen nach jeder Übung und am nächsten Tag, sagt, wann jemand bereit für die nächste Phase ist oder eine zurück sollte, und die Physiotherapie schickt sie mit einem Tipp.",
      note: "Für Kundinnen und Kunden kostenlos. Liftsmith zeigt, was erfasst wird. Es stellt keine Diagnosen und behandelt nichts.",
    },
    "rehab-shape": {
      name: "Eine Reha-Routine formen",
      body: "Physiotherapeutinnen und Physiotherapeuten legen die Wiederholungen oder die Sekunden jeder Übung einer Reha-Routine fest und fügen einen kurzen Hinweis hinzu, im Routine-Editor. Klienten folgen ihr so, wie sie geschrieben ist.",
      note: "Für Kundinnen und Kunden kostenlos. Liftsmith zeigt, was erfasst wird. Es stellt keine Diagnosen und behandelt nichts.",
    },
    "coach-nutrition": {
      name: "Ernährungsziele für Kunden",
      body: "Lege für jede Person Kalorien, Protein, Kohlenhydrate und Fett pro Tag fest, auf Wunsch mit anderen Kalorien an Ruhetagen, mit einem Tipp aus den eigenen Werten ausgefüllt. Die Hinweise des Coaches prüfen die Ernährungswoche daran, und du siehst, wie gegessen wird, wenn es geteilt wird.",
    },
    "school-teams": {
      name: "Kostenlos für Schulteams",
      body: "Trainer an weiterführenden Schulen, die eine Schul-E-Mail-Adresse bestätigen, bekommen Pro kostenlos, ebenso die 13- bis 18-jährigen Sportler ihrer Teams, mit einer wöchentlichen Teamtabelle. Körperfett und öffentliche Profile bleiben für unter 18-Jährige aus.",
    },
    "my-team": {
      name: "Mein Team für Schulsportler",
      body: "Wer in einem Schulteam ist, öffnet Coaching im Zuhause seines Teams: das Team und sein Coach, die zugewiesenen Programme mit Folgen, ein Team-Chat mit dem Coach, ein Chat mit dem Coach und die Woche des Teams. Ein Coach kann Athleten, die über seine Einladung kamen, einem Team hinzufügen; jede Person gibt zuerst ihr Alter an und stimmt zu.",
    },
    "team-session": {
      name: "Teamtraining auf einem Tablet",
      body: "Ein Schultrainer leitet ein Training für das ganze Team von einem Tablet aus: Alle tippen auf ihren Vornamen und tragen ihre Sätze selbst ein, das Gewicht startet beim letzten Stand, und die Tafel zeigt, wer noch nicht angefangen hat. Am Ende landen die Sätze im eigenen Konto. Funktioniert ohne Empfang.",
    },
    "coach-checkins": {
      name: "Check-in-Formulare und Fragebögen",
      body: "Schick Kunden einen wöchentlichen Check-in, einen Aufnahmefragebogen oder dein eigenes Formular, einmal oder jede Woche. Sie antworten mit wenigen Tipps, und ein niedriger Wert oder eine fehlende Antwort steht oben in ihrem Bericht.",
    },
    "coach-checkin-trends": {
      name: "Fortschritts-Check-ins mit Gewicht, Fotos und Verlauf",
      body: "Füge jedem Formular Fragen zu Körpergewicht und Fotos hinzu und schick es jede Woche, alle 2 oder alle 4 Wochen. Das Gewicht startet beim letzten Wiegen deiner Kundschaft, Fotos sieht nur du, und der Verlauf jeder Antwort steht im Bericht. Unter 18-Jährige werden nie nach Fotos gefragt.",
    },
    "coach-form-videos": {
      name: "Technikvideos mit Notizen im Video",
      body: "Kunden filmen einen Satz in der App und schicken ihn dir. Sieh ihn dir verlangsamt an, hefte Notizen genau an die wichtigen Momente, und sie antworten auf dieselben Notizen. Videos sehen nur ihr beide; unter 18-Jährige können keine senden.",
      note: "Ein Video zu senden ist für Kunden kostenlos. Android, iPhone und Web.",
    },
    "coach-roles": {
      name: "Für Personal Trainer und Coaches",
      body: "Sag, ob du Personal Trainer, Sportcoach oder Physio bist. Kunden sehen das richtige Wort, und nur die Tools dieser Rolle erscheinen — Nachrichten bleiben für alle.",
    },
    "coach-booking": {
      name: "Termine buchen und planen",
      body: "Gib freie Zeiten frei, einmal oder jede Woche, und Kunden buchen sie in der App, oder buch sie selbst ein. Dein Plan ist ein Monatskalender: Tipp auf einen Tag und du siehst, wer gebucht hat und was noch frei ist. Beide bekommen eine Benachrichtigung, ein Termin am nächsten Tag steht auf Heute und landet mit einem Tipp im Kalender.",
    },
    "coach-payments": {
      name: "Kundenzahlungen über Stripe",
      body: "Verbinde dein eigenes Stripe-Konto und leg für jeden Kunden einen Preis fest, pro Einheit oder monatlich. Kunden zahlen auf der sicheren Seite von Stripe, das Geld geht direkt an dich, und eine fehlgeschlagene Monatszahlung steht oben in ihrem Bericht.",
    },
    "coach-sharing": {
      name: "Kunden wählen, was ihr Coach sieht",
      body: "Das Training wird immer geteilt. Herzfrequenz, Workout-Notizen, Form und Erholung, Körperdaten, Schmerzen und Verletzungen sowie der Zyklus sind je ein Schalter, den Kunden für jeden Coach umlegen, bei der Zustimmung oder jederzeit danach. Fotos und Studios bleiben immer privat.",
      proPart: "Kunde zu sein ist kostenlos; Kunden zu betreuen ist Pro.",
    },
    "coach-chat-dock": {
      name: "Chat-Dock, Status und Sticker",
      body: "Am Computer sitzt der Coach-Chat unten rechts in einem Dock, wie ein Messenger: alle, denen du schreiben kannst, bis zu zwei Chatfenster, die sich einklappen, und ein Ton und eine Zahl im Tab, wenn eine Nachricht kommt. Beide Seiten setzen einen Status (online, bei einem Kunden, beim Training, abwesend, nicht stören, im Urlaub oder offline erscheinen), sehen, wann die andere Seite schreibt und deine Nachricht gesehen hat, und schicken Emojis und Gym-Sticker, auch am Handy.",
      proPart: "Kunde zu sein ist kostenlos; Kunden zu betreuen ist Pro.",
    },
    "coach-programs": {
      name: "Programme von Coaches",
      body: "Coaches und Personal Trainer machen aus ihren Routinen ein Programm, mit Level, Ziel und Anzahl Wochen, kostenlos oder mit Preis, und teilen den Link. Du speicherst seine Tage mit einem Tippen in deinen Routinen, und deine eigene Progression wählt die Gewichte. Kostenpflichtige Programme bezahlst du dem Coach über sein eigenes Stripe-Konto. Eine Wochenansicht legt jede Routine auf ihre Wochentage mit Ruhetagen, eine Monatsansicht zeigt den Ablauf, und Automatisch planen verteilt die Routinen für dich.",
      note: "Kostenpflichtige Programme werden auf der Website gekauft; die Android- und iPhone-Apps zeigen kostenlose Programme und die, die du hast.",
      proPart: "Programme zu bekommen ist kostenlos; sie zu erstellen gehört zum Coaching, das Pro ist.",
    },
    "program-phases": {
      name: "Programmphasen und Wiederholungen vom Coach",
      body: "Das Programm eines Coaches kann in Phasen laufen, jede mit ihrer eigenen Woche: Aufbau, eine Deload-Woche mit weniger Sätzen und leichteren Gewichten und eine Peak-Phase mit weniger Sätzen, damit man frisch ist. Füge mit einem Tippen eine Deload-Woche hinzu, sieh jede Phase im Monat und lege Wiederholungen für eine Übung fest (etwa 8 bis 12) oder lass sie auf Auto, damit der eigene Verlauf jeder Person sie wählt. Wer trainiert, sieht unter dem Plan auf Heute, in welcher Phase und Woche er gerade ist.",
      proPart: "Einem Programm zu folgen ist kostenlos; eines zu erstellen gehört zum Coaching, und das ist Pro.",
    },
    "client-program-copy": {
      name: "Ein Programm für eine Person anpassen",
      body: "Ändere einen Tag im Programm eines Coaches nur für eine Person, etwa eine Übung, die wegen einer Verletzung getauscht wird. Der Tag ist für sie als geändert markiert, und ein Tippen holt den Tag aus dem Programm zurück. Änderungen am Programm erreichen weiter alle und jeden Tag, den du nicht geändert hast, und die App übernimmt sie von selbst.",
      proPart: "Kunde zu sein ist kostenlos; Kunden zu coachen ist Pro.",
    },
    "coach-program-today": {
      name: "Von deinem Coach auf Heute",
      body: "Wer dem Programm eines Coaches folgt, sieht es auf Heute: von wem es ist, den heutigen Tag, Woche und Phase, und was als Nächstes kommt, mit Tag. Wer in einem Schulteam ist, sieht in Mein Team auch den Monat mit erledigten, verpassten und kommenden Tagen.",
    },
    "program-in-order": {
      name: "Programme, die der Reihe nach laufen",
      body: "Ein Coach kann ein Programm der Reihe nach laufen lassen: Jede Person macht den nächsten Tag, wann immer sie trainiert, statt an festen Wochentagen, und die Woche bleibt ein vorgeschlagener Rhythmus. Heute zeigt, was als Nächstes kommt.",
      proPart: "Kunde zu sein ist kostenlos; Kunden zu coachen ist Pro.",
    },
    "coach-pages": {
      name: "Eine Seite für jede Seite",
      body: "Kunden sehen nur ihren Coach: mit einem Tippen schreiben, Check-ins beantworten, Termine buchen und selbst wählen, was sie teilen. Coaches bekommen eine Seite pro Aufgabe, mit Kunden, Nachrichten, Terminen, Check-ins und Zahlungen als Tabs, im Web und auf dem Handy.",
      proPart: "Kunde zu sein ist kostenlos; Kunden zu betreuen ist Pro.",
    },
    "coach-calendar": {
      name: "Trainingskalender",
      body: "Plane Trainings und Ruhetage im Monatskalender. Athleten sehen den geplanten Tag unter Heute. Lade Assistenzcoaches zum Bearbeiten eines Kalenders ein und prüfe die Trainingsaktivität deiner Athleten.",
    },
    "coach-assign-program": {
      name: "Saisonprogramm an Klienten oder ein Team zuweisen",
      body: "Coaches weisen ein mehrtägiges Programm (Upper/Lower, Push/Pull/Legs oder eigenes) als wochentagsgebundenen Plan für N Wochen zu. Athletinnen folgen einmal; Heute zeigt das Training des Tages. Ein Programmkalender zeigt, wer jeden Tag gemacht hat und wer noch nicht — nur Vornamen bei Schulteams, nie Gewichte.",
      proPart: "Ein Programm zu folgen ist kostenlos; Zuweisen gehört zum Coaching, das Pro ist.",
    },
    "trainer-directory": {
      name: "Im Trainerverzeichnis gelistet",
      body: "Trag dich in deinem Studio als Personal Trainer, Coach oder Physio ein, dann stehst du auf der Seite des Studios und im Trainerverzeichnis seiner Stadt auf der Website, mit deinem Text und einem Link, über den neue Kunden mit dir trainieren können. Gelistet werden nur Erwachsene.",
    },
    "coach-reviews": {
      name: "Bewertungen von echten Kunden",
      body: "Kunden bewerten ihren Coach, Personal Trainer oder Physio nach vier Wochen oder zwei Einheiten mit Sternen und einer kurzen Bewertung. Die Bewertung erscheint ab drei Bewertungen, neben der Zahl der Kunden, die in den letzten zwei Wochen trainiert haben, in der Einladung und im Trainerverzeichnis. Coaches antworten einmal auf jede, und jeder kann eine Bewertung melden. Nur Erwachsene können bewerten.",
      proPart: "Bewerten ist kostenlos; Kunden coachen ist Pro.",
    },
    "program-pages": {
      name: "Programme von Coaches auf der Website, mit Bewertungen",
      body: "Jedes veröffentlichte Programm eines Coaches hat eine eigene Seite auf der Website, mit Niveau, Ziel, Wochen und Tagen und bei kostenlosen Programmen den Übungen, damit man es in Suchmaschinen findet. Wer ein Programm seit zwei Wochen hat, bewertet es mit Sternen und einer kurzen Bewertung; Bewertungen erscheinen ab drei, und der Coach antwortet einmal auf jede.",
      proPart: "Ein Programm bewerten ist kostenlos; Programme erstellen gehört zum Coaching, das Pro ist.",
    },
    "coach-plans": {
      name: "Coach-Pläne, die mit deiner Kundenliste wachsen",
      body: "Pro deckt bis zu 3 Kunden ab. Coach bietet Platz für 25 und Coach Plus hat keine feste Grenze, mit jedem Coaching-Werkzeug in jedem Plan. Deine Kunden trainieren immer kostenlos, und mit Coach und Coach Plus behält Liftsmith nichts von dem ein, was sie dir zahlen. Mit Pro behält es 2 %.",
    },
    awards: {
      name: "Erfolge, Level und Serien",
      body: "Abzeichen in Stufen, 50 Level mit Belohnungen, Wochenaufgaben, Serienschutz und ehrliche Ligen.",
    },
    seasons: {
      name: "Trainingssaisons",
      body: "Zehnwöchige Saisons mit einem Pfad aus 20 Stufen, den du erklimmst, indem du auf dein eigenes Wochenziel hin trainierst: Zwei Tage pro Woche kommen so schnell voran wie fünf, und zusätzliche Tage bringen nichts. Die Stufen bringen Abzeichen, einen Avatar, eine Akzentfarbe und ein Design mit App-Symbol, die es nur in dieser Saison gibt und die dir danach bleiben. Saison-Challenges, ein seltener Fund bei neuen Bestleistungen, Prestige-Sterne, eine Aufholwoche nach einer verpassten Woche, ein Finale mit doppelten Punkten und ein Rückblick zum Teilen. Sechs Saisons folgen bis Ende 2027 aufeinander (Glut, Sturm, Blüte, Sonnwende, Ahorn und Obsidian), jede mit eigenem Look und drei eigenen Challenges.",
      proPart: "Alle Stufen und ihre Belohnungen sind kostenlos; Pro legt auf drei Stufen eine Bonus-Belohnung dazu.",
      note: "Saison-App-Symbole gibt es auf Android und iPhone; im Web gibt es das Design. Saisons lassen sich in den Einstellungen ausschalten.",
    },
    "lift-mastery": {
      name: "Übungs-Meisterschaft und Freischaltungen",
      body: "Jede Übung bringt bis zu vier Meisterschaftssterne für die Sätze, die du einträgst: 25, 100, 300 und 1.000. Die Übungsseite und der Trainingsbildschirm zeigen deine Sterne und die Sätze bis zum nächsten. Sterne und die Sätze jeder Muskelgruppe schalten Farben für die 3D-Figur frei und Titel für dein Freunde-Profil, die deine Übung nennen. Bestleistungen und Scheibenclubs schalten Rahmen für deine Teilen-Karten frei.",
    },
    "lifter-skins": {
      name: "Figur-Stile",
      body: "Ändere das Aussehen der 3D-Figur unter Einstellungen › Aussehen. Wähle von Anfang an zwischen Klassisches Cyan und Hybrid-Haut und schalte elf weitere Hologramm- und Hybrid-Stile über Abzeichen frei.",
    },
    locker: {
      name: "Designs, Akzentfarben und App-Symbole",
      body: "Verdiene Designs und Akzentfarben und auf den Handys ein App-Symbol in den Farben deines Designs.",
      note: "Verdiente App-Symbole gibt es nur auf Android und iPhone.",
    },
    watch: {
      name: "Uhren-Apps",
      body: "Das Training auf Wear OS und der Apple Watch: der Satz oder der Pausen-Countdown, der Puls der Uhr, Satz eintragen und +30 s, und ein Vibrieren, wenn die Pause endet.",
    },
    "watch-today": {
      name: "Das heutige Training auf deiner Uhr",
      body: "Eine Kachel und eine Zifferblatt-Komplikation auf Wear OS, eine Komplikation auf der Apple Watch und ein Glance auf Garmin zeigen die heutige Empfehlung, wie lange sie dauert und wie bereit du bist, etwa „Pushen · 45 Min. · Bereitschaft 82“. Auf Wear OS kann eine Ziel-Fortschritts-Komplikation auch dein Wochenziel zeigen. Auf Wear OS öffnet „Am Handy starten“ es auf deinem Handy.",
      note: "Die Apple Watch kann die iPhone-App nicht öffnen, deshalb öffnet ihre Komplikation die Uhr-App.",
    },
    "watch-celebrate": {
      name: "Feiern am Handgelenk",
      body: "Ein neuer persönlicher Rekord blinkt ein paar Sekunden auf deiner Wear-OS-, Apple-Watch- oder Garmin-Uhr nach dem Satz, mit Vibration am Handgelenk. Am Ende fasst Training fertig Sätze, Zeit und Rekorde zusammen, bevor die Uhr wieder ruht. Nichts Extra während eines Satzes.",
      note: "Wear OS, Apple Watch und Garmin.",
    },
    "watch-adjust": {
      name: "Satz auf der Uhr ändern und bewerten",
      body: "Dreh die Krone oder die Lünette oder tippe auf − und +, um Gewicht und Wiederholungen am Handgelenk zu ändern, in denselben Schritten wie am Handy: deine Scheiben, Kurzhanteln oder der Steckgewichtsblock. Nach dem letzten Satz einer Übung fragt die Uhr, wie es sich angefühlt hat, und deine Antwort bestimmt das nächste Gewicht.",
      note: "Wear OS, Apple Watch und Garmin (Tasten UP und DOWN).",
    },
    "machine-taken": {
      name: "Gerät belegt",
      body: "Jemand am Gerät? Ein Tipp auf deiner Uhr oder in „Plan ändern“ setzt die beste Übung deines Studios ein, die es nicht braucht, mit Gewicht und Grund.",
      note: "Wear OS, Apple Watch und Garmin (die UP-Taste), und „Plan ändern“ auf dem Handy und im Web.",
    },
    "watch-alone": {
      name: "Training auf der Uhr, ohne Handy",
      body: "Der heutige Plan reist auf deiner Uhr mit. Tippe auf „Auf der Uhr starten“, trag jeden Satz mit Gewicht und Wiederholungen am Handgelenk ein, und das Training wird samt Bestwerten gespeichert, sobald dein Handy wieder in der Nähe ist.",
      note: "Wear OS, Apple Watch und Garmin.",
    },
    "watch-timer": {
      name: "Halte-Timer auf der Uhr",
      body: "Bei Unterarmstütz, Wandsitzen oder Hängen zählt „Timer starten“ am Handgelenk die Haltezeit, mit Tippen bei 3, 2, 1 und zur Hälfte, und dein Handy startet denselben Timer. Hörst du früher auf, werden die gehaltenen Sekunden eingetragen.",
      note: "Wear OS, Apple Watch und Garmin (START), auch beim Training ohne Handy.",
    },
    widgets: {
      name: "Widgets für den Startbildschirm",
      body: "Drei Widgets: Heute (die heutige Ansage, dein Wochenziel, eine Coach-Notiz und Starten oder Satz eintragen), Diese Woche (trainierte Tage, deine Serie und was sie hält) und Erholung (welche Muskeln bereit fürs Training sind und wann der Rest so weit ist).",
      note: "Widgets folgen Hell und Dunkel auf Android; die Web-App hat stattdessen Kurzbefehle auf ihrem Homescreen-Symbol.",
    },
    shortcuts: {
      name: "Schnelleinstellungen, Siri und Kurzbefehle",
      body: "Starte ein Training oder trage einen Satz über die Schnelleinstellungen auf Android, Kontrollzentrum und Siri auf dem iPhone ein — oder per Langdruck auf das Homescreen-Symbol auf beiden. Spotlight auf dem iPhone und das Symbolmenü auf Android finden auch deine Routinen und letzten Übungen.",
    },
    calendar: {
      name: "Kalender",
      body: "Trägt deine Trainingstage in deinen Kalender ein und kann ein Training kürzen, damit es vor deinen nächsten Termin passt.",
      note: "Die Web-App lädt stattdessen eine .ics-Datei herunter.",
    },
    reminders: {
      name: "Erinnerungen",
      body: "Sanfte Erinnerungen an Trainingstagen, als Benachrichtigung auf den Handys und per E-Mail.",
    },
    emails: {
      name: "E-Mails, die dich dranbleiben lassen",
      body: "Acht Tipps für den Einstieg mit echten Bildschirmen, ein Wochen- und Monatsrückblick, neue Bestleistungen, welche Freunde trainiert haben ein Anstoß zurück nach einer Pause und danach jede Woche ein Tipp zu einer Funktion, die du vielleicht noch nicht kennst. Jede Art hat ihren eigenen Schalter.",
      note: "Mit einem Konto eingeschaltet, für unter 18-Jährige aus, außer sie schalten sie ein. Jede E-Mail lässt sich mit einem Klick abbestellen.",
    },
    cloud: {
      name: "Verbindungen zu Fitnessdiensten",
      body: "Oura liefert Schlaf, HRV, Ruhepuls und Schritte, über ein kostenloses Konto. Strava, Garmin Connect, WHOOP, Withings, Polar und Concept2 prüfen wir gerade.",
    },
    "ai-assistant": {
      name: "KI-Assistenten verbinden",
      body: "Verbinde Claude oder einen anderen KI-Assistenten mit deinem Konto und frag ihn nach deinem Training: wie dein Bankdrücken diesen Monat lief, das heutige Training und warum, welchen Muskeln diese Woche Sätze fehlen, deine eigenen Übungen, Studios und deinen Fortschritt. Er kann nur lesen, ändert nie etwas und bekommt dieselben Zahlen wie die App. Du bestimmst, ob er auch Körperfett und Maße, Erholung, Verletzungen oder tägliche Ernährungswerte aus einer App sieht, und trennst ihn jederzeit unter Einstellungen › Verbundene Apps.",
      note: "Du fügst Liftsmith in deinem Assistenten hinzu und erlaubst es auf der Liftsmith-Website. Braucht ein Konto; nicht für unter 18-Jährige.",
    },
    "liftsmith-coach": {
      name: "Liftsmith-Coach",
      body: "Ein KI-Coach in der App, der dein Training kennt. Frag ihn, warum das heutige Training so aussieht, wie eine Übung letzten Monat lief, was du bei einem schmerzenden Knie tun sollst oder wie eine kurze Einheit hineinpasst. Er kann die Sätze einer Übung nachsehen, deine Woche planen, eine Verletzung eintragen, eine Routine speichern, ein Gewicht eintragen, deine Werte aktualisieren, dein Training starten, die heutige Entscheidung ändern oder während eines Trainings eine Übung tauschen und den Rest in deine Minuten packen. Er kann auch das Studio wechseln, eine Verletzung begleiten, eine Routine bearbeiten, eine Bibliotheksroutine speichern und zwischen den Sätzen bewerten, wie sich eine Übung angefühlt hat. Zwischen den Sätzen öffnet Liftsmith-Coach fragen den Chat. Jede Änderung zeigt zuerst eine Karte, die du bestätigst, außer du lässt sie sofort übernehmen.",
      proPart:
        "Ohne Pro bekommst du nach deinem ersten Training 5 Nachrichten; Pro bringt 20 Credits im Monat, und der Coach AI Pass legt 150 drauf.",
      note: "Braucht ein Konto und eine Verbindung; nicht für unter 18-Jährige. Er bleibt bei Training, Gesundheit, Ernährungstipps und Bewegung und kümmert sich nie um Zahlungen, Nachrichten oder deinen Zyklus.",
    },
    "health-save": {
      name: "Trainings in deiner Gesundheits-App",
      body: "Jedes beendete Training wird als Krafttraining in Health Connect oder Apple Health gespeichert, mit Kalorien und Puls.",
    },
    "outside-workouts": {
      name: "Trainings aus anderen Apps zählen",
      body: "Eingeschaltet zählen Läufe, Radtouren, Sport und Kurse, die andere Apps in deiner Gesundheits-App speichern, in deiner Erholungskarte und im Plan für morgen. Ein langes Spiel gestern lässt die Beine in Erholung, und der Plan richtet sich danach.",
    },
    offline: {
      name: "Funktioniert offline",
      body: "Alles läuft auf deinem Gerät und synchronisiert sich im Hintergrund, also ist kein Empfang im Kellerstudio kein Problem.",
    },
    sync: {
      name: "Konten und Synchronisierung",
      body: "Eine optionale Anmeldung mit Google, Apple oder einem Code per E-Mail hält Handy, Tablet und Web-App auf demselben Stand.",
    },
    backup: {
      name: "Sicherung und Export",
      body: "Speichere jederzeit eine Sicherungsdatei oder exportiere deine Trainings als Tabelle.",
    },
    import: {
      name: "Aus einer anderen App importieren",
      body: "Hol deinen Verlauf aus Strong, Hevy, Fitbod, StrongLifts, JEFIT oder FitNotes mit deren Exportdatei herüber, Cardio inklusive.",
    },
    importExtras: {
      name: "Routinen und Körperwerte aus einer anderen App",
      body: "Ein Import macht Trainings, die du unter demselben Namen wiederholt hast, zu Routinen und holt Körpergewicht, Körperfett und Maße aus Hevy, FitNotes oder einer Waagen-App.",
    },
    "strength-standards": {
      name: "Kraftwerte von echten Lifterinnen und Liftern",
      body: "Die Website zeigt, wie viel Lifter wirklich beugen, drücken, heben und überkopf drücken, nach Geschlecht und Körpergewicht, jeden Tag neu aus allen, die mitzählen. Gezeigt werden nur Gruppen ab 30 Personen, als Perzentile, nie die Werte einzelner. Ein Schalter unter Einstellungen › Deine Daten und Datenschutz entscheidet, ob du mitzählst; unter 18 zählt niemand.",
    },
    community: {
      name: "Community: Ideen, Fehler und Roadmap",
      body: "Schlag vor, was Liftsmith als Nächstes können soll, stimm für die Ideen, die du willst, melde Fehler mit einem Screenshot, den nur das Team sieht, und kommentiere oder erwähne andere mit @. Bei jedem Eintrag siehst du, wo er steht, von „Wird geprüft“ bis „Veröffentlicht“, und du erfährst es, wenn eine Idee, für die du gestimmt hast, erscheint. Roadmap und Änderungsprotokoll stehen auch auf der Website.",
    },
    whatsNew: {
      name: "Neuigkeiten in der App",
      body: "Die Einstellungen zeigen deine Version mit einer Taste Neuigkeiten: was neu, besser oder behoben ist, in einfachen Worten. Nach einem Update weist Heute einmal darauf hin, und es listet nur, was du schon nutzen kannst.",
    },
    "icon-badge": {
      name: "Eine Zahl auf dem App-Symbol",
      body: "Das App-Symbol zeigt, wie viele Nachrichten, Likes, Kommentare und Follower-Anfragen warten. In der App zeigen rote Zahlen bei Freunde und deinem Coach, wo sie sind, und die Zahl verschwindet, sobald du sie gesehen hast. Ein Schalter unter Einstellungen › Erinnerungen schaltet sie aus.",
      note: "Android und iPhone. Die Web-App zeigt sie, wenn sie aus Chrome, Edge oder Safari installiert ist.",
    },
    languages: {
      name: "Zehn Sprachen",
      body: "Englisch, Spanisch, Französisch, Deutsch, Italienisch, Japanisch, brasilianisches Portugiesisch, Koreanisch, Polnisch und Türkisch, passend zur Sprache deines Handys oder Browsers, oder frei wählbar auf dem Startbildschirm und in den Einstellungen.",
    },
    "settings-search": {
      name: "Einstellungen durchsuchen",
      body: "Tippe oben in den Einstellungen ein Wort ein, und jede passende Einstellung erscheint mit ihrem Ort. Ein Tippen öffnet sie, die Einstellung direkt im Blick.",
    },
    appearance: {
      name: "Dunkel, hell oder wie dein Handy",
      body: "Standardmäßig dunkel, hell oder so, wie dein Handy eingestellt ist.",
    },
    a11y: {
      name: "Barrierefreiheit",
      body: "Größere Schrift bis 150 %, farbenblindsichere Farben, mehr Kontrast, Screenreader-Unterstützung und volle Tastaturbedienung, geprüft nach WCAG 2.2 AA.",
    },
    "one-hand": {
      name: "Einhändige Bedienung",
      body: "Leg die Tasten für Gewicht und Wiederholungen neben Satz eintragen, unter deinen linken oder rechten Daumen.",
    },
    "big-numbers": {
      name: "Große Zahlen",
      body: "Während eines Satzes werden Gewicht und Wiederholungen viel größer und Satz eintragen höher, und Musik und was als Nächstes kommt warten bis zur Pause. Gut lesbar auf Armlänge, mitten im Satz.",
    },
    lean: {
      name: "Schlichter Modus, Töne und Vibration",
      body: "Schalte Animationen und Konfetti, Töne oder Vibration ab, jeweils mit einem Schalter.",
    },
    "keep-it-simple": {
      name: "Einfach halten",
      body: "Ein Schalter unter Einstellungen › Erscheinungsbild blendet XP, Quests, Liga, Kisten, Saisons und Meisterschaftssterne auf Heute, Fertig und dem Trainingsbildschirm aus. Dein Training sammelt sie weiter im Hintergrund, und Auszeichnungen bleibt in der Leiste. Schlank-Modus schaltet nur Konfetti und Bewegung aus; Trainingssaisons gehören zu diesem Hauptschalter.",
    },
    "lite-demos": {
      name: "Akkusparen bei 3D-Figuren",
      body: "Zeigt die Übungsdemos und die Erholungskarte mit geringerer Auflösung und Bildrate, für ältere Handys und mehr Akkulaufzeit.",
    },
    desktop: {
      name: "Desktop-Ansicht",
      body: "Am Computer hat die Web-App eine Seitenleiste, breite Seiten, Tastenkürzel während des Trainings (L trägt den Satz ein) und einen breiten Routinen-Editor.",
      note: "Web-App in einem breiten Fenster mit Maus; Handys und Tablets behalten die Handy-Ansicht.",
    },
    "desk-keys": {
      name: "Tastatursuche und schwebender Pausentimer",
      body: "In der Desktop-Web-App öffnet Ctrl oder ⌘K jede Ansicht oder Einstellung, ? listet die Kürzel, und G plus ein Buchstabe wechselt den Tab. In der Pause öffnet Timer schweben lassen ein kleines Fenster obenauf mit Countdown, Pause überspringen und +30 s, wo der Browser es kann. Der Tab-Titel zeigt den Countdown neben ungelesenen Coach-Nachrichten.",
      note: "Web-App in einem breiten Fenster mit Maus. Der schwebende Timer braucht Chrome oder Edge.",
    },
    "web-install": {
      name: "Reichere Installation der Web-App",
      body: "Installiere Liftsmith aus dem Browser: Home-Bildschirm-Icon, Installationsblatt mit echten Screenshots und ein bereits offenes Fenster, das wieder nach vorne kommt. Workout-Benachrichtigungen nutzen ein monochromes Badge, und ein Offline-Besuch einer Website-Seite zeigt eine kleine Offline-Seite statt der App.",
      note: "Web-App und Home-Bildschirm-Installation. Telefone haben bereits eigene Icons und Splash-Screens.",
    },

    "lab-rep-count": {
      name: "Wiederholungen per Kamera zählen",
      body: "Stell dein Handy auf, und die Kamera zählt deine Wiederholungen, mit dem Skelett über dem Bild. Nichts verlässt dein Handy.",
    },
    "lab-bar-speed": {
      name: "Hantelgeschwindigkeit per Kamera",
      body: "Zeigt, wie schnell sich die Stange bewegt und wann sie langsam genug ist, um den Satz zu beenden.",
    },
    "lab-form": {
      name: "Technikcheck per Kamera",
      body: "Erkennt Kniebeugen über der Parallele, verkürzte Wiederholungen und seitliches Lehnen und gibt zwischen den Sätzen einen Tipp.",
    },
    "lab-speed-max": {
      name: "Tagesmaximum aus dem Aufwärmen",
      body: "Nutzt die Hantelgeschwindigkeit deiner Aufwärmsätze, um ein etwas schwereres oder leichteres erstes Arbeitsgewicht vorzuschlagen.",
    },
    "lab-bar-path": {
      name: "Hantelweg-Wiederholung",
      body: "Spielt eine Wiederholung von Kniebeuge, Kreuzheben oder Schulterdrücken mit dem eingezeichneten Weg der Stange ab, und einen Hinweis, falls sie abgewichen ist.",
    },
    "lab-motion": {
      name: "Wiederholungen per Handybewegung zählen",
      body: "Zählt Wiederholungen mit den Bewegungssensoren des Handys, wenn es sich mit dir bewegt.",
      note: "Handys und Tablets mit Bewegungssensoren.",
    },
    "lab-watch-reps": {
      name: "Wiederholungen per Uhr zählen",
      body: "Deine Wear-OS-Uhr oder Apple Watch zählt die Wiederholungen an deinem Handgelenk.",
    },
    "lab-hands-free": {
      name: "Freihändige Sätze",
      body: "Während ein Wiederholungszähler zählt, trägt sich der Satz ein paar Sekunden nach deiner letzten Wiederholung selbst ein.",
    },
    "lab-watch-auto": {
      name: "Freihändige Sätze mit der Uhr",
      body: "Starte deinen nächsten Satz, und deine Uhr beendet die Pause, zählt die Wiederholungen und trägt den Satz selbst ein, mit einer Vibration bei jedem Schritt.",
      note: "Wear OS und Apple Watch, mit eingeschaltetem Zählen der Wiederholungen mit der Uhr.",
    },
    "lab-watch-speed": {
      name: "Hantelgeschwindigkeit am Handgelenk",
      body: "Deine Uhr misst, wie schnell du jede Wiederholung hebst, und vibriert, wenn der Satz langsam genug zum Beenden ist. Die Aufwärmgeschwindigkeiten passen dein erstes Arbeitsgewicht an, ohne Kamera.",
      note: "Wear OS und Apple Watch, mit eingeschaltetem Wiederholungszählen der Uhr.",
    },
    "lab-voice": {
      name: "Sätze per Sprache eintragen",
      body: "Sag „100 für 8“ oder „zu leicht“, um einen Satz einzutragen. Erkannt auf deinem Gerät; kein Ton verlässt es.",
      note: "Web: Chrome 139 oder neuer.",
    },
    "lab-volume": {
      name: "Lautstärketaste trägt einen Satz ein",
      body: "Drück Lauter am Handy oder an deinen Kopfhörern, um den Satz einzutragen.",
    },
    "lab-tempo": {
      name: "Tempo-Coach",
      body: "Bei Tempo- und Pausenübungen zählt er Absenken, Halten und Heben jeder Wiederholung mit Ton und Vibration.",
    },
    "lab-hr-rest": {
      name: "Pausentimer nach Puls",
      body: "Beendet die Pause früher, sobald dein Puls wieder unten ist, nie unter 60 % der geplanten Pause.",
    },
    "lab-machines": {
      name: "Bluetooth-Fitnessgeräte",
      body: "Räder, Rudergeräte, Laufbänder und Crosstrainer tragen Zeit, Strecke und Leistung eines Cardio-Satzes ein.",
      note: "Web: nur Chrome.",
    },
    "lab-scale": {
      name: "Bluetooth-Waage",
      body: "Stell dich auf eine kompatible Waage, und die Wiegung füllt Gewicht und Körperfett aus, damit du sie prüfst und einträgst.",
      note: "Web: nur Chrome.",
    },
    "lab-sonos": {
      name: "Sonos",
      body: "Steuere einen Sonos-Lautsprecher aus dem Training, mit einer Lautstärke für Sätze und einer anderen für Pausen.",
    },
    "now-playing": {
      name: "Musiksteuerung",
      body: "Spiele, pausiere und überspringe deine Musik auf Heute und während des Trainings, mit dem Song und der App, die ihn spielt. Du kannst sie in den Einstellungen ausschalten.",
      note: "iPhone: nur Apple Music, weil Apple Apps keine anderen Musik-Apps steuern lässt.",
    },
  },
  connectionGroups: {
    health: "Gesundheits-Apps",
    watches: "Uhren und Puls",
    bluetooth: "Bluetooth-Geräte (Labs)",
    services: "Fitnessdienste (kostenloses Konto nötig)",
    music: "Musik und Lautsprecher",
    ai: "KI-Assistenten",
    other: "Kalender und andere Apps",
  },
  connections: {
    "health-connect": {
      does: "Gewicht, Körperfett, Schlaf, HRV, Puls, Schritte und Ernährung rein; beendete Trainings raus; eingeschaltet auch Trainings aus anderen Apps rein",
    },
    "apple-health": {
      does: "Gewicht, Körperfett, Schlaf, HRV, Puls, Schritte, Ernährung, Größe, Alter und Geschlecht rein; beendete Trainings raus; eingeschaltet auch Trainings aus anderen Apps rein",
    },
    "samsung-health": { does: "Seine Werte, sobald du sie mit Health Connect teilst" },
    "health-devices": {
      name: "Fitbit, Garmin Connect, smarte Waagen, Hume Body Pod",
      does: "Alles, was sie in die Gesundheits-App deines Handys schreiben",
    },
    "wear-os": {
      name: "Wear-OS-Uhren",
      does: "Das Training am Handgelenk, Puls, Satz eintragen und +30 s, Momente bei Bestleistung und Training fertig",
    },
    "apple-watch": { does: "Das Training am Handgelenk, Puls, Satz eintragen und +30 s, Momente bei Bestleistung und Training fertig" },
    garmin: { name: "Garmin-Uhren (Connect IQ)", does: "Das Training am Handgelenk mit der Liftsmith-Uhren-App, inklusive Feier-Momente" },
    "hr-strap": {
      name: "Bluetooth-Brustgurte",
      does: "Live-Puls bei Sätzen und Pausen (jeder Gurt oder jedes Armband, das Standard-Bluetooth-Herzfrequenz teilt)",
    },
    scale: {
      name: "Bluetooth-Waagen",
      does: "Gewicht und Körperfett bei der Wiegung (Waagen, die den Standarddienst Weight Scale oder Body Composition teilen)",
      link: "Kompatible Waagen",
    },
    machines: {
      name: "Bluetooth-Fitnessgeräte",
      does: "Zeit, Strecke und Leistung von Rädern, Rudergeräten, Laufbändern und Crosstrainern, die den Standarddienst Fitness Machine teilen",
    },
    oura: { does: "Schlaf, HRV, Ruhepuls und Schritte rein" },
    strava: { does: "Jedes beendete Training wird auf Strava gepostet" },
    "garmin-connect": {
      does: "Schlaf, HRV, Ruhepuls, Schritte und Wiegungen der Index-Waage rein, dazu Läufe, Radfahrten und Ruder-Einheiten als Cardio-Trainings",
    },
    whoop: { does: "Schlaf, Erholung, HRV und Ruhepuls rein" },
    withings: { does: "Gewicht, Körperfett, Schlaf und Schritte rein" },
    polar: { does: "Nightly Recharge, HRV und Schlaf rein" },
    concept2: { does: "RowErg-, SkiErg- und BikeErg-Einheiten als Cardio-Trainings rein" },
    "music-apps": {
      name: "Spotify, YouTube Music und andere Musik-Apps",
      does: "Abspielen, pausieren und überspringen auf Heute und im Training, mit dem Songtitel",
    },
    "apple-music": { does: "Abspielen, pausieren und überspringen auf Heute und im Training, mit dem Songtitel" },
    sonos: { does: "Abspielen, Pause, Überspringen und Lautstärke aus dem Training; die Musik folgt Sätzen und Pausen" },
    calendar: {
      name: "Handykalender (Google, iCloud, Outlook)",
      does: "Trainingstage in deinem Kalender und Trainings, die um belegte Zeiten herum passen",
    },
    ics: { name: "Jeder Kalender (.ics-Datei)", does: "Trainingstage als Kalenderdatei" },
    import: { does: "Dein Trainingsverlauf, importiert aus ihrer Exportdatei", link: "So wechselst du" },
    claude: {
      name: "Claude (Web, Desktop und Handy)",
      does: "Liest dein Training, um deine Fragen dazu zu beantworten; nur lesend, und du bestimmst, was er sieht",
    },
  },
};
