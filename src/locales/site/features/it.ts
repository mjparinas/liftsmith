import type { FeaturesText } from "./types";

// The features page in Italian (tu). English is src/content/features.ts plus en.ts; keep the same ids and {placeholders}.
// Fixed terms as in the app: Registra serie, prontezza, scarico, mappa del recupero, riposo, palestra.

export const it: FeaturesText = {
  chrome: {
    title: "Funzioni di {name} e compatibilità",
    description:
      "Tutte le funzioni di {name}, quali sono gratis, le più nuove e una tabella di orologi, app di salute, bilance e servizi con cui funziona su Android, iPhone e web.",
    crumb: "Funzioni",
    h1: "Tutte le funzioni di {name}",
    intro:
      "Tutte le {count} funzioni, quali sono gratis, cosa funziona con cosa e le novità. Quasi tutto è gratis; guarda i {pricing} per sapere cosa aggiunge Pro.",
    pricing: "prezzi",
    onThisPage: "In questa pagina",
    newestNav: "Novità",
    worksWithNav: "Compatibilità",
    newestH: "Le funzioni più nuove",
    newestIntro: "Aggiunte di recente, per categoria. Ogni modifica, correzioni comprese, è in {whatsNew}.",
    whatsNew: "Novità",
    midTitle: "Provalo tu stesso",
    midBody: "Gratis e senza account. Il tuo primo allenamento è pronto in meno di un minuto.",
    midButton: "Inizia gratis",
    worksH: "Con cosa funziona {name}",
    worksIntro:
      "App, orologi e dispositivi, e dove funziona ciascuno. «Tramite Salute» significa che arriva a {name} tramite Health Connect su Android o Apple Salute su iPhone. «Chrome» indica la web app in Chrome, che ha il Web Bluetooth.",
    tableLabel: "Tabella di compatibilità",
    cols: { connection: "Connessione", does: "Cosa fa", android: "Android", iphone: "iPhone", web: "Web", plan: "Piano" },
    footnote:
      "«In arrivo» significa che è pronto e aspetta la sua scheda nello store. «In valutazione» significa che ci stiamo lavorando ma non possiamo ancora prometterlo, perché dipende dall’approvazione dell’altra azienda. I servizi fitness si collegano con un account {name} gratuito. I Labs sono esperimenti di Pro che attivi in Impostazioni › Labs. I nomi dei prodotti sono marchi dei rispettivi proprietari.",
    endTitle: "Inizia gratis, senza account",
    endBody: "Il tuo primo allenamento è pronto in meno di un minuto. Niente pubblicità, mai.",
    filterAll: "Tutte",
    searchPlaceholder: "Filtra funzioni…",
    searchLabel: "Filtra funzioni",
    clearFilter: "Azzera filtro",
    showingCount: "{shown} di {total}",
    noMatches: "Nessuna funzione corrisponde a questo filtro.",
    suggestIt: "Proponila nella community",
    jumpTable: "Con cosa funziona",
    screenAlt: "Schermata {title} in {name}",
    heroShotAlt: "Schermate di allenamento, oggi e recupero muscolare 3D in {name}",
  },
  tiers: { free: "Gratis", pro: "Pro", both: "Gratis + Pro", lab: "Labs (Pro)" },
  where: { all: "Android, iPhone e web", phones: "App Android e iPhone" },
  support: { yes: "Sì", no: "No", soon: "In arrivo", investigating: "In valutazione", chrome: "Chrome", health: "Tramite Salute" },
  groups: {
    plan: {
      title: "Un piano che si adatta",
      intro: "L’allenamento di oggi nasce dalla tua palestra, dal tuo recupero e dal tuo blocco di allenamento, e ogni numero dice perché.",
    },
    workout: { title: "L’allenamento", intro: "Un tocco registra una serie come previsto. Tutto il resto aspetta il riposo." },
    progress: { title: "Progressi e coaching", intro: "Prima cosa fare dopo. I numeri compaiono quando puoi agire su di essi." },
    body: {
      title: "Corpo e salute",
      intro: "Peso, massa grassa e dati di salute arrivano da soli dove possibile, e diventano consigli.",
    },
    programs: {
      title: "Programmi, routine ed esercizi",
      intro: "Segui un programma classico, crea le tue routine o lascia pianificare l’app. Tutto da un’unica libreria.",
    },
    gyms: { title: "Palestre e attrezzatura", intro: "Ogni piano parte dall’attrezzatura che hai davvero." },
    friends: { title: "Amici e condivisione", intro: "Allenati con le persone, non per un pubblico. Amici è gratis." },
    coaches: { title: "Per i coach", intro: "Essere cliente di qualcuno è gratis per tutti." },
    fun: { title: "Ricompense", intro: "Un po’ di divertimento che non intralcia mai una serie." },
    phone: { title: "Sul telefono e al polso", intro: "Liftsmith sfrutta il meglio di ogni telefono." },
    data: { title: "I tuoi dati", intro: "Funziona offline, senza account, e i tuoi dati restano tuoi." },
    access: {
      title: "Aspetto, comodità e lingue",
      intro: "Comodo per tutti, con una mano in palestra o su un grande schermo a casa.",
    },
    labs: {
      title: "Labs",
      intro: "Esperimenti che chi ha Pro può attivare in Impostazioni › Labs. Possono cambiare o sparire.",
    },
  },
  features: {
    "today-swap-exclude": {
      name: "Sostituzioni prima di iniziare ed esercizi esclusi",
      body: "Tocca qualsiasi esercizio pianificato in Oggi prima di iniziare per vedere la guida 3D, sostituirlo subito o escludere un esercizio così che il piano adattivo e i suggerimenti non lo propongano più. Le nuove varianti stimano anche il carico iniziale dagli esercizi simili già registrati.",
    },
    "gym-widgets": {
      name: "Widget per il sito della tua palestra",
      body: "Le palestre ufficiali mostrano l’orario dei corsi, l’attrezzatura o un badge Trovaci su Liftsmith sul proprio sito con una riga di codice. Si aggiornano da soli, nella lingua e nell’aspetto scelti, e portano alla pagina della palestra.",
      note: "Nessuno script, cookie o tracciamento sul sito della palestra.",
    },
    "gym-insights": {
      name: "Dati per i titolari di palestre",
      body: "Titolari e staff delle palestre ufficiali vedono quanti atleti si sono allenati lì nelle ultime quattro settimane, gli orari pieni e tranquilli, l'attrezzatura usata e i problemi aperti, con un passo successivo.",
      note: "Solo totali e quote, dagli atleti che contano le visite, e solo quando se ne sono allenati lì almeno cinque.",
    },
    adaptive: {
      name: "Allenamenti adattivi ogni giorno",
      body: "Sceglie esercizi che la tua palestra permette e per cui i tuoi muscoli sono pronti, poi fissa ogni peso e ripetizione in base ai tuoi ultimi allenamenti.",
      proPart: "Senza Pro hai un allenamento adattivo a settimana accanto al programma gratuito; Pro pianifica ogni giorno.",
    },
    "mid-workout-adjust": {
      name: "Serie che si adattano a metà allenamento",
      body: "Le serie successive dello stesso esercizio — e il prossimo — si adeguano a come sta andando questa sessione: uno scatto più leggero dopo un grosso mancato o uno sforzo duro, una rip. o più carico se c’era margine, sempre con un breve perché sotto il target. Nessun tocco in più durante una serie.",
    },
    "auto-supersets": {
      name: "Superserie automatiche",
      body: "Attiva le superserie e il piano adattivo abbina esercizi che non usano gli stessi muscoli, come una spinta e un rematore, con un recupero più breve dopo ogni giro, così nel tuo tempo ci sta di più. Squat e stacchi pesanti restano da soli, e puoi anche togliere le serie di riscaldamento.",
    },
    "pick-weights": {
      name: "Impara gli esercizi che ti piacciono",
      body: "Gli esercizi più popolari vengono scelti più spesso. Metti una stella a un esercizio e uscirà molto di più; sostituiscilo e uscirà meno, per qualche mese.",
    },
    splits: {
      name: "Split adattivi",
      body: "Spinta, tirata e gambe o parte alta e bassa, comunque adattati al tuo recupero ogni giorno.",
    },
    readiness: {
      name: "La scelta di oggi",
      body: "Spingi, come previsto o vai leggero, in base a recupero, ripetizioni mancate e a quanto ti sono sembrate dure le ultime serie. Puoi sempre cambiarla.",
    },
    "health-readiness": {
      name: "Sonno e HRV spostano la scelta",
      body: "Sonno, variabilità della frequenza cardiaca, battito a riposo e frequenza respiratoria dall’app di salute del telefono spostano la scelta di oggi in su o in giù.",
    },
    blocks: {
      name: "Blocchi di allenamento e scarichi",
      body: "Blocchi di quattro settimane con un obiettivo di ripetizioni di riserva che portano a una settimana più leggera, così continui a progredire senza esaurirti.",
    },
    why: {
      name: "Ogni consiglio dice perché",
      body: "Ogni esercizio, numero di serie, obiettivo di ripetizioni e peso ha un breve motivo, mostrato sullo schermo, mai nascosto dietro un tocco.",
    },
    "short-on-time": {
      name: "Poco tempo",
      body: "Di’ all’allenamento che hai meno tempo e taglia ciò che conta meno.",
      proPart: "Aggirare una panca o un rack occupato da qualcun altro è Pro.",
    },
    injury: {
      name: "Modalità infortunio",
      body: "Dille cosa fa male: lascia fuori ciò che lo peggiorerebbe, ti avvisa degli esercizi a rischio e segue un livello di dolore da 0 a 10 nel tempo.",
    },
    "rehab-done": {
      name: "La riabilitazione del fisioterapista, fatta",
      body: "Un programma del tuo fisioterapista ti aspetta in Oggi: lo salvi con un tocco e registra l’infortunio per cui è pensato. Segue le volte a settimana richieste, compare nei giorni di riposo e chiede del dolore solo per quell’infortunio.",
      note: "I promemoria di riabilitazione e la notifica di un nuovo programma sono su Android e iPhone.",
    },
    "rehab-self": {
      name: "Riabilitazione leggera senza fisioterapista",
      body: "Hai registrato un infortunio e non hai un fisioterapista? Infortuni e una nota del coach offrono una breve routine a corpo libero da fare a casa. È un punto di partenza, non una cura.",
    },
    "rehab-end": {
      name: "Quando il fisioterapista ritira un programma",
      body: "Se il tuo fisioterapista ritira un programma, Oggi ti chiede di fermarlo o di continuarlo per conto tuo. Fermarlo toglie la routine e i suoi promemoria.",
    },
    cycle: { name: "Prontezza secondo il ciclo", body: "Se vuoi, registra il tuo ciclo e la scelta di oggi ne tiene conto." },
    pregnancy: {
      name: "Modalità gravidanza e post-parto",
      body: "Digli che sei incinta o che hai avuto il tuo bambino e ogni allenamento si adatta alla settimana: carichi più leggeri, nessuna serie al limite, niente supina a fine gravidanza e un ritorno graduale di circa 16 settimane dopo il parto.",
    },
    "goal-planner": {
      name: "Pianificatore di obiettivi",
      body: "Scegli un esercizio e un obiettivo: calcola una data realistica e la strada per arrivarci.",
    },
    logger: {
      name: "Registra una serie con un tocco",
      body: "La serie successiva è sempre già compilata. Pulsanti che si ripetono tenendoli premuti cambiano peso e ripetizioni; scrivere è solo un ripiego.",
    },
    "rest-timer": {
      name: "Timer di riposo sulla schermata di blocco",
      body: "Parte da solo dopo ogni serie e fa il conto alla rovescia sulla schermata di blocco con la serie successiva, i dischi, il battito e i pulsanti Registra serie e +30 s che funzionano ad app chiusa. Fine lascia una breve scheda Allenamento finito con tempo, serie e volume. Una vibrazione leggera 10 secondi prima della fine ti dà il tempo di prepararti, sul telefono e sull’orologio.",
      note: "Android: una notifica fissa, un Live Update su Android 16 (progresso in un segmento per esercizio) e la Now Bar di Samsung. iPhone: una Live Activity sulla schermata di blocco e nella Dynamic Island, con Registra serie sul posto su iOS 17+. Web: una notifica mentre la pagina è aperta.",
    },
    plates: {
      name: "Calcolo dei dischi",
      body: "Mostra quali dischi vanno su ogni lato, calcolati con i dischi della tua palestra, ogni misura nel suo colore.",
    },
    bumperPlates: {
      name: "Dischi bumper",
      body: "Indica che la tua palestra ha dischi bumper e sul bilanciere, nel disegno dei dischi e nella figura 3D hanno tutti la stessa misura nei colori olimpici, più spessi quando pesano di più.",
    },
    warmups: {
      name: "Serie di riscaldamento",
      body: "Serie di avvicinamento calcolate per ogni esercizio pesante, così arrivi pronto al tuo peso di lavoro.",
    },
    demos: {
      name: "Dimostrazioni degli esercizi in 3D",
      body: "Ogni esercizio ha una figura 3D che mostra il movimento con la sua attrezzatura, con i passi di preparazione e i consigli.",
    },
    "form-mistakes": {
      name: "Errori comuni e come correggerli",
      body: "Ogni esercizio e allungamento mostra i suoi due o tre errori tecnici più comuni accanto alla figura 3D, ognuno con la correzione e il perché conta, e il timer di recupero te ne mostra uno per la prossima serie. Funziona offline.",
    },
    "set-types": { name: "Drop set e rest-pause", body: "Aggiungi un drop set o una serie rest-pause tra le serie." },
    "timed-sets": {
      name: "Timer per tenute, trasporti e cardio",
      body: "Gli esercizi a tempo come plank, trasporti, sospensioni e cardio hanno un timer di serie, anche sulla schermata di blocco e sugli orologi.",
    },
    "each-side": {
      name: "Per lato e per mano",
      body: "Gli esercizi fatti un lato alla volta lo indicano, e il peso dei manubri è mostrato per mano.",
    },
    swaps: {
      name: "Sostituisci esercizi",
      body: "Sostituisci qualsiasi esercizio con uno che lavora gli stessi muscoli con quello che ha la tua palestra.",
    },
    "heart-rate": {
      name: "Battito in tempo reale",
      body: "Collega una fascia cardio Bluetooth o il tuo orologio e vedi il battito in ogni serie e in ogni riposo.",
      note: "Web: solo Chrome.",
    },
    breathing: {
      name: "Respirazione quadrata",
      body: "Una guida al respiro in Strumenti, con respirazione quadrata, preset o il tuo schema.",
    },

    "voice-coach": {
      name: "Coach vocale",
      body: "Parla durante l’allenamento, per esempio quando finisce il riposo, così non devi guardare il telefono.",
      note: "Android avvisa della fine del riposo anche a schermo bloccato; iPhone e web finché l’app è aperta.",
    },
    "voice-amy": {
      name: "Voce Amy",
      body: "Una voce inglese chiara inclusa nell’app per il coach vocale. Scegli Amy o la sintesi del telefono in Impostazioni › Allenamento; Amy torna alla voce del telefono se non si carica.",
    },
    stretching: {
      name: "Stretching",
      body: "61 allungamenti con dimostrazioni in 3D: un riscaldamento facoltativo prima, un defaticamento dopo o una routine di stretching in qualsiasi giorno. Qualche secondo per metterti in posizione prima di ogni allungamento e di ogni lato, e lo schermo resta acceso.",
    },
    "workout-parts": {
      name: "Allenamenti in parti",
      body: "Un allenamento può fare riscaldamento, pesi e defaticamento in ordine, con Salta tra una parte e l’altra. La schermata di blocco e l’orologio mostrano la parte in corso, la cronologia mostra ogni parte e i giorni di stretching da 10 minuti in su mantengono la serie. Le routine possono avere il proprio riscaldamento e defaticamento, anche nei link condivisi e da parte del tuo coach. Le note del coach leggono ogni parte: il dolore dopo la riabilitazione che cala o sale, e un battito che resta alto nel defaticamento. La riabilitazione del tuo fisioterapista può stare accanto ai pesi nello stesso allenamento nei giorni in cui tocca, e il cardio può seguire i pesi, con macchina e minuti scelti con un tocco.",
    },
    "workout-length": {
      name: "La durata copre tutte le parti",
      body: "Il cursore della durata su Oggi imposta l’intero allenamento. Riscaldamento, cardio, riabilitazione o defaticamento prendono i loro minuti dai pesi, e una barra sottile sotto il cursore mostra dove va il tempo. I pesi restano almeno 15 minuti: prima si accorcia il cardio, con una riga che spiega perché. In un giorno di cardio e stretching, disattiva i pesi e il cardio prende il loro tempo.",
    },
    notes: {
      name: "Note del coach",
      body: "Segnala fatica che si accumula, un esercizio fermo, un muscolo con poche serie, un obiettivo settimanale a rischio o massa grassa in aumento, ognuno con una cosa da fare, spesso con un solo tocco.",
    },
    plateau: {
      name: "Detective degli stalli",
      body: "Quando un esercizio si blocca, indica la causa probabile e una soluzione di tre settimane con un tocco, poi ti dice se ha funzionato.",
    },
    "recovery-map": {
      name: "Mappa del recupero",
      body: "I tuoi muscoli si illuminano su una figura 3D in base a quanto sono recuperati. Toccane uno per vedere cosa significa per oggi.",
    },
    "advanced-stats": {
      name: "Statistiche avanzate",
      body: "Serie settimanali per muscolo rispetto all’obiettivo, andamento del massimale e la direzione di ogni esercizio.",
    },
    bests: {
      name: "Record personali e cronologia",
      body: "Ogni record, massimale stimato, Forge Score e allenamento passato, senza limiti di cronologia.",
    },
    "forge-score": {
      name: "Forge Score",
      body: "Un numero di forza relativa dai tuoi massimali stimati (50 è tipico per la tua taglia). Squat, panca, stacco e lento usano l’atleta Liftsmith di mezzo nel tuo sesso e gruppo di peso quando ci sono abbastanza persone. Una riga Alza indica l’esercizio in ritardo, e puoi condividere il numero.",
    },

    "calendar-history": {
      name: "Calendario degli allenamenti",
      body: "Un calendario mensile degli allenamenti passati in Progressi, con il nome di ogni giorno.",
    },
    "edit-history": {
      name: "Modifica e ripeti gli allenamenti passati",
      body: "Correggi una serie, aggiungi una nota, dai un nome a un allenamento o ripetilo, e ogni esercizio ha la sua pagina con la sua cronologia. Eliminane uno con Annulla e tutte le statistiche vengono ricalcolate.",
    },
    "exercise-stats": {
      name: "Statistiche di ogni esercizio",
      body: "Tocca un esercizio della libreria per vedere le tue serie, il peso totale sollevato, il massimale stimato e il confronto con persone allenate del tuo peso, età e sesso secondo standard di forza pubblicati.",
      proPart:
        "Le statistiche avanzate di Pro aggiungono i grafici, da una settimana a tutto lo storico: tocca una sessione per il suo valore, con i record segnati.",
    },
    "log-past": {
      name: "Registra un allenamento passato",
      body: "Hai dimenticato il telefono? Registra l’allenamento dopo e conta come tutti gli altri.",
    },
    recap: { name: "Riepilogo mensile", body: "Un breve sguardo al tuo mese, pronto da condividere." },
    forged: {
      name: "Forged year story",
      body: "From 26 December through mid-January, your year in lifting unfolds page by page: workouts, volume, personal bests and how you trained. Share story cards or a link. Pick a New Year challenge (4, 8 or 12 workouts by 31 January) and earn the badge when you finish.",
    },
    anniversary: {
      name: "Il tuo anniversario di allenamento",
      body: "Ogni anno, nel giorno del tuo primo allenamento, Oggi mette il giorno uno accanto a oggi: allenamenti, serie, peso totale e l’esercizio cresciuto di più, con una card da condividere. Resta per una settimana.",
    },
    milestones: {
      name: "I traguardi hanno il loro momento",
      body: "Il primo allenamento, il 10º, il 25º, il 50º e oltre, un disco in più per lato, un sollevamento pari al tuo peso corporeo e uno scarico, un blocco o un programma conclusi: ognuno viene nominato sul momento e a fine allenamento, con quello che viene dopo. La modalità essenziale mantiene le schede e toglie solo il movimento.",
    },
    body: {
      name: "Peso, massa grassa e foto",
      body: "Registra peso e massa grassa, o lasciali arrivare dalla bilancia tramite l’app di salute del telefono, e tieni le foto dei progressi sul telefono.",
    },
    "photo-compare": {
      name: "Foto dei progressi che si allineano",
      body: "La fotocamera mostra l’ultima foto come un contorno tenue a cui allinearti, con l’autoscatto per allontanarti. Confronta due date qualsiasi con il cursore o affiancate, ognuna con il tuo peso di quel giorno. Le foto restano sul telefono; un file di backup può portarle su uno nuovo.",
    },
    measurements: {
      name: "Misure con il metro",
      body: "Nove punti in centimetri o pollici. Un girovita che cresce o cala diventa una nota del coach quando manca la massa grassa.",
    },
    "body-figure": {
      name: "Una figura 3D con la tua forma",
      body: "Attivala e le figure in Salute, nella mappa del recupero e nelle dimostrazioni prendono la tua corporatura da altezza, peso, grasso corporeo e circonferenze.",
    },
    "health-twin": {
      name: "Gemello della salute ed età fitness",
      body: "Sonno, HRV, battito a riposo, passi, frequenza respiratoria e VO₂ max in un unico posto, con il tuo andamento e un’età fitness dal tuo VO₂ max.",
      note: "I dati di salute arrivano da Health Connect su Android e da Apple Salute su iPhone. La web app mostra peso, massa grassa, IMC e calorie.",
    },
    "fitness-tests": {
      name: "Test di forma fisica",
      body: "Sospensione alla sbarra, equilibrio su una gamba e alzate dalla sedia in 30 secondi, ciascuno con timer, un intervallo tipico e cosa aiuta.",
    },
    food: {
      name: "Note del coach dalla tua app di alimentazione",
      body: "Calorie, proteine, carboidrati e grassi registrati in un’app di alimentazione arrivano a Liftsmith tramite l’app di salute del telefono e diventano note come «poche proteine tre giorni di fila», giudicate su un unico insieme di obiettivi per il tuo traguardo. Conta anche registrare solo le proteine. L’app non registra il cibo.",
    },
    "measured-maintenance": {
      name: "Mantenimento misurato su quello che mangi",
      body: "Due settimane di pasti e pesate misurano le tue vere calorie giornaliere, che poi usano Macro, il TDEE e le tue note sull’alimentazione. Una scheda Alimentazione in Corpo mostra la tua settimana rispetto ai tuoi obiettivi.",
      note: "Sotto i 18 anni solo consigli sulle proteine: nessun obiettivo di perdita di grasso e nessuna nota sulle calorie.",
    },
    "your-stats": {
      name: "I tuoi dati",
      body: "Un solo posto per sesso, età e altezza che ogni strumento legge, compilato da Apple Salute su iPhone.",
    },
    "fixed-programs": {
      name: "Programmi classici",
      body: "5×5 classico, 3×5 per principianti, 5×5 con braccia, 5×5 progressivo, progressione a livelli, onde sul massimale di allenamento, abilità a corpo libero e total body con manubri. Il programma gratuito si adatta alla tua palestra.",
    },
    routines: {
      name: "Le tue routine",
      body: "Crea routine dal catalogo esercizi, senza limiti di numero, e condividile con un link.",
    },
    "workout-generator": {
      name: "Generatore di allenamenti gratis sul sito",
      body: "Scegli attrezzatura, minuti e cosa allenare, e lo stesso motore scrive un allenamento con serie, ripetizioni, recupero e il perché di ogni esercizio. Ogni allenamento ha un suo link da condividere, e Inizia nell’app lo apre come routine.",
      note: "Inizia nell’app apre l’app Android; su iPhone e computer apre la web app.",
    },
    "earn-week-back": {
      name: "Recupera la settimana",
      body: "Hai mancato l’obiettivo settimanale? La serie non deve per forza azzerarsi: un allenamento oltre il tuo obiettivo la settimana dopo recupera la settimana persa. La settimana recuperata mantiene la serie ma non la allunga mai, vale una volta ogni quattro settimane e Oggi ti dice quanti allenamenti servono finché c’è tempo.",
    },
    "fresh-start": {
      name: "Ripartenze dopo una pausa",
      body: "Di ritorno dopo 10 giorni o più? Le note del coach ti dicono che si riparte da zero, e la prima settimana è più leggera da sola: una serie in meno per esercizio, ogni serie a 2 o più ripetizioni dal cedimento e carichi che risalgono in tre allenamenti. Dopo un mese sotto il tuo obiettivo settimanale, il primo del mese offre la stessa settimana leggera con un tocco.",
    },
    "usual-time": {
      name: "Promemoria all'ora di sempre",
      body: "I promemoria arrivano 30 minuti prima della tua ora di inizio abituale, imparata da quando ti alleni davvero nelle ultime otto settimane, giorno per giorno. Un orario pianificato o fissato vince comunque, e un interruttore in Impostazioni › Promemoria torna all'ora scelta.",
    },
    "just-one-lift": {
      name: "Solo 1 esercizio e spinte per la costanza",
      body: "Nei giorni con poca energia inizia con 1 esercizio (~10 min) per salvare la settimana e apri il resto in un tocco quando sei caldo. Fissa la prossima sessione nel riepilogo e ricevi promemoria per stelle di padronanza vicine e finestre di picco. Quando la settimana o la serie è a rischio, il promemoria stesso ha il pulsante Solo 1 esercizio.",
    },
    "plan-my-week": {
      name: "Pianifica la tua settimana",
      body: "Scegli in pochi tocchi i giorni in cui ti allenerai questa settimana, un orario per ciascuno e la palestra. In quei giorni il promemoria arriva all'ora scelta e ti ripete il tuo piano, e Oggi mostra la settimana con ciò che hai fatto.",
      note: "Promemoria push su Android e iPhone; sul web, l'email del lunedì ripete il piano.",
    },
    "routine-library": {
      name: "Libreria di routine",
      body: "Cerca le routine pubblicate da altri per obiettivo, parole e attrezzatura della tua palestra, salvane una con un tocco e valutala con le stelle. I modelli ufficiali di un giorno compaiono sotto Da Liftsmith. Pubblica la tua dal suo editor, con o senza il tuo nome, e avrà una sua pagina sul sito. Escono solo esercizi e serie, mai i tuoi carichi o le tue note.",
      note: "Per pubblicare servono un account e 18 anni. Chiunque può sfogliare.",
    },
    "official-plans": {
      name: "Libreria di piani ufficiali",
      body: "Circa duecento allenamenti e programmi di più settimane Liftsmith, ognuno con una breve descrizione e tag — anche giorni legati all’attrezzatura come trap bar, casa silenziosa e sessioni brevi. Filtra per glutei, petto, braccia e altro, metti Mi piace ai preferiti (restano in alto) e salva un giorno. Ordinati per esperienza, obiettivo e preferenze — i salvataggi aiutano Popolari e Per te. Circa trenta starter gratis; il resto è Pro. Quando un piano ha alcuni salvataggi, il conteggio può comparire sulla scheda e sulla pagina pubblica.",
      proPart: "Pro sblocca l’intero catalogo oltre i piani gratis.",
      note: "I programmi fissi classici con la loro progressione restano gratis in Programmi classici.",
    },
    "thirty-day": {
      name: "Sfide di 30 giorni",
      body: "Dodici sfide di 30 giorni, da squat, piegamenti e plank a trazioni e burpee, ognuna su tre livelli: un esercizio al giorno, un po’ di più ogni giorno, con un giorno di riposo ogni quattro. Oggi mostra il numero del giorno con un Fatto a un tocco, e un giorno saltato ti aspetta. Ogni sfida ha una pagina sul sito con un calendario da stampare.",
    },
    "printable-plans": {
      name: "Schede di allenamento da stampare",
      body: "Stampa qualsiasi programma o routine su una pagina: ogni allenamento con serie, ripetizioni e recupero, caselle per segnare a mano quattro sedute e un codice QR che lo apre nell'app. Ogni pagina programma del sito ha un PDF gratis in dieci lingue, e Stampa la routine nell'app aggiunge i carichi previsti per la prossima volta.",
      note: "Sul telefono, la finestra di stampa può anche salvarla in PDF.",
    },
    library: {
      name: "1.000 esercizi",
      body: "Forza, corpo libero, macchine, elastici, kettlebell e cardio, con ricerca, filtri per muscolo e un filtro per questa palestra. Il cardio registra tempo e distanza.",
    },
    remix: { name: "Link di allenamento", body: "Manda un allenamento a un amico come link che può fare da sé." },
    gyms: {
      name: "Le tue palestre e la loro attrezzatura",
      body: "Configura ogni palestra una volta: bilancieri, dischi, manubri e kettlebell come sono davvero, macchine e loro regolazioni.",
    },
    "gym-location": { name: "Palestra in base al luogo", body: "Sceglie la palestra giusta quando arrivi." },
    "gym-share": {
      name: "Condividi l’attrezzatura di una palestra",
      body: "Manda l’attrezzatura della tua palestra come link, così il tuo compagno di allenamento parte con la stessa.",
    },
    "gym-finder": {
      name: "Ricerca palestre e pagine delle palestre",
      body: "Trova palestre vicino a te su una mappa grande con ogni palestra su una scheda trasparente sopra, prima quelle ufficiali, ciascuna con la sua pagina: attrezzatura, orari, mappa e membri. I titolari possono rivendicare la loro palestra e aggiungere logo e foto. Manca una palestra? Aggiungila. I gestori vedono quanti atleti l’hanno aggiunta o hanno scansionato il poster, e cosa fare dopo. Le palestre ufficiali possono avere un club con classifica settimanale. Qualcosa non va in una pagina? Segnalalo e il nostro team lo corregge.",
    },
    "gym-amenities": {
      name: "Servizi e prezzi sulle pagine delle palestre",
      body: "I titolari indicano cosa c’è oltre agli attrezzi (docce, parcheggio, accesso 24/7, area donne e altro) e quanto costano ingresso giornaliero, settimanale o abbonamento.",
    },
    "gym-news": {
      name: "Annunci della tua palestra",
      body: "Le palestre ufficiali pubblicano orari delle feste, attrezzi nuovi o cambi di corso sulla loro pagina, e i membri del loro club ricevono una notifica.",
    },
    "gym-problems": {
      name: "Segnala attrezzi rotti",
      body: "Di’ alla tua palestra che una macchina è rotta o manca. Chi si allena lì riceve un piano che ne fa a meno, e il titolare lo vede con un pulsante Riparato.",
    },
    "gym-trainers": {
      name: "Trainer sulle pagine delle palestre",
      body: "I coach compaiono nelle palestre dove allenano i loro clienti, con una riga su di sé e un pulsante per allenarsi con loro. In una palestra ufficiale, il titolare li approva prima.",
    },
    "gym-staff": {
      name: "Account dello staff per le palestre",
      body: "Il titolare di una palestra ufficiale invita responsabili e reception con un link monouso. Ognuno usa il proprio account per tenere aggiornati la pagina, gli annunci e i problemi segnalati.",
    },
    "gym-classes": {
      name: "Orari dei corsi sulle pagine delle palestre",
      body: "Le palestre ufficiali pubblicano i corsi che tengono ogni settimana, con istruttore e sala, e segnano i giorni in cui un corso salta. Chi si allena lì vede la settimana sulla pagina della palestra nell'app e sul web, e aggiunge il prossimo corso al calendario con un tocco.",
    },
    "gym-chains": {
      name: "Tutte le sedi di una catena",
      body: "Le palestre di una catena mostrano il suo logo e portano a una pagina con tutte le sedi, nell'app prima le più vicine. Sul web ogni catena ha la sua pagina.",
      note: "Riconosciamo le catene dal marchio sulla mappa o da un nome condiviso da palestre in più città. Le palestre rivendicate mantengono il proprio logo.",
    },
    "gym-open-now": {
      name: "Aperto ora nella ricerca palestre",
      body: "Le palestre vicine dicono se sono aperte adesso e quando chiudono o riaprono, e un tocco su Aperto ora mostra solo quelle dove puoi entrare subito.",
      note: "Calcolato dagli orari di ogni palestra e dalla tua ora, per le palestre vicine.",
    },
    "gym-starter": {
      name: "Programmi per iniziare delle palestre",
      body: "Le palestre ufficiali suggeriscono un programma ai nuovi iscritti sulla loro pagina nell’app e sul web, salvabile con un tocco. Liftsmith mette i pesi di ciascuno.",
    },
    "buy-next": {
      name: "Cosa comprare dopo",
      body: "Per le palestre in casa: l’attrezzo che aprirebbe più esercizi.",
    },
    feed: {
      name: "Bacheca degli amici",
      body: "Segui persone e vedi i loro allenamenti, con mi piace, commenti, risposte e @menzioni, e scegli chi vede ognuno dei tuoi.",
    },
    cheers: {
      name: "In allenamento ora e incitamenti",
      body: "Vedi chi si sta allenando adesso e manda un incitamento che sale fluttuando sulla sua schermata di allenamento.",
    },
    "invite-friends": {
      name: "Invita amici, guadagna Pro",
      body: "Condividi il tuo link d’invito da Amici, alla fine di un allenamento o da qualsiasi scheda. Un amico che si iscrive con il link ti segue a sua volta e, quando finisce tre allenamenti, ricevete entrambi un mese di Pro. I tuoi inviti mostra a che punto è ciascuno.",
      note: "Fino a 12 mesi l’anno. Chi ha meno di 18 anni può invitare amici, ma la ricompensa non gli viene proposta.",
    },
    "check-in": {
      name: "Check-in in palestra",
      body: "Un tocco su Oggi avvisa gli amici che scegli che sei in palestra. Ricevono una notifica e un avviso nell'app finché non lo chiudono. Possono rispondere con un tocco (Sto arrivando, Dacci dentro!, La prossima volta) e ti arriva.",
      note: "Dai 18 anni in su. Le notifiche sono su Android e iPhone; l'app web mostra l'avviso quando è aperta.",
    },
    challenges: {
      name: "Sfide, club e classifiche",
      body: "Sfida un amico, entra in un club o nel gruppo della tua palestra con una classifica settimanale e affronta la sfida del mese con tutti.",
    },
    "club-chat": {
      name: "Chat del club e allenamenti di gruppo",
      body: "Parla con il tuo club tra un allenamento e l’altro, proponi un orario e un posto per allenarvi insieme e guarda chi c’è. Chi partecipa riceve un promemoria un’ora prima, e pubblicando l’allenamento dopo risulti allenato, con gli amici che erano con te taggati.",
      note: "Per chi ha almeno 18 anni. Le notifiche sono su Android e iPhone; l’app web mostra i nuovi messaggi mentre la chat è aperta.",
    },
    "chat-gifs": {
      name: "GIF in chat",
      body: "Cerca su Giphy e invia una GIF nella chat con il coach o nella chat del club. Chiunque nel thread può inviarne una; compaiono solo GIF classificate G o PG.",
      note: "La chat del club è per chi ha 18 anni o più. La chat con il coach funziona per coach e clienti collegati, inclusi i team scolastici.",
    },
    "coach-voice-messages": {
      name: "Messaggi vocali nella chat con il coach",
      body: "Tieni premuto il microfono accanto a Invia per registrare un breve messaggio vocale per il coach o il cliente, fino a un minuto. Rilascia per inviare; tocca play nel thread per ascoltare. La chat del club e della squadra restano testo per ora.",
      proPart: "Essere cliente è gratis; allenare clienti è Pro.",
      note: "Serve il microfono. I clip vocali restano tra te e quel coach o cliente collegato.",
    },

    "campus-clubs": {
      name: "Pro per chi guida un club attivo",
      body: "Guida un club in cui 5 o più membri, tu compreso, finiscono ciascuno un allenamento negli ultimi 14 giorni, e Pro è gratis per te finché resta così.",
      note: "Entrare nel club di qualcun altro non conta, e due club non si sommano.",
    },
    profiles: { name: "Profili pubblici", body: "Una pagina pubblica facoltativa con i tuoi migliori sollevamenti e allenamenti." },
    "tagline-gym": {
      name: "Motto e palestra abituale",
      body: "Aggiungi una breve frase sotto il tuo nome e scegli la tua palestra abituale dalla ricerca palestre, così gli amici sanno dove ti alleni. La vede chi vede i tuoi allenamenti, e compare sulla tua pagina pubblica.",
      note: "La palestra abituale è per chi ha almeno 18 anni.",
    },
    safety: {
      name: "Blocca, silenzia e segnala",
      body: "Blocca o silenzia chiunque e segnala un post, un commento o un profilo con un tocco sul motivo. Il nostro team controlla ogni segnalazione e può avvisare, sospendere o bandire.",
    },
    share: {
      name: "Card e link da condividere",
      body: "Condividi un allenamento, un nuovo record o un traguardo come immagine, o come link pubblico con anteprima. Un nuovo record si illumina d’oro e si condivide subito dal recupero.",
    },
    "screenshot-share": {
      name: "Card quando fai uno screenshot",
      body: "Fai uno screenshot e compare un foglio con le card del tuo allenamento: l’ultimo mese, tre mesi, sei mesi, l’anno o da sempre, come totali, come divisione delle serie o come migliori alzate. Scorrile, nascondi i pesi con l’occhio e condividile con il tuo link d’invito stampato sulla card. Le stesse card sono in Condividi il mio allenamento, in Progressi. Ogni link che condividi ora porta il tuo invito, in un link che lo dice.",
      note: "Gli screenshot lo aprono su Android 14 e successivi e su iPhone, e si può disattivare. Altrove, aprilo da Progressi. Chi ha meno di 18 anni condivide senza link d’invito.",
    },
    "share-stats": {
      name: "Condividi ogni record o massimale",
      body: "Un piccolo pulsante di condivisione è accanto ai tuoi massimali stimati, alla tua serie più pesante, a ogni record per numero di ripetizioni e ai tuoi record recenti. Un tocco crea una scheda con quel numero, il logo di Liftsmith e il sito, con lo stile dell’app, pronta da pubblicare o salvare.",
    },
    coaching: {
      name: "Segui i clienti",
      body: "Collega i clienti, vedi i loro risultati e assegna loro routine, sul telefono o su un grande schermo.",
    },
    "coach-chat": {
      name: "Chat, avvisi e dati corporei",
      body: "Scrivi a ogni cliente, ricevi una notifica quando si allena o non si allena da una settimana, e vedi pesate, circonferenze e una figura 3D modellata su di lui quando sceglie di condividerle.",
      note: "Le notifiche sono su Android e iPhone. L'app web mostra i nuovi messaggi quando è aperta.",
    },
    physio: {
      name: "Per fisioterapisti e riabilitazione",
      body: "Assegna programmi di riabilitazione leggeri con le volte a settimana, guarda quanto spesso i clienti li seguono e vedi dolore e infortuni che scelgono di condividere, esercizio per esercizio, con una notifica quando il dolore è alto.",
      note: "Liftsmith mostra ciò che i clienti registrano. Non fa diagnosi né cure.",
    },
    "rehab-phases": {
      name: "Protocolli di riabilitazione a fasi, guidati dal dolore",
      body: "Ogni programma di riabilitazione ha tre fasi, dal calmare la zona al pieno uso. Una semplice regola del dolore legge le valutazioni dopo ogni esercizio e il giorno dopo, dice quando un cliente è pronto per la fase successiva o deve tornare indietro, e il fisioterapista la invia con un tocco.",
      note: "I clienti lo seguono gratis. Liftsmith mostra ciò che registrano i clienti. Non fa diagnosi e non cura nulla.",
    },
    "rehab-shape": {
      name: "Dai forma a una routine di riabilitazione",
      body: "I fisioterapisti fissano le ripetizioni o i secondi di ogni esercizio di una routine di riabilitazione e aggiungono un breve spunto, nell’editor delle routine. I clienti la seguono così com’è scritta.",
      note: "I clienti lo seguono gratis. Liftsmith mostra ciò che registrano i clienti. Non fa diagnosi e non cura nulla.",
    },
    "coach-nutrition": {
      name: "Obiettivi nutrizionali per i clienti",
      body: "Fissa calorie, proteine, carboidrati e grassi giornalieri di ogni cliente, con calorie diverse nei giorni di riposo se vuoi, compilati con i suoi dati in un tocco. Le note del coach confrontano la sua settimana con questi obiettivi, e vedi come mangia quando lo condivide.",
    },
    "school-teams": {
      name: "Gratis per le squadre delle superiori",
      body: "Gli allenatori delle superiori che confermano un’email scolastica hanno Pro gratis, come gli atleti dai 13 ai 18 anni delle loro squadre, con una classifica settimanale della squadra. Massa grassa e profili pubblici restano disattivati per i minori di 18 anni.",
    },
    "my-team": {
      name: "La mia squadra per atleti scolastici",
      body: "Un atleta di una squadra scolastica apre Coaching sulla casa della sua squadra: la squadra e il coach, i programmi assegnati con Segui, una chat di squadra con il coach, una chat con il coach e la settimana della squadra. Un coach può aggiungere a una squadra gli atleti arrivati con il suo invito; ognuno indica l’età e accetta prima.",
    },
    "team-session": {
      name: "Sessioni di squadra su un tablet",
      body: "Un allenatore scolastico guida un allenamento per tutta la squadra da un tablet: ogni atleta tocca il proprio nome e registra le sue serie, con il peso da dove aveva lasciato, e il tabellone mostra chi non ha iniziato. Alla fine, le serie di ognuno vengono salvate nel suo account. Funziona senza campo.",
    },
    "coach-checkins": {
      name: "Moduli di check-in e questionari",
      body: "Invia ai clienti un check-in settimanale, un questionario iniziale o un tuo modulo, una volta o ogni settimana. Rispondono con pochi tocchi, e un punteggio basso o una risposta in ritardo finisce in cima al loro report.",
    },
    "coach-checkin-trends": {
      name: "Check-in dei progressi con peso, foto e andamento",
      body: "Aggiungi domande sul peso corporeo e con foto a qualsiasi modulo, e invialo ogni settimana, ogni 2 o ogni 4 settimane. Il peso parte dall'ultima pesata del cliente, le foto arrivano solo a te e l'andamento di ogni risposta compare nel suo report. Ai minori di 18 anni non si chiedono mai foto.",
    },
    "coach-form-videos": {
      name: "Video della tecnica con note nel video",
      body: "I clienti riprendono una serie nell'app e te la inviano. Guardala al rallentatore, fissa note nei momenti esatti e rispondono sulle stesse note. La vedete solo voi due; i minori di 18 anni non possono inviarne.",
      note: "Inviare un video è gratis per i clienti. Android, iPhone e web.",
    },
    "coach-roles": {
      name: "Per personal trainer e coach",
      body: "Indica se sei personal trainer, coach sportivo o fisioterapista. I clienti vedono la parola giusta e compaiono solo gli strumenti di quel ruolo; i messaggi restano per tutti.",
    },
    "coach-booking": {
      name: "Prenotazione e calendario delle sessioni",
      body: "Apri gli orari liberi, una volta o ogni settimana, e i clienti li prenotano nell'app, oppure prenotali tu. La tua agenda è un calendario mensile: tocca un giorno per vedere chi ha prenotato e cosa è ancora libero. Entrambi ricevono una notifica, una sessione del giorno dopo compare in Oggi e finisce nel calendario con un tocco.",
    },
    "coach-payments": {
      name: "Pagamenti dei clienti con Stripe",
      body: "Collega il tuo account Stripe e imposta il prezzo di ogni cliente, a sessione o mensile. Pagano sulla pagina sicura di Stripe, il denaro arriva direttamente a te e un pagamento mensile non riuscito compare in cima al loro report.",
    },
    "coach-sharing": {
      name: "I clienti scelgono cosa vede il coach",
      body: "L'allenamento è sempre condiviso. Frequenza cardiaca, note di allenamento, forma e recupero, dati corporei, dolore e infortuni, e ciclo sono ciascuno un interruttore che il cliente attiva per ogni coach, al consenso o in qualsiasi momento. Foto e palestre non escono mai.",
      proPart: "Essere cliente è gratis; seguire clienti è Pro.",
    },
    "coach-chat-dock": {
      name: "Dock della chat, stati e sticker",
      body: "Sul computer la chat con il coach sta in un dock in basso a destra, come un messenger: tutte le persone a cui scrivere, fino a due finestre che si chiudono a scomparsa, un suono e un contatore nella scheda quando arriva un messaggio. Entrambi impostano uno stato (online, con un cliente, in allenamento, assente, non disturbare, in vacanza o apparire offline), vedono quando l'altro scrive e quando ha visto il messaggio, e inviano emoji e sticker da palestra, anche sul telefono.",
      proPart: "Essere cliente è gratis; seguire clienti è Pro.",
    },
    "coach-programs": {
      name: "Programmi dei coach",
      body: "Coach e personal trainer trasformano le loro routine in un programma, con livello, obiettivo e numero di settimane, gratuito o a pagamento, e ne condividono il link. Salvi i suoi giorni nelle tue routine con un tocco e la tua progressione sceglie i carichi. I programmi a pagamento pagano il coach tramite il suo account Stripe. Una vista settimana mette ogni routine nei suoi giorni con i riposi, una vista mese mostra come procede e Organizza da solo distribuisce le routine per te.",
      note: "I programmi a pagamento si acquistano sul sito; le app per Android e iPhone mostrano quelli gratuiti e quelli che hai.",
      proPart: "Ottenere programmi è gratis; crearli fa parte del coaching, che è Pro.",
    },
    "program-phases": {
      name: "Fasi del programma e ripetizioni del coach",
      body: "Il programma di un coach può andare per fasi, ognuna con la propria settimana: Costruzione, una settimana di Scarico con meno serie e carichi più leggeri, e un Picco con meno serie per arrivare freschi. Aggiungi uno scarico con un tocco, vedi ogni fase sul mese e imposta le ripetizioni di un esercizio (per esempio da 8 a 12) o lasciale su Auto perché le scelga lo storico di ciascuno. Chi lo segue vede fase e settimana sotto il piano di Oggi.",
      proPart: "Seguire un programma è gratis; crearne uno fa parte del coaching, che è Pro.",
    },
    "client-program-copy": {
      name: "Adatta un programma a un cliente",
      body: "Cambia un giorno del programma di un coach solo per un cliente, per esempio un esercizio sostituito per un infortunio. Il giorno risulta cambiato per quella persona e un tocco riporta il giorno del programma. Le modifiche al programma arrivano comunque a tutti e a ogni giorno non cambiato, e l'app di ciascuno le riceve da sola.",
      proPart: "Essere clienti è gratis; seguire clienti è Pro.",
    },
    "coach-program-today": {
      name: "Dal tuo coach, su Oggi",
      body: "Chi segue il programma di un coach lo vede su Oggi: da chi arriva, il giorno di oggi, la settimana e la fase, e il prossimo con il suo giorno. Un atleta di una squadra scolastica vede anche il mese in La mia squadra, con i giorni fatti, saltati e in arrivo.",
    },
    "program-in-order": {
      name: "Programmi che vanno in ordine",
      body: "Un coach può far andare un programma in ordine: ognuno fa il giorno successivo quando si allena, invece che in giorni fissi, e la settimana resta un ritmo consigliato. Oggi dice cosa viene dopo.",
      proPart: "Essere clienti è gratis; seguire clienti è Pro.",
    },
    "coach-pages": {
      name: "Una pagina per ogni lato",
      body: "I clienti vedono solo il loro coach: gli scrivono con un tocco, rispondono ai check-in, prenotano sessioni e scelgono cosa condividere. I coach hanno una pagina per ogni attività, con clienti, messaggi, agenda, check-in e pagamenti in schede, sul web e sul telefono.",
      proPart: "Essere cliente è gratis; allenare clienti è Pro.",
    },
    "coach-calendar": {
      name: "Calendario degli allenamenti",
      body: "Assegna allenamenti o giorni di riposo sul calendario mensile. Gli atleti vedono il programma del giorno in Oggi. Invita gli assistenti a modificare un calendario e controlla l’attività degli atleti.",
    },
    "coach-assign-program": {
      name: "Assegna un programma di stagione a clienti o a una squadra",
      body: "I coach assegnano un programma di più giorni (Upper/Lower, Push/Pull/Legs o il proprio) come piano fisso per giorni della settimana per N settimane. Gli atleti lo seguono una volta; Oggi mostra l’allenamento del giorno. Un calendario mostra chi ha fatto ogni giorno e chi non ancora — solo nomi di battesimo per le squadre scolastiche, mai i pesi.",
      proPart: "Seguire un programma è gratis; assegnarlo fa parte del coaching, che è Pro.",
    },
    "trainer-directory": {
      name: "Nella directory dei trainer",
      body: "Registrati come personal trainer, coach o fisioterapista nella tua palestra e compari nella pagina della palestra e nella directory dei trainer della sua città sul sito, con la tua presentazione e un link perché i nuovi clienti si allenino con te. Compaiono solo adulti.",
    },
    "coach-reviews": {
      name: "Valutazioni e recensioni di clienti veri",
      body: "I clienti valutano il loro coach, personal trainer o fisioterapista con stelle e una breve recensione dopo quattro settimane o due sessioni insieme. La valutazione compare dopo tre recensioni, accanto a quanti dei suoi clienti si sono allenati nelle ultime due settimane, nell’invito e nell’elenco dei trainer. Il coach risponde una volta a ciascuna e chiunque può segnalare una recensione. Solo gli adulti possono lasciarne una.",
      proPart: "Lasciare una recensione è gratis; seguire clienti è Pro.",
    },
    "program-pages": {
      name: "I programmi dei coach sul sito, con valutazioni",
      body: "Ogni programma pubblicato da un coach ha una sua pagina sul sito, con livello, obiettivo, settimane e giorni, e gli esercizi di quelli gratuiti, così lo si trova nei motori di ricerca. Chi ha un programma da due settimane lo valuta con stelle e una breve recensione; le valutazioni compaiono da tre in su, e il coach risponde una volta a ciascuna.",
      proPart: "Valutare un programma è gratis; crearli fa parte del coaching, che è Pro.",
    },
    "coach-plans": {
      name: "Piani da coach che crescono con i tuoi clienti",
      body: "Pro copre fino a 3 clienti. Coach dà spazio a 25 e Coach Plus non ha un limite fisso, con ogni strumento da coach in ogni piano. I tuoi clienti si allenano sempre gratis, e con Coach e Coach Plus Liftsmith non trattiene nulla di quello che ti pagano. Con Pro trattiene il 2%.",
    },
    awards: {
      name: "Obiettivi, livelli e serie di giorni",
      body: "Badge a livelli, 50 livelli con ricompense, missioni settimanali, protezioni della serie e leghe oneste.",
    },
    seasons: {
      name: "Stagioni di allenamento",
      body: "Stagioni di dieci settimane con un percorso di 20 livelli che sali allenandoti verso il tuo obiettivo settimanale: due giorni a settimana salgono veloci quanto cinque e i giorni in più non danno punti. I livelli danno badge, un avatar, un colore d'accento e un tema con la sua icona esclusivi della stagione, tuoi per sempre. Sfide di stagione, un bottino raro dai nuovi record, stelle prestigio, una settimana di recupero dopo un passo falso, un finale a punti doppi e un riepilogo da condividere. Sei stagioni sono in programma una dopo l'altra fino alla fine del 2027 (Brace, Tempesta, Fioritura, Solstizio, Acero e Ossidiana), ognuna con stile e tre sfide proprie.",
      proPart: "Tutti i livelli e i loro premi sono gratis; Pro aggiunge un premio bonus su tre livelli.",
      note: "Le icone di stagione sono su Android e iPhone; il web riceve il tema. Le stagioni si possono disattivare nelle Impostazioni.",
    },
    "lift-mastery": {
      name: "Padronanza degli esercizi e sblocchi",
      body: "Ogni esercizio guadagna fino a quattro stelle di padronanza con le serie che registri: 25, 100, 300 e 1.000. La pagina dell'esercizio e la schermata dell'allenamento mostrano le tue stelle e le serie che mancano alla prossima. Le stelle e le serie di ogni gruppo muscolare sbloccano colori per la figura 3D e titoli per il tuo profilo Amici che nominano il tuo esercizio. I record personali e i club dei dischi sbloccano cornici per le tue card da condividere.",
    },
    "lifter-skins": {
      name: "Aspetti della figura",
      body: "Cambia lo stile della figura 3D in Impostazioni › Aspetto. Scegli tra Ciano classico e Pelle ibrida fin dal primo giorno e sblocca altri undici aspetti ologramma e ibridi con i badge.",
    },
    locker: {
      name: "Temi, colori e icone dell’app",
      body: "Guadagna temi e colori d’accento e, sui telefoni, un’icona dell’app nei colori del tuo tema.",
      note: "Le icone dell’app guadagnate sono solo su Android e iPhone.",
    },
    watch: {
      name: "App per orologi",
      body: "L’allenamento su Wear OS e Apple Watch: la serie o il conto alla rovescia del riposo, il battito dall’orologio, Registra serie e +30 s, e una vibrazione a fine riposo.",
    },
    "watch-today": {
      name: "L'allenamento di oggi sull'orologio",
      body: "Un riquadro e una complicazione del quadrante su Wear OS, una complicazione su Apple Watch e un glance su Garmin mostrano la scelta di oggi, quanto dura e quanto sei in forma, come «Spingi · 45 min · Prontezza 82». Su Wear OS, Avvia sul telefono lo apre sul telefono. Su Wear OS una complicazione di progresso obiettivo può mostrare anche il tuo obiettivo settimanale.",
      note: "Apple Watch non può aprire l'app dell'iPhone, quindi la sua complicazione apre l'app dell'orologio.",
    },
    "watch-celebrate": {
      name: "Festeggia al polso",
      body: "Un nuovo record personale appare per qualche secondo sul tuo orologio Wear OS, Apple Watch o Garmin dopo la serie, con una vibrazione al polso. Alla fine, Allenamento fatto riassume serie, tempo e record prima che l’orologio torni inattivo. Niente in più da toccare durante una serie.",
      note: "Wear OS, Apple Watch e Garmin.",
    },
    "watch-adjust": {
      name: "Modifica e valuta una serie sull’orologio",
      body: "Ruota la corona o la ghiera, o premi − e +, per cambiare peso e ripetizioni dal polso, con gli stessi passi del telefono: i tuoi dischi, i manubri o il pacco pesi della macchina. Dopo l’ultima serie di un esercizio l’orologio chiede com’è andata e la tua risposta decide il peso successivo.",
      note: "Wear OS, Apple Watch e Garmin (tasti UP e DOWN).",
    },
    "machine-taken": {
      name: "Macchina occupata",
      body: "Qualcuno sulla macchina? Un tocco sull'orologio o in Cambia il piano mette l'esercizio migliore della tua palestra che non la usa, con il peso e il perché.",
      note: "Wear OS, Apple Watch e Garmin (il tasto UP), e Cambia il piano sul telefono e sul web.",
    },
    "watch-alone": {
      name: "Allenamenti sull'orologio, senza telefono",
      body: "Il piano di oggi viaggia sul tuo orologio. Tocca Inizia sull'orologio, registra ogni serie con peso e ripetizioni al polso, e l'allenamento viene salvato, record compresi, quando il telefono è di nuovo vicino.",
      note: "Wear OS, Apple Watch e Garmin.",
    },
    "watch-timer": {
      name: "Timer delle tenute sull'orologio",
      body: "Su plank, wall sit o sospensione alla sbarra, Avvia il timer al polso conta la tenuta con tocchi a 3, 2, 1 e a metà, e il telefono avvia lo stesso timer. Se ti fermi prima vengono registrati i secondi tenuti.",
      note: "Wear OS, Apple Watch e Garmin (START), anche negli allenamenti senza telefono.",
    },
    widgets: {
      name: "Widget della schermata Home",
      body: "Tre widget: Oggi (la scelta di oggi, il tuo obiettivo settimanale, una nota del coach e Inizia o Registra serie), Questa settimana (giorni di allenamento, la tua serie e cosa la mantiene) e Recupero (quali muscoli sono pronti e quando lo saranno gli altri).",
      note: "I widget seguono chiaro e scuro su Android; l’app web ha invece scorciatoie sull’icona della schermata Home.",
    },
    shortcuts: {
      name: "Impostazioni rapide, Siri e Comandi",
      body: "Avvia un allenamento o registra una serie dalle Impostazioni rapide su Android, Centro di Controllo e Siri su iPhone, o con pressione prolungata sull’icona su entrambi. Spotlight su iPhone e il menu dell’icona su Android trovano anche le tue routine e gli esercizi recenti.",
    },
    calendar: {
      name: "Calendario",
      body: "Mette i tuoi giorni di allenamento nel calendario e può accorciare un allenamento perché stia prima della tua prossima riunione.",
      note: "La web app scarica invece un file .ics.",
    },
    reminders: {
      name: "Promemoria",
      body: "Promemoria gentili nei giorni di allenamento, come notifiche sui telefoni e via email.",
    },
    emails: {
      name: "Email che ti tengono in movimento",
      body: "Otto consigli per iniziare con schermate reali, un riepilogo settimanale e mensile, i nuovi record, quali amici si sono allenati una spinta per tornare dopo una pausa e poi un consiglio a settimana su una funzione che forse non hai ancora scoperto. Ogni tipo ha il suo interruttore.",
      note: "Attive con un account, disattivate per i minori di 18 anni a meno che non le attivino. Ogni email ha la disiscrizione con un clic.",
    },
    cloud: {
      name: "Collegamenti ai servizi fitness",
      body: "Oura invia sonno, HRV, battito a riposo e passi, con un account gratuito. Stiamo valutando Strava, Garmin Connect, WHOOP, Withings, Polar e Concept2.",
    },
    "ai-assistant": {
      name: "Collega un assistente IA",
      body: "Collega Claude o un altro assistente IA al tuo account e chiedigli del tuo allenamento: com’è andata la panca questo mese, l’allenamento di oggi e perché, quali muscoli sono indietro con le serie questa settimana, i tuoi esercizi personali, le palestre e i progressi. Può solo leggere, non cambia mai nulla e riceve gli stessi numeri dell’app. Scegli tu se vede anche grasso corporeo e misure, recupero, infortuni o i totali alimentari di un’app, e lo scolleghi quando vuoi in Impostazioni › App collegate.",
      note: "Aggiungi Liftsmith nel tuo assistente e lo autorizzi sul sito di Liftsmith. Serve un account; non per chi ha meno di 18 anni.",
    },
    "liftsmith-coach": {
      name: "Coach Liftsmith",
      body: "Un coach IA dentro l’app che conosce il tuo allenamento. Chiedigli perché oggi è così, com’è andato un esercizio il mese scorso, cosa fare con un ginocchio dolorante o come far stare una sessione breve. Può consultare le serie di un esercizio, pianificare la settimana, registrare un infortunio, salvare una routine, registrare un peso, aggiornare le tue misure, avviare l’allenamento, cambiare la scelta di oggi o, durante un allenamento, cambiare un esercizio e far stare il resto nei minuti che hai. Può anche cambiare palestra, seguire un infortunio, modificare una routine, salvare una routine della libreria e, tra le serie, valutare come è andato un esercizio. Tra le serie, Chiedi a Coach Liftsmith apre la chat. Ogni modifica mostra prima una scheda da confermare, a meno che tu non scelga di applicarle subito.",
      proPart: "Senza Pro hai 5 messaggi dopo il primo allenamento; Pro ha 20 crediti al mese e il Coach AI Pass ne aggiunge 150.",
      note: "Serve un account e una connessione; non per chi ha meno di 18 anni. Resta su allenamento, salute, consigli di nutrizione ed esercizio, e non gestisce mai pagamenti, messaggi o il tuo ciclo.",
    },
    "health-save": {
      name: "Allenamenti salvati nella tua app di salute",
      body: "Ogni allenamento finito viene salvato in Health Connect o Apple Salute come allenamento di forza, con calorie e battito.",
    },
    "outside-workouts": {
      name: "Contano gli allenamenti di altre app",
      body: "Se lo attivi, corse, uscite in bici, sport e corsi che altre app salvano nella tua app di salute contano nella mappa di recupero e nel piano di domani. Una lunga partita ieri lascia le gambe in recupero e il piano ne tiene conto.",
    },
    offline: {
      name: "Funziona offline",
      body: "Tutto gira sul tuo dispositivo e si sincronizza in background, quindi nessun problema se in palestra nel seminterrato non c’è campo.",
    },
    sync: {
      name: "Account e sincronizzazione",
      body: "L’accesso facoltativo con Google, Apple o un codice via email tiene allineati telefono, tablet e web app.",
    },
    backup: {
      name: "Backup ed esportazione",
      body: "Salva un file di backup o esporta i tuoi allenamenti come foglio di calcolo quando vuoi.",
    },
    import: {
      name: "Importa da un’altra app",
      body: "Porta la tua cronologia da Strong, Hevy, Fitbod, StrongLifts, JEFIT o FitNotes con il loro file di esportazione, cardio compreso.",
    },
    importExtras: {
      name: "Routine e misure corporee da un’altra app",
      body: "Un’importazione trasforma in routine gli allenamenti ripetuti con lo stesso nome e porta peso, grasso corporeo e misure da Hevy, FitNotes o un’app della bilancia.",
    },
    "strength-standards": {
      name: "Standard di forza da atleti veri",
      body: "Il sito mostra quanto sollevano davvero gli atleti in squat, panca, stacco e lento avanti, per sesso e peso corporeo, ricalcolato ogni giorno da chi conta. Si vedono solo gruppi di almeno 30 persone, in percentili, mai i numeri di qualcuno. Un interruttore in Impostazioni › I tuoi dati e la privacy decide se conti; chi ha meno di 18 anni non conta mai.",
    },
    community: {
      name: "Community: idee, bug e roadmap",
      body: "Suggerisci cosa dovrebbe fare Liftsmith, vota le idee che vuoi, segnala i bug con uno screenshot che vede solo il team e commenta o menziona qualcuno con @. Ognuna mostra a che punto è, da in valutazione a rilasciata, e ti avvisiamo quando esce un'idea che hai votato. Roadmap e registro delle modifiche sono anche sul sito.",
    },
    whatsNew: {
      name: "Le novità nell'app",
      body: "Le Impostazioni mostrano la tua versione con un pulsante Novità: cosa c'è di nuovo, di migliore e di corretto, in parole semplici. Dopo un aggiornamento, Oggi lo segnala una volta, ed elenca solo ciò che puoi già usare.",
    },
    "icon-badge": {
      name: "Un numero sull'icona dell'app",
      body: "L'icona dell'app mostra quanti messaggi, mi piace, commenti e richieste di follow ti aspettano. Nell'app, numeri rossi su Amici e sul tuo coach dicono dove sono, e il numero sparisce quando li hai visti. Un interruttore in Impostazioni › Promemoria lo spegne.",
      note: "Android e iPhone. L'app web lo mostra se è installata da Chrome, Edge o Safari.",
    },
    languages: {
      name: "Dieci lingue",
      body: "Inglese, spagnolo, francese, tedesco, italiano, giapponese, portoghese brasiliano, coreano, polacco e turco, secondo la lingua del telefono o del browser, oppure quella che scegli nella schermata di benvenuto e nelle impostazioni.",
    },
    "settings-search": {
      name: "Cerca nelle impostazioni",
      body: "Scrivi una parola in cima alle Impostazioni e compare ogni impostazione che corrisponde, con dove si trova. Toccala e si apre con quell'impostazione in vista.",
    },
    appearance: {
      name: "Scuro, chiaro o come il telefono",
      body: "Un aspetto scuro di base, uno chiaro, o quello che usa il tuo telefono.",
    },
    a11y: {
      name: "Accessibilità",
      body: "Testo più grande fino al 150%, colori adatti al daltonismo, più contrasto, lettore di schermo e uso completo da tastiera, verificati secondo WCAG 2.2 AA.",
    },
    "one-hand": {
      name: "Comandi a una mano",
      body: "Sposta i pulsanti di peso e ripetizioni accanto a Registra serie, sotto il pollice sinistro o destro.",
    },
    "big-numbers": {
      name: "Numeri grandi",
      body: "Durante una serie, peso e ripetizioni diventano molto più grandi e Registra serie più alto, e la musica e il prossimo esercizio aspettano il recupero. Facile da leggere a un braccio di distanza, a metà serie.",
    },
    lean: {
      name: "Modalità essenziale, suoni e vibrazione",
      body: "Spegni animazioni e coriandoli, suoni o vibrazione, ognuno con un interruttore.",
    },
    "keep-it-simple": {
      name: "Tienilo semplice",
      body: "Un interruttore in Impostazioni › Aspetto nasconde XP, missioni, lega, casse, stagioni e stelle di padronanza da Oggi, Fatto e lo schermo allenamento. L’allenamento continua a guadagnarli in sottofondo e Premi resta nella barra. La modalità essenziale spegne solo coriandoli e movimento; le stagioni dipendono da questo interruttore principale.",
    },
    "lite-demos": {
      name: "Risparmio batteria per le figure 3D",
      body: "Mostra le dimostrazioni degli esercizi e la mappa del recupero con risoluzione e fotogrammi ridotti, per i telefoni meno recenti e una batteria più duratura.",
    },
    desktop: {
      name: "Layout per computer",
      body: "Sul computer la web app ha una barra laterale, pagine larghe, scorciatoie da tastiera durante l’allenamento (L registra la serie) e un editor di routine ampio.",
      note: "Web app in una finestra larga con mouse; telefoni e tablet mantengono il layout da telefono.",
    },
    "desk-keys": {
      name: "Ricerca da tastiera e timer flottante",
      body: "Nella web app desktop, Ctrl o ⌘K apre qualsiasi schermata o impostazione, ? elenca le scorciatoie e G più una lettera va a una scheda. In riposo, Timer flottante apre una piccola finestra sempre in primo piano con il conto alla rovescia, Salta il riposo e +30 s dove il browser lo supporta. Anche il titolo della scheda mostra il conto alla rovescia accanto ai messaggi del coach.",
      note: "Web app in una finestra larga con mouse. Il timer flottante richiede Chrome o Edge.",
    },
    "web-install": {
      name: "Installazione più ricca della web app",
      body: "Installa Liftsmith dal browser: icona sulla schermata Home, foglio di installazione con screenshot reali e una finestra già aperta che torna in primo piano. Le notifiche di allenamento usano un badge monocromatico, e una visita offline a una pagina del sito mostra una piccola pagina offline invece dell’app.",
      note: "Web app e installazione sulla schermata Home. I telefoni hanno già le proprie icone e splash.",
    },

    "lab-rep-count": {
      name: "Conteggio ripetizioni con la fotocamera",
      body: "Appoggia il telefono e la fotocamera conta le ripetizioni, con lo scheletro disegnato sull’immagine. Niente esce dal telefono.",
    },
    "lab-bar-speed": {
      name: "Velocità del bilanciere con la fotocamera",
      body: "Mostra quanto velocemente si muove il bilanciere e quando ha rallentato abbastanza da chiudere la serie.",
    },
    "lab-form": {
      name: "Controllo della tecnica con la fotocamera",
      body: "Riconosce squat sopra il parallelo, ripetizioni accorciate e inclinazioni da un lato, e dà un consiglio tra le serie.",
    },
    "lab-speed-max": {
      name: "Il massimale di oggi dal riscaldamento",
      body: "Usa la velocità del bilanciere nel riscaldamento per suggerire un primo peso di lavoro un po’ più alto o più basso.",
    },
    "lab-bar-path": {
      name: "Replay della traiettoria del bilanciere",
      body: "Ripropone una ripetizione di squat, stacco o lento avanti con la traiettoria del bilanciere disegnata, e un consiglio se è andata fuori linea.",
    },
    "lab-motion": {
      name: "Conteggio con i sensori del telefono",
      body: "Conta le ripetizioni con i sensori di movimento del telefono quando si muove con te.",
      note: "Telefoni e tablet con sensori di movimento.",
    },
    "lab-watch-reps": {
      name: "Conteggio ripetizioni con l’orologio",
      body: "Il tuo orologio Wear OS o Apple Watch conta le ripetizioni dal polso.",
    },
    "lab-hands-free": {
      name: "Serie a mani libere",
      body: "Mentre un contatore di ripetizioni conta, la serie si registra da sola pochi secondi dopo l’ultima ripetizione.",
    },
    "lab-watch-auto": {
      name: "Serie a mani libere con l'orologio",
      body: "Inizia la serie successiva e il tuo orologio chiude il recupero, conta le ripetizioni e registra la serie da solo, con una vibrazione a ogni passo.",
      note: "Wear OS e Apple Watch, con il conteggio delle ripetizioni con l'orologio attivo.",
    },
    "lab-watch-speed": {
      name: "Velocità dal polso",
      body: "L'orologio misura quanto velocemente sollevi ogni ripetizione e vibra quando la serie è rallentata abbastanza da chiuderla. Le velocità del riscaldamento regolano il primo carico di lavoro, senza fotocamera.",
      note: "Wear OS e Apple Watch, con il conteggio delle ripetizioni dell'orologio attivo.",
    },
    "lab-voice": {
      name: "Registra le serie con la voce",
      body: "Di’ «100 per 8» o «troppo facile» per registrare una serie. Riconosciuto sul dispositivo; nessun audio ne esce.",
      note: "Web: Chrome 139 o successivo.",
    },
    "lab-volume": {
      name: "Il tasto del volume registra una serie",
      body: "Premi volume su sul telefono o sugli auricolari per registrare la serie.",
    },
    "lab-tempo": {
      name: "Coach del tempo",
      body: "Negli esercizi con tempo o pausa, conta discesa, fermo e salita di ogni ripetizione con suono e vibrazione.",
    },
    "lab-hr-rest": {
      name: "Riposo in base al battito",
      body: "Chiude il riposo prima quando il battito è sceso, mai sotto il 60% del riposo previsto.",
    },
    "lab-machines": {
      name: "Macchine da palestra Bluetooth",
      body: "Bici, vogatori, tapis roulant ed ellittiche compilano tempo, distanza e potenza di una serie di cardio.",
      note: "Web: solo Chrome.",
    },
    "lab-scale": {
      name: "Bilancia smart Bluetooth",
      body: "Sali su una bilancia compatibile e la pesata si compila con peso e massa grassa, da controllare e registrare.",
      note: "Web: solo Chrome.",
    },
    "lab-sonos": {
      name: "Sonos",
      body: "Controlla un altoparlante Sonos dall’allenamento, con un volume per le serie e uno per il riposo.",
    },
    "now-playing": {
      name: "Controlli musica",
      body: "Riproduci, metti in pausa e salta la tua musica da Oggi e durante l’allenamento, con il brano e l’app che lo riproduce. Puoi disattivarli nelle Impostazioni.",
      note: "iPhone: solo Apple Music, perché Apple non permette alle app di controllare altre app di musica.",
    },
  },
  connectionGroups: {
    health: "App di salute",
    watches: "Orologi e battito",
    bluetooth: "Dispositivi Bluetooth (Labs)",
    services: "Servizi fitness (serve un account gratuito)",
    music: "Musica e altoparlanti",
    ai: "Assistenti IA",
    other: "Calendari e altre app",
  },
  connections: {
    "health-connect": {
      does: "In entrata peso, massa grassa, sonno, HRV, battito, passi e alimentazione; in uscita gli allenamenti finiti; e, se lo attivi, gli allenamenti di altre app in entrata",
    },
    "apple-health": {
      name: "Apple Salute",
      does: "In entrata peso, massa grassa, sonno, HRV, battito, passi, alimentazione, altezza, età e sesso; in uscita gli allenamenti finiti; e, se lo attivi, gli allenamenti di altre app in entrata",
    },
    "samsung-health": { does: "I suoi dati, quando li condividi con Health Connect" },
    "health-devices": {
      name: "Fitbit, Garmin Connect, bilance smart, Hume Body Pod",
      does: "Quello che scrivono nell’app di salute del telefono",
    },
    "wear-os": {
      name: "Orologi Wear OS",
      does: "L’allenamento al polso, battito, Registra serie e +30 s, momenti di record personale e Allenamento fatto",
    },
    "apple-watch": { does: "L’allenamento al polso, battito, Registra serie e +30 s, momenti di record personale e Allenamento fatto" },
    garmin: {
      name: "Orologi Garmin (Connect IQ)",
      does: "L’allenamento al polso con l’app per orologio di Liftsmith, con momenti di festa",
    },
    "hr-strap": {
      name: "Fasce cardio Bluetooth",
      does: "Battito in tempo reale durante serie e riposo (qualsiasi fascia o bracciale che condivide il battito Bluetooth standard)",
    },
    scale: {
      name: "Bilance smart Bluetooth",
      does: "Peso e massa grassa nella pesata (bilance che condividono il servizio standard Weight Scale o Body Composition)",
      link: "Bilance compatibili",
    },
    machines: {
      name: "Macchine da palestra Bluetooth",
      does: "Tempo, distanza e potenza da bici, vogatori, tapis roulant ed ellittiche che condividono il servizio standard Fitness Machine",
    },
    oura: { does: "In entrata sonno, HRV, battito a riposo e passi" },
    strava: { does: "Ogni allenamento finito pubblicato su Strava" },
    "garmin-connect": {
      does: "Sonno, HRV, battito a riposo, passi e pesate della bilancia Index in entrata, e corse, uscite in bici e sessioni di vogatore come allenamenti cardio",
    },
    whoop: { does: "In entrata sonno, recupero, HRV e battito a riposo" },
    withings: { does: "In entrata peso, massa grassa, sonno e passi" },
    polar: { does: "In entrata Nightly Recharge, HRV e sonno" },
    concept2: { does: "Sessioni RowErg, SkiErg e BikeErg in entrata come allenamenti cardio" },
    "music-apps": {
      name: "Spotify, YouTube Music e altre app di musica",
      does: "Riproduci, pausa e salta da Oggi e dall’allenamento, con il titolo del brano",
    },
    "apple-music": { does: "Riproduci, pausa e salta da Oggi e dall’allenamento, con il titolo del brano" },
    sonos: { does: "Riproduci, pausa, salta e volume dall’allenamento; la musica segue serie e riposo" },
    calendar: {
      name: "Calendario del telefono (Google, iCloud, Outlook)",
      does: "Giorni di allenamento nel calendario e allenamenti adattati agli orari occupati",
    },
    ics: { name: "Qualsiasi calendario (file .ics)", does: "Giorni di allenamento come file di calendario" },
    import: { does: "La tua cronologia di allenamenti importata dal loro file di esportazione", link: "Come passare a Liftsmith" },
    claude: {
      name: "Claude (web, desktop e mobile)",
      does: "Legge il tuo allenamento per rispondere alle tue domande; solo lettura, e scegli tu cosa vede",
    },
  },
};
