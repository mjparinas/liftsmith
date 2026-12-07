import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// I sette tool del lotto 3 in italiano (tu). Stesse parti di extra/en.ts.

const rpePage: ToolPageText = {
  title: "Tabella RPE: carico per ogni numero di ripetizioni e RPE",
  description:
    "Tabella RPE e RIR: inserisci il tuo massimale a una ripetizione e vedi il carico per 1–12 ripetizioni tra RPE 6,5 e 10, o la percentuale del massimo per ogni caso.",
  name: "Tabella RPE",
  intro:
    "Quanto dovrebbe pesare una serie da 5 a RPE 8? Inserisci il massimale a una rip e leggilo sulla tabella, oppure passa alle percentuali.",
  sticky: "Il peso di ogni serie, calcolato",
  mid: {
    title: "Lascia la tabella in palestra",
    body: "{app} imposta il peso di ogni serie in base al tuo obiettivo di ripetizioni in riserva e lo aggiusta in base all’ultima serie.",
    button: "Pianifica il mio allenamento",
  },
  end: {
    title: "Allenati per sforzo, senza calcoli",
    body: "{app} pianifica le serie per ripetizioni in riserva, abbassa l’obiettivo nel blocco e alza il peso quando te lo sei meritato.",
  },
  faq: [
    [
      "Cosa significa RPE nel sollevamento?",
      "Rate of perceived exertion: quanto è stata dura una serie su una scala da 1 a 10. Nel sollevamento, RPE 10 significa che non avresti potuto fare un’altra rip, RPE 9 che ne restava una, RPE 8 due, e così via.",
    ],
    [
      "Qual è la differenza tra RPE e RIR?",
      "Misurano la stessa cosa da lati opposti. RIR sono ripetizioni in riserva. RPE è 10 meno RIR, quindi RPE 8 sono 2 RIR. A molti è più facile contare le rip rimaste che valutare lo sforzo.",
    ],
    [
      "A che RPE dovrei allenarmi?",
      "La maggior parte delle serie di lavoro sta tra RPE 7 e 9 (1–3 rip in riserva). Abbastanza duro per forza e muscolo, con margine per recuperare prima della prossima sessione. Tieni RPE 10 per test occasionali.",
    ],
    [
      "Perché la tabella non coincide con le mie serie reali?",
      "La tabella viene da formule di massimale che vanno bene per la maggior parte dei sollevatori e degli esercizi, ma non per tutti. Se sei migliore alle ripetizioni alte di quanto la tabella suppone, fidati delle tue serie più che della tabella.",
    ],
  ],
  more: {
    heading: "Come usare una tabella RPE",
    paragraphs: [
      "Trova la riga delle ripetizioni che fai e la colonna dello sforzo che vuoi. La cella è il peso. Una serie da 5 a RPE 8 è in realtà uno sforzo da 7 rip (5 fatte, 2 in riserva): il peso che potresti sollevare 7 volte al cedimento.",
      "I numeri usano la stessa stima del massimale della nostra calcolatrice 1RM: media di Brzycki, Epley e un’equazione più recente dipendente dal peso fino a 10 rip al cedimento, e Mayhew, Wathan e la nuova equazione oltre. I mezzi passi (RPE 8,5) significano «forse un’altra rip».",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "ripetizioni in riserva" },
    { href: "/it/tools/one-rep-max-calculator/", label: "la calcolatrice del massimale" },
    { href: "/blog/should-you-train-to-failure/", label: "conviene allenarsi al cedimento?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Standard di forza: quanto sono forte?",
  description:
    "Confronta panca, squat, stacco, distensione o rematore con sollevatori allenati del tuo peso, età e sesso, partendo da una serie recente.",
  name: "Standard di forza",
  intro:
    "Quanto sono forte? Inserisci una serie recente di un grande esercizio e vedi dove sei rispetto a chi si allena come te: stesso peso corporeo, aggiustato per età e sesso.",
  sticky: "Segui il tuo punteggio di forza",
  mid: {
    title: "Guarda salire la tua posizione",
    body: "{app} valuta ogni esercizio che registri con gli stessi standard, così vedi cosa è avanti e cosa va migliorato.",
    button: "Inizia a registrare gratis",
  },
  end: {
    title: "Colma i divari di forza",
    body: "{app} vede quali esercizi restano indietro e pianifica più lavoro per quei muscoli, con il peso giusto in ogni serie.",
  },
  faq: [
    [
      "Che panca è buona per il mio peso?",
      "Chi si allena da uno o due anni di solito panca un po’ più del proprio peso a una rip se è uomo, e circa due terzi se è donna. Scegli Panca sopra per i numeri del tuo peso ed età.",
    ],
    [
      "Perché conta il peso corporeo?",
      "Chi pesa di più può sollevare di più in assoluto; confrontare lo squat di chi pesa 60 kg con chi pesa 100 kg non è equo. Gli standard scalano con il tuo peso.",
    ],
    [
      "Perché aggiustare per età e sesso?",
      "La forza di solito è massima tra circa 23 e 40 anni e scende lentamente dopo; le donne di solito sollevano circa tre quarti di quanto fanno uomini dello stesso peso alle gambe e due terzi al busto. L’aggiustamento ti confronta con profili simili.",
    ],
    [
      "È una classifica di persone reali?",
      "No. È una stima da standard tipici: un modello di dove stanno i sollevatori allenati, non un database di sollevamenti reali. Usala per vedere avanti e indietro, non come rango esatto.",
    ],
  ],
  more: {
    heading: "Come funzionano gli standard",
    paragraphs: [
      "La tua serie diventa un massimale stimato, come nella calcolatrice 1RM. Si confronta con quanto solleva un intermedio tipico del tuo peso sullo stesso esercizio, aggiustato per età (poco sotto i 23, circa 1,2 % all’anno dopo i 40, di più dopo i 60) e sesso. Gli allenati si distribuiscono intorno a quello standard: il risultato è la quota di chi probabilmente superi.",
      "La tabella mostra il massimale a ogni passo di quella distribuzione. Il 50° percentile è l’intermedio tipico; il 90° un sollevatore forte dopo anni di allenamento costante.",
    ],
  },
  reading: [
    { href: "/it/tools/one-rep-max-calculator/", label: "la calcolatrice del massimale" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "come trovare i pesi iniziali" },
    { href: "/blog/strength-training-over-40/", label: "forza dopo i 40 anni" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Calcolatore di grasso corporeo: metodo con metro",
  description:
    "Stima la percentuale di grasso da vita, collo, fianchi e altezza con il metodo US Navy, in cm o pollici, con le categorie usuali.",
  name: "Calcolatore di grasso corporeo",
  intro: "La tua percentuale di grasso con metro e altezza, con il metodo US Navy: senza bilancia, plicometro o scan.",
  sticky: "Segui il grasso con i tuoi sollevamenti",
  mid: {
    title: "Le tue misure in tendenza",
    body: "Registra vita e collo in {app}; un tocco salva il grasso di oggi, così calorie, FFMI e note del coach restano accurate.",
    button: "Inizia gratis",
  },
  end: {
    title: "Perdi grasso, tieni il muscolo",
    body: "{app} pianifica l’allenamento su recupero e progresso, e il coach nota quando vita o grasso vanno nella direzione sbagliata.",
  },
  faq: [
    [
      "Quanto è preciso il metodo col metro?",
      "Per la maggior parte resta entro 3–4 punti percentuali da uno scan DEXA. Tende a leggere un po’ alto sui molto muscolosi, perché collo spesso e vita muscolosa sembrano grasso alla formula. Misurato allo stesso modo ogni volta, va bene per seguire i cambiamenti.",
    ],
    [
      "Dove misuro?",
      "Vita all’ombelico, rilassata, dopo aver espirato. Collo appena sotto il pomo d’Adamo, nastro leggermente inclinato davanti. Le donne misurano anche i fianchi nel punto più largo. Tre misure, prendi quella di mezzo.",
    ],
    [
      "Qual è una percentuale di grasso sana?",
      "L’American Council on Exercise mette la media intorno a 18–24 % negli uomini e 25–31 % nelle donne, «in forma» a 14–17 % e 21–24 %, atleti ancora più bassi. Il grasso essenziale è circa 2–5 % (uomini) e 10–13 % (donne).",
    ],
    [
      "Ogni quanto misurare?",
      "Ogni una o due settimane, stesso orario e prima di mangiare. I cambiamenti giornalieri sono soprattutto acqua.",
    ],
  ],
  more: {
    heading: "La formula",
    paragraphs: [
      "Il metodo fu pubblicato da Hodgdon e Beckett per la US Navy nel 1984. Negli uomini: grasso = 495 ÷ (1,0324 − 0,19077 × log(vita − collo) + 0,15456 × log(altezza)) − 450, in centimetri. Nelle donne usa vita + fianchi − collo, con costanti proprie. I pollici si convertono prima in cm.",
    ],
  },
  reading: [
    { href: "/it/tools/ffmi-calculator/", label: "la calcolatrice FFMI" },
    { href: "/it/tools/tdee-calculator/", label: "la calcolatrice TDEE" },
    { href: "/it/tools/macro-calculator/", label: "la calcolatrice dei macro" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "Calcolatore FFMI: indice di massa magra",
  description:
    "Calcola l’indice di massa magra da peso, altezza e grasso corporeo, normalizzato a 1,8 m, con fasce per uomini e donne e quanta massa magra manca alla fascia successiva.",
  name: "Calcolatore FFMI",
  intro:
    "Indice di massa magra: quanto muscolo porti per la tua altezza, cosa che l’IMC non dice, e quanta massa magra serve per la fascia successiva.",
  sticky: "Guarda crescere la massa magra",
  mid: {
    title: "Il tuo FFMI dalle tue pesate",
    body: "{app} calcola il FFMI dall’ultima pesata e dal grasso corporeo e dice quanta massa magra manca alla fascia successiva.",
    button: "Inizia gratis",
  },
  end: {
    title: "Costruisci muscolo e tienilo",
    body: "{app} pianifica a blocchi, aggiunge peso e rip quando te li sei meritati e fa deload prima che la fatica ti costi progressi.",
  },
  faq: [
    [
      "Che FFMI è buono?",
      "Negli uomini circa 18–20 è media, 20–22 sopra la media, 22–23 eccellente, 23–25 superiore. Le fasce donna sono circa 4 punti più basse. Sono guide che usano i sollevatori.",
    ],
    [
      "Qual è il limite FFMI «naturale»?",
      "Uno studio del 1995 (Kouri et al.): i sollevatori senza doping superano raramente un FFMI normalizzato di 25; molti con steroidi sì. Qualcuno lo supera naturalmente: è una guida, non un test.",
    ],
    [
      "Cosa significa FFMI normalizzato?",
      "Chi è più alto porta più massa magra per l’altezza; la cifra normalizzata aggiunge 6,1 × (1,8 − altezza in metri). Così si confrontano altezze diverse.",
    ],
    [
      "Perché FFMI invece dell’IMC?",
      "L’IMC non distingue muscolo e grasso; i muscolosi spesso risultano sovrappeso. Il FFMI conta solo la massa magra.",
    ],
  ],
  more: {
    heading: "Come si calcola",
    paragraphs: [
      "Massa magra = peso × (1 − grasso corporeo ÷ 100). FFMI = massa magra in kg divisa per altezza in m²; FFMI normalizzato aggiunge 6,1 × (1,8 − altezza). Libbre e pollici si convertono prima. Vale quanto la tua misura di grasso: misurala allo stesso modo ogni volta.",
    ],
  },
  reading: [
    { href: "/it/tools/body-fat-calculator/", label: "il calcolatore di grasso corporeo" },
    { href: "/it/tools/macro-calculator/", label: "la calcolatrice dei macro" },
    { href: "/it/tools/strength-standards/", label: "standard di forza" },
  ],
};

const hrPage: ToolPageText = {
  title: "Calcolatore zone cardiache: le tue cinque zone",
  description:
    "Calcola la frequenza cardiaca massima per età e le cinque zone di allenamento, in % del massimo o della riserva cardiaca con la frequenza a riposo.",
  name: "Calcolatore zone cardiache",
  intro:
    "La tua frequenza massima e cinque zone di allenamento, per età o con il tuo massimo, con riserva cardiaca se conosci la frequenza a riposo.",
  sticky: "Frequenza cardiaca a ogni serie",
  mid: {
    title: "Battito in tempo reale mentre sollevi",
    body: "{app} legge una fascia toracica o l’orologio negli allenamenti, mostra il battito a ogni serie e può accorciare il recupero quando sei pronto.",
    button: "Inizia gratis",
  },
  end: {
    title: "Recupera quanto serve, non di più",
    body: "{app} cronometra il recupero, legge il riposo da battito e sonno e adatta l’allenamento del giorno.",
  },
  faq: [
    [
      "Come si calcola la frequenza massima?",
      "Dall’età con Tanaka: 208 − 0,7 × età, più precisa negli adulti del vecchio 220 − età. Le formule possono sbagliare di 10 bpm; se un massimo sforzo ti ha portato più in alto, usa quel numero.",
    ],
    [
      "Cos’è la riserva cardiaca?",
      "Lo spazio tra frequenza a riposo e massima. Le zone dalla riserva (Karvonen) seguono la tua forma: se scende il riposo, si spostano le zone.",
    ],
    [
      "A cosa servono le cinque zone?",
      "Zona 1 recupero e riscaldamento, zona 2 cardio facile in cui potresti parlare, zona 3 lavoro costante più duro, zona 4 intervali intensi, zona 5 sforzo massimo per un minuto o due.",
    ],
    [
      "Come aiuta il battito nel sollevamento?",
      "Tra serie pesanti, tornare verso il top della zona 2 è buon segno per la serie successiva. Mostra anche quanto è stato duro un circuito o un finisher.",
    ],
  ],
  more: {
    heading: "Le zone",
    paragraphs: [
      "Le zone vanno dal 50–60, 60–70, 70–80, 80–90 e 90–100 % della frequenza massima. Con la riserva, ogni percentuale è sullo spazio riposo–massimo, sommato al riposo.",
    ],
  },
  reading: [
    { href: "/it/tools/interval-timer/", label: "il timer a intervalli" },
    { href: "/it/tools/tdee-calculator/", label: "la calcolatrice TDEE" },
    { href: "/blog/", label: "il blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Timer a intervalli: EMOM, Tabata e round personalizzati",
  description:
    "Timer a intervalli online gratuito per EMOM, Tabata e i tuoi round lavoro/recupero, con conto alla rovescia, suoni prima di ogni cambio, senza registrazione.",
  name: "Timer a intervalli",
  intro:
    "EMOM, Tabata o i tuoi round lavoro/recupero, con conto alla rovescia di cinque secondi e suono prima di ogni cambio. Continua anche in secondo piano.",
  sticky: "Il timer che parte da solo",
  mid: {
    title: "Un timer di recupero che parte da solo",
    body: "In {app} il recupero parte quando registri una serie, conta su blocco schermo e orologio, e il timer a intervalli è a un tocco.",
    button: "Inizia gratis",
  },
  end: {
    title: "Chiudi forte",
    body: "{app} pianifica il sollevamento e aggiunge finisher di condizionamento quando hai tempo, con ogni serie e round registrati.",
  },
  faq: [
    [
      "Cos’è un EMOM?",
      "Every minute on the minute: all’inizio di ogni minuto fai una serie e recuperi il resto del minuto. Serie più veloci = più recupero. Dieci round sono dieci minuti.",
    ],
    [
      "Cos’è un allenamento Tabata?",
      "Otto round da 20 secondi di lavoro intenso e 10 di recupero, quattro minuti in totale. Dallo studio Tabata del 1996 sugli intervalli.",
    ],
    [
      "Il timer continua se cambio scheda?",
      "Sì. Calcola la posizione dall’ora di inizio, quindi una scheda in background o schermo spento non lo sballa. I suoni possono aspettare il ritorno, a seconda del browser.",
    ],
    ["Costa qualcosa?", "No. È gratis, non serve account, e nulla di ciò che inserisci viene salvato o inviato."],
  ],
  reading: [
    { href: "/it/tools/heart-rate-zone-calculator/", label: "la calcolatrice delle zone cardiache" },
    { href: "/it/tools/warm-up-calculator/", label: "la calcolatrice di riscaldamento" },
    { href: "/blog/", label: "il blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Calcolatore training max: onde di quattro settimane",
  description:
    "Calcola il training max e ogni serie principale per onde di quattro settimane su squat, panca, stacco e distensione: cinque, tre, 5-3-1 e settimana leggera.",
  name: "Calcolatore training max",
  intro:
    "Il tuo training max e ogni serie principale per onde di quattro settimane su squat, panca, stacco e distensione sopra la testa, arrotondato ai dischi che puoi caricare.",
  sticky: "Onde che avanzano da sole",
  mid: {
    title: "L’intero programma, gestito per te",
    body: "Il programma gratuito Onde training max di {app} calcola queste serie ogni settimana, registra le rip dell’ultima serie e alza il training max quando te lo meriti.",
    button: "Inizia gratis",
  },
  end: {
    title: "Lento, costante, forte",
    body: "{app} esegue programmi fissi come questo gratis, con i dischi disegnati a ogni serie e un timer di recupero che parte da solo.",
  },
  faq: [
    [
      "Cos’è un training max?",
      "Un numero un po’ sotto il vero massimale, di solito il 90 %, da cui derivano tutte le percentuali della settimana. Partire sotto il record lascia margine per mesi di progresso.",
    ],
    [
      "Come funzionano le quattro settimane?",
      "Settimana 1: tre serie da 5 al 65, 75 e 85 % del training max. Settimana 2: serie da 3 al 70, 80 e 90 %. Settimana 3: 5, 3 e 1 al 75, 85 e 95 %. L’ultima serie di ciascuna: quante rip pulite riesci. Settimana 4: leggera, 40–60 %.",
    ],
    [
      "Quando alzo il training max?",
      "Dopo ogni quattro settimane: circa 2,5 kg (5 lb) su panca e distensione, 5 kg (10 lb) su squat e stacco. Se non raggiungi le rip delle ultime serie, riportalo al 90 % di prima.",
    ],
    [
      "Da dove viene?",
      "Le onde seguono un programma popolare di Jim Wendler; il nome è del titolare. Questa calcolatrice e il nostro programma sono la nostra interpretazione.",
    ],
  ],
  reading: [
    { href: "/it/tools/one-rep-max-calculator/", label: "la calcolatrice del massimale" },
    { href: "/it/tools/plate-calculator/", label: "la calcolatrice dei dischi" },
    { href: "/it/tools/warm-up-calculator/", label: "la calcolatrice di riscaldamento" },
  ],
};

export const IT_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "Il tuo massimale a una rip ({unit})",
      maxAria: "massimale a una rip",
      show: "Mostra",
      pct: "% del massimo",
      captionWeight:
        "Peso in {unit}, arrotondato al {step} più vicino per ogni serie (righe: ripetizioni; colonne: RPE, con rip in riserva sotto).",
      captionPct: "Quota del massimale a una rip per ogni serie (righe: ripetizioni; colonne: RPE, con rip in riserva sotto).",
      reps: "Rip",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "Unità e sesso",
      man: "Uomo",
      woman: "Donna",
      lift: "Esercizio",
      lifts: {
        "back-squat": "Squat",
        "bench-press": "Panca",
        deadlift: "Stacco",
        "overhead-press": "Distensione",
        "barbell-row": "Rematore",
      },
      bw: "Peso corporeo ({unit})",
      bwAria: "peso corporeo",
      age: "Età",
      ageAria: "età",
      weight: "Peso sollevato ({unit})",
      weightAria: "peso sollevato",
      reps: "Ripetizioni (al cedimento)",
      repsAria: "ripetizioni",
      e1rm: "Massimale stimato {weight}",
      noE1rm: "–",
      standing: "Più forte di circa il {n} % dei sollevatori allenati come te",
      enterSet: "Inserisci una serie per vedere dove sei",
      tableCaption: "Massimale stimato a ogni percentile, per peso corporeo, età e sesso",
      typical: "50° (intermedio tipico)",
      nth: "{n}°",
      note: "Stima da standard tipici, non una classifica di persone reali. Confronta in condizioni simili: stesso peso corporeo, aggiustato per età e sesso.",
      nextGoal: "+{gap} sulla tua stima raggiunge il {n}° percentile.",
      topBand: "Sei oltre il 95° percentile, il massimo di questa tabella. Davvero forte: ora mantienilo.",
      median: "Il sollevatore Liftsmith mediano del tuo sesso e peso corporeo stima {weight} (su {n} sollevatori).",
      medianBehind: "Ti mancano {gap}.",
      medianPast: "Lo superi di {gap}.",
      medianLevel: "Sei alla pari.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "Unità",
      cm: "Centimetri",
      inches: "Pollici",
      sex: "Sesso",
      female: "Donna",
      male: "Uomo",
      height: "Altezza",
      waist: "Vita, all’ombelico",
      neck: "Collo, sotto il pomo d’Adamo",
      hips: "Fianchi, nel punto più largo",
      check: "Controlla le misure",
      women: "donne",
      men: "uomini",
      range: "{from}–{to} %",
      andUp: "{from} % e oltre",
      note: "Categorie dell’American Council on Exercise. Il metodo col metro di solito è a 3–4 punti da un DEXA; legge un po’ alto sui molto muscolosi.",
      labels: {
        essential: "Grasso essenziale",
        athletic: "Atletico",
        fit: "In forma",
        average: "Media",
        high: "Alto",
      },
    },
  },
  "ffmi-calculator": {
    page: ffmiPage,
    ui: {
      units: "Unità",
      metric: "Metrico",
      imperial: "Imperiale",
      sex: "Sesso",
      female: "Donna",
      male: "Uomo",
      weightKg: "Peso (kg)",
      weightLb: "Peso (lb)",
      heightCm: "Altezza (cm)",
      heightIn: "Altezza (in)",
      fat: "Grasso corporeo (%)",
      lean: "Massa magra {lean}.",
      before: "Prima dell’aggiustamento per altezza: {n}.",
      next: "Circa {lean} in più di massa magra per raggiungere {band}.",
      women: "donne",
      men: "uomini",
      under: "sotto {n}",
      range: "{from}–{to}",
      andUp: "{n} e oltre",
      labels: {
        below: "Sotto la media",
        average: "Media",
        above: "Sopra la media",
        excellent: "Eccellente",
        superior: "Superiore",
        rare: "Raro senza doping",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "Età",
      max: "Frequenza cardiaca massima (bpm)",
      estimated: "Stimata per età: 208 − 0,7 × {age} = {max}.",
      own: "Il tuo numero.",
      useEstimate: "Usa la stima",
      method: "Metodo",
      ofMax: "% del massimo",
      reserve: "Riserva cardiaca",
      resting: "Frequenza a riposo (bpm)",
      zone: "Zona {n} · {name}",
      underZone2: "Tra serie pesanti, inizia la successiva quando sei di nuovo sotto circa {bpm} bpm, il top della zona 2.",
      zones: [
        ["Recupero", "Riscaldamento, defaticamento e camminata tra le serie."],
        ["Resistenza", "Cardio facile in cui potresti parlare, base per recuperare tra le serie."],
        ["Tempo", "Cardio costante che si sente come lavoro."],
        ["Soglia", "Intervali e circuiti duri."],
        ["Massimo", "Sforzo massimo, al massimo un minuto o due."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "Tipo",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "Personalizzato" },
      every: "Ogni (secondi)",
      work: "Lavoro (secondi)",
      rest: "Recupero (secondi)",
      rounds: "Round",
      total: "Totale {time}, con conto alla rovescia di 5 secondi.",
      phases: { ready: "Preparati", work: "Lavoro", rest: "Recupero", done: "Fatto" },
      waiting: "Pronto quando vuoi",
      roundOf: "Round {round} di {of}",
      workRound: "Lavoro, round {round} di {of}",
      start: "Avvia",
      pause: "Pausa",
      resume: "Riprendi",
      reset: "Reimposta",
      again: "Ricomincia",
      finished: "Round: {rounds} · Lavoro: {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "Unità",
      tm: "Training max",
      pct90: "90 % del massimo",
      pct85: "85 % del massimo",
      hint: "Inizia al 90 %. Se l’ultima serie della settimana 3 non fa il singolo con rip in riserva, usa l’85 %.",
      lifts: ["Squat", "Panca", "Stacco", "Distensione sopra la testa"],
      max: "Massimo {name} ({unit})",
      tmLine: "Training max {weight} {unit}",
      weeks: ["Settimana 1: serie da 5", "Settimana 2: serie da 3", "Settimana 3: 5, 3 e 1", "Settimana 4: settimana leggera"],
      caption: "{name}: quattro settimane di serie principali",
      bump: "Il «+» significa quante rip pulite riesci. Dopo ogni quattro settimane aggiungi 2,5 kg (5 lb) al training max di distensione e panca e 5 kg (10 lb) a squat e stacco.",
    },
  },
};
