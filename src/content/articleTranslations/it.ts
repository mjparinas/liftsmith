// Article translations: it.
import type { LanguageArticles } from "./types";

const data: LanguageArticles = {
  words: {
    tip: "Consiglio:",
    updated: "Aggiornato il",
    minutes: "{n} min di lettura",
    free: "Inizia gratis, senza bisogno di un account.",
    questions: "Domande",
    editorial: "Come scriviamo e controlliamo i nostri articoli: [standard editoriali](/editorial-standards/).",
    keepReading: "Continua a leggere",
    inEnglish: "in inglese",
    tryApp: "Prova l'app",
    heroAlt: "{title}: la figura 3D di Liftsmith accanto al titolo",
    figureAlt: "{name} mostrato dalla figura 3D di Liftsmith a metà ripetizione, con i muscoli principali evidenziati: {muscles}",
    figureCaption: "{name}, dalla dimostrazione 3D nell'app. Muscoli più coinvolti: {muscles}.",
    homeArticles: "Articoli e guide di allenamento",
    topics: {
      workouts: "Allenamenti",
      programming: "Programmazione",
      strength: "Forza",
      beginners: "Principianti",
      "home-workouts": "Allenamenti a casa",
      recovery: "Recupero",
      nutrition: "Nutrizione",
      tracking: "Monitoraggio e progressi",
      coaching: "Coaching",
    },
    cta: {
      plan: {
        title: "Ricevi un allenamento pianificato per te oggi",
        body: "Liftsmith sceglie esercizi, serie, ripetizioni e pesi in base alla tua attrezzatura e al tuo recupero, poi li fa progredire a ogni sessione.",
        button: "Ottieni l'allenamento di oggi",
      },
      time: {
        title: "Scegli i minuti e ricevi un allenamento",
        body: "Imposta Liftsmith su 20, 30 o 45 minuti e creerà un allenamento adatto, riscaldamento e recupero inclusi.",
        button: "Crea un allenamento breve",
      },
      home: {
        title: "Un piano creato per la tua palestra di casa",
        body: "Di' a Liftsmith cosa possiedi, fino ai singoli dischi e manubri, e ogni allenamento userà solo quello.",
        button: "Pianifica i miei allenamenti a casa",
      },
      bodyweight: {
        title: "Allenamenti completi senza attrezzatura",
        body: "Scegli la palestra a corpo libero in Liftsmith e ricevi un piano completo per ogni muscolo, con varianti più difficili man mano che diventi più forte.",
        button: "Inizia un piano a corpo libero",
      },
      progress: {
        title: "Scopri esattamente cosa sollevare la prossima volta",
        body: "Liftsmith aggiunge una ripetizione o un incremento di peso quando te lo guadagni e riduce il carico quando non raggiungi l'obiettivo, così ogni sessione ti fa progredire.",
        button: "Inizia a progredire",
      },
    },
    screens: {
      today: {
        alt: "La schermata Oggi di Liftsmith: l'allenamento previsto per oggi con ogni esercizio, le sue serie e il motivo per cui è stato scelto",
        caption: "Oggi in Liftsmith: l'allenamento è pianificato prima che tu apra l'app, con un motivo accanto a ogni esercizio.",
      },
      progress: {
        alt: "La schermata Progressi di Liftsmith: cosa fare dopo, massimali stimati in aumento e serie per muscolo di questa settimana",
        caption: "Progressi: prima cosa fare dopo, poi i tuoi massimali stimati e le serie di questa settimana.",
      },
      training: {
        alt: "Le impostazioni di allenamento di Liftsmith: obiettivo, giorni a settimana, durata dell'allenamento, opzioni degli allenamenti adattivi e superserie",
        caption: "Impostazioni › Allenamento: il tuo obiettivo, i giorni, i minuti e come vengono creati gli allenamenti adattivi.",
      },
      plates: {
        alt: "Il calcolatore di dischi di Liftsmith: quali dischi mettere su ogni lato del bilanciere per raggiungere un peso obiettivo",
        caption: "Strumenti › Dischi: cosa mettere su ogni lato del bilanciere, usando i dischi della tua palestra.",
      },
      gyms: {
        alt: "Palestre e attrezzatura in Liftsmith: l'attrezzatura, i dischi e i bilancieri di ogni palestra",
        caption: "Palestre e attrezzatura: di' all'app cosa c'è nella tua palestra e ogni allenamento userà solo quello.",
      },
      warmup: {
        alt: "Il calcolatore di riscaldamento di Liftsmith: serie graduali fino al primo peso di lavoro",
        caption: "Strumenti › Riscaldamento: serie graduali fino al primo peso di lavoro, con pesi che puoi comporre con i tuoi dischi.",
      },
    },
  },
  articles: {
    "/blog/beginner-gym-workout-plan/": {
      source: "01f332cf",
      text: {
        title: "Le tue prime 8 settimane in palestra: un piano per principianti",
        seoTitle: "Piano di allenamento per principianti: 3 giorni, 8 settimane",
        description:
          "Un piano gratuito per principianti in palestra: tre giorni di total body a settimana per 8 settimane, esercizi, serie, ripetizioni e pesi iniziali.",
        tag: "Principianti",
        "body.0.p":
          "Quando inizi fai i progressi più rapidi di sempre. Non ti serve un programma complicato. Ti servono pochi buoni esercizi, tre giorni a settimana e un modo chiaro per aumentare il peso.",
        "body.1.h2": "Il piano",
        "body.2.p": "Allenati tre giorni non consecutivi (lunedì, mercoledì e venerdì vanno bene). Alterna due allenamenti:",
        "body.3.p":
          "**Allenamento A:** [goblet squat](/exercises/goblet-squat/) 3×8-12, [panca piana con manubri](/exercises/db-bench-press/) 3×8-12, [rematore con manubrio a un braccio](/exercises/db-row/) 3×8-12, [plank](/exercises/plank/) 3×30 s.",
        "body.4.p":
          "**Allenamento B:** [stacco rumeno](/exercises/db-rdl/) con manubri 3×8-12, [lat machine](/exercises/lat-pulldown/) 3×8-12, [lento con manubri da seduto](/exercises/db-shoulder-press/) 3×8-12, [affondo all'indietro](/exercises/reverse-lunge/) 2×10 per gamba.",
        "body.5.p": "Riposa circa 2 minuti tra le serie. Ogni sessione dura da 45 a 60 minuti, riscaldamento compreso.",
        "body.7.h2": "Scegliere i pesi iniziali",
        "body.8.p":
          "Inizia con un peso più leggero di quanto pensi. Le prime due settimane servono a fare pratica. Scegli un peso che potresti sollevare per circa 12-14 ripetizioni e fanne 10. Se è stato facile, aumenta la volta successiva. Nessuno si fa male iniziando con un peso troppo leggero.",
        "body.9.h2": "Aumentare il peso",
        "body.10.p":
          "Usa la [doppia progressione](/guides/progressive-overload/): quando fai 12 ripetizioni in ogni serie, aumenta il peso del minimo incremento possibile e torna a 8. La maggior parte dei principianti aumenta il peso ogni una o due settimane in tutti gli esercizi, per mesi.",
        "body.11.h2": "Dopo 8 settimane",
        "body.12.p":
          "Quando i movimenti diventano naturali, inizia a passare agli esercizi con il bilanciere: lo [squat con bilanciere](/exercises/back-squat/), la [panca piana](/exercises/bench-press/) e lo [stacco da terra](/exercises/deadlift/). Ti permettono di aggiungere più peso a piccoli passi per anni.",
        "body.13.tip":
          "Annota tutto. I principianti progrediscono così in fretta che, se provi a indovinare i numeri della settimana scorsa, finisci per sollevare troppo poco o troppo.",
        "body.14.h2": "Lascia perdere la pianificazione",
        "body.15.p":
          "Di' a Liftsmith che sei alle prime armi, quale attrezzatura hai e quanti giorni puoi allenarti: creerà ogni allenamento per te, con pesi iniziali stimati in base al tuo peso corporeo e alla tua esperienza, impostati su valori piuttosto leggeri per la prima sessione. Se la prima sessione mostra che erano troppo leggeri, quella successiva si adegua subito.",
      },
    },
    "/blog/30-minute-strength-workout/": {
      source: "1095801c",
      text: {
        title: "Allenamenti di 30 minuti che aumentano comunque la forza",
        seoTitle: "Allenamento di forza di 30 minuti: 3 sessioni rapide",
        description:
          "Tre allenamenti di forza di 30 minuti da fare oggi e come rendere efficace una sessione breve: esercizi base, abbinamenti, riscaldamento e recupero.",
        tag: "Allenamenti brevi",
        "body.0.p":
          "Trenta minuti bastano per fare progressi reali se li dedichi alle cose giuste. Il segreto non è lavorare di più. È eliminare ciò che non conta.",
        "body.1.h2": "Cinque regole per le sessioni brevi",
        "body.2.ol.0":
          "**Scegli esercizi multiarticolari** che allenano più muscoli insieme: squat, spinte, rematori e movimenti di cardine dell'anca.",
        "body.2.ol.1":
          "**Abbina esercizi** che non entrano in conflitto e svolgili alternandoli. Leggi [le superserie spiegate](/blog/supersets-explained/).",
        "body.2.ol.2": "**Meno serie di riscaldamento:** aumenta gradualmente il peso solo per il primo esercizio.",
        "body.2.ol.3": "**Da due a tre serie impegnative** per esercizio. Le prime serie ti danno la maggior parte dei benefici.",
        "body.2.ol.4":
          "**Allenati più spesso:** tre sessioni da 30 minuti sono meglio di una sessione da 90 minuti per cui non trovi tempo.",
        "body.4.h2": "Tre esempi di allenamenti di 30 minuti",
        "body.5.p":
          "**Total body A:** [goblet squat](/exercises/goblet-squat/) abbinato al [rematore con manubrio a un braccio](/exercises/db-row/), 3 giri; poi [panca piana con manubri](/exercises/db-bench-press/) abbinata allo [stacco rumeno con manubri](/exercises/db-rdl/), 3 giri.",
        "body.6.p":
          "**Total body B (bilanciere):** [squat con bilanciere](/exercises/back-squat/) 3 serie, poi [panca piana](/exercises/bench-press/) abbinata al [rematore con bilanciere](/exercises/barbell-row/), 3 giri.",
        "body.7.p":
          "**Senza attrezzatura:** [split squat](/exercises/split-squat/) con [piegamenti](/exercises/push-up/), poi [stacco rumeno su una gamba](/exercises/single-leg-rdl/) con [rematore con asciugamano alla porta](/exercises/towel-row/), 3 giri ciascuno, più un [plank](/exercises/plank/).",
        "body.8.tip":
          "Organizzati prima di arrivare. Girare tra le macchine decidendo cosa fare dopo è il modo in cui le sessioni brevi vanno sprecate.",
        "body.9.h2": "Lascia che l'app si adatti al tempo che hai",
        "body.10.p":
          "Imposta la durata dell'allenamento in Liftsmith su 30 minuti e l'app creerà un piano adatto, contando serie di riscaldamento, recupero e tempo di preparazione. Sposta il cursore e aggiungerà o toglierà esercizi alla fine, invece di rimescolare tutto. Se ti resta poco tempo a metà allenamento, Pro può ridurre il resto del piano ai minuti che ti rimangono.",
      },
    },
    "/blog/home-gym-dumbbell-workout/": {
      source: "33107e46",
      text: {
        title: "Allenamenti a casa con soli manubri per costruire vera forza",
        seoTitle: "Allenamento a casa con manubri: piano total body",
        description:
          "Come allenare ogni muscolo solo con manubri e una panca: i migliori esercizi, un piano settimanale e come continuare a progredire con pochi manubri.",
        tag: "Palestra di casa",
        "body.0.p":
          "Una coppia di manubri regolabili e una panca possono aiutarti a costruire un fisico notevole. Perdi una parte dei carichi pesanti che consente un bilanciere, ma guadagni ampiezza di movimento, equilibrio e la possibilità di allenare un lato alla volta.",
        "body.1.h2": "Gli esercizi",
        "body.3.h2": "Un piano di tre giorni",
        "body.4.p":
          "**Giorno 1:** panca piana con manubri, rematore a un braccio, goblet squat, alzate laterali, curl. **Giorno 2:** split squat bulgaro, stacco rumeno, spinte su panca inclinata, aperture per deltoidi posteriori. **Giorno 3:** lento da seduto, rematore con appoggio sul petto, affondi camminati, estensioni sopra la testa, curl a martello. Tre o quattro serie per esercizio, da 8 a 15 ripetizioni.",
        "body.6.h2": "Progredire quando i manubri non bastano più",
        "body.7.p":
          "Allenare pesantemente le gambe è la parte difficile con i manubri. Quando i goblet squat diventano facili, passa al lavoro su una gamba: gli [split squat bulgari](/exercises/bulgarian-split-squat/) raddoppiano il carico su ogni gamba. Altri trucchi:",
        "body.8.ul.0": "**Aggiungi ripetizioni** fino a circa 20, poi rendi l'esercizio più difficile anziché più pesante.",
        "body.8.ul.1": "**Rallenta la discesa** portandola a tre o quattro secondi.",
        "body.8.ul.2": "**Fai una pausa** nel punto più difficile, come il punto più basso di uno squat.",
        "body.8.ul.3": "**Lavora un lato alla volta:** rematori a un braccio, stacchi rumeni su una gamba, spinte a un braccio.",
        "body.9.tip":
          "Compra per prima la coppia di manubri di cui sentirai davvero la mancanza. Per la maggior parte delle persone è una coppia più pesante per gambe e rematori.",
        "body.10.h2": "Pianifica in base a ciò che possiedi davvero",
        "body.11.p":
          "Scegli «Palestra di casa» in Liftsmith, indica quali manubri possiedi e ogni peso suggerito sarà uno che puoi davvero usare. La schermata Palestre suggerisce anche cosa comprare dopo: i dischi o l'attrezzatura che sbloccherebbero più nuovi esercizi o incrementi di peso più piccoli, senza link a negozi né scelte sponsorizzate.",
      },
    },
    "/blog/no-equipment-strength-workout/": {
      source: "252c97da",
      text: {
        title: "Allenamento di forza senza attrezzatura",
        seoTitle: "Forza senza attrezzi: esercizi e piano settimanale",
        description:
          "Come aumentare la forza a casa, in hotel o in un parco senza attrezzatura: gli esercizi chiave, come renderli più difficili e un semplice piano settimanale.",
        tag: "Corpo libero",
        "body.0.p":
          "Puoi diventare forte solo con il tuo corpo e il pavimento. Il trucco è lo stesso che con i pesi: continua a rendere il lavoro più difficile. Senza dischi da aggiungere, lo fai cambiando esercizio.",
        "body.1.h2": "Gli esercizi",
        "body.3.h2": "Aumenta la difficoltà strada facendo",
        "body.4.p": "Quando riesci a fare circa 15-20 ripetizioni ben eseguite, passa al livello successivo:",
        "body.5.ul.0":
          "**Spinta:** [piegamenti al muro](/exercises/wall-push-up/) → [piegamenti](/exercises/push-up/) → [piegamenti con piedi rialzati](/exercises/decline-push-up/) → [piegamenti in avanti](/exercises/pseudo-planche-push-up/).",
        "body.5.ul.1":
          "**Gambe:** [squat a corpo libero](/exercises/bodyweight-squat/) → [split squat](/exercises/split-squat/) → [shrimp squat](/exercises/shrimp-squat/) → [squat su una gamba](/exercises/pistol-squat/).",
        "body.5.ul.2":
          "**Cardine dell'anca:** [ponte glutei](/exercises/glute-bridge/) → [stacco rumeno su una gamba](/exercises/single-leg-rdl/) → [nordic curl](/exercises/nordic-curl/).",
        "body.5.ul.3":
          "**Trazione:** un [rematore con asciugamano alla porta](/exercises/towel-row/) e una sbarra per trazioni, se puoi installarne una.",
        "body.7.h2": "Un piano semplice",
        "body.8.p":
          "Tre giorni a settimana, total body: un esercizio di spinta, uno di trazione, uno squat, un movimento di cardine dell'anca e uno per il core, tre serie ciascuno, fermandoti una o due ripetizioni prima del cedimento. Scendere lentamente (tre secondi in discesa) rende più efficaci le ripetizioni facili.",
        "body.9.tip":
          "La trazione è il punto debole dell'allenamento a corpo libero. Se puoi, procurati una sbarra per trazioni o un paio di anelli: ti permettono di fare trazioni con presa prona e supina, e rematori.",
        "body.10.h2": "Un piano completo con il peso del corpo",
        "body.11.p":
          "La palestra «Corpo libero» di Liftsmith crea allenamenti completi per ogni muscolo principale senza alcuna attrezzatura, e il programma Abilità a corpo libero porta ogni movimento su una scala di passaggi più difficili man mano che raggiungi le ripetizioni previste.",
      },
    },
    "/guides/progressive-overload/": {
      source: "c0ef7aa8",
      text: {
        title: "Sovraccarico progressivo: come diventare sempre più forte",
        description:
          "Sovraccarico progressivo spiegato: come progredire, la doppia progressione passo dopo passo, quanto velocemente aumentare il peso e cosa fare se ti blocchi.",
        tag: "Progressi",
        "body.0.p":
          "Il sovraccarico progressivo consiste nel chiedere un po' di più al tuo corpo nel corso del tempo. Se sollevi sempre lo stesso peso per le stesse ripetizioni, il tuo corpo non ha motivo di cambiare. Aggiungi una ripetizione qui e qualche chilo là, e continuerà ad adattarsi. È il principio che tutti i buoni programmi hanno in comune.",
        "body.1.h2": "I modi per progredire",
        "body.2.ul.0": "**Più peso** per le stesse ripetizioni: il metodo classico e il segno più chiaro che sei più forte.",
        "body.2.ul.1":
          "**Più ripetizioni** con lo stesso peso: il modo più semplice per progredire quando il salto di peso successivo è troppo grande.",
        "body.2.ul.2": "**Più serie** per un muscolo nell'arco della settimana: più lavoro totale, fino a quanto riesci a recuperare.",
        "body.2.ul.3":
          "**Ripetizioni migliori:** uno squat più profondo, una discesa controllata, una pausa. Più difficile con lo stesso peso.",
        "body.2.ul.4": "**Meno recupero** per lo stesso lavoro: una leva minore, utile soprattutto per la condizione fisica.",
        "body.3.p": "Per la maggior parte delle persone, ripetizioni e peso fanno quasi tutto il lavoro.",
        "body.4.h2": "Doppia progressione, passo dopo passo",
        "body.5.p":
          "La doppia progressione è il modo più affidabile per applicare questo principio settimana dopo settimana. Scegli un intervallo di ripetizioni, per esempio da 6 a 10:",
        "body.6.ol.0": "Inizia con un peso che riesci a sollevare per 6 ripetizioni in ogni serie, tenendone una o due di riserva.",
        "body.6.ol.1": "A ogni sessione, cerca di aggiungere una ripetizione alle tue serie.",
        "body.6.ol.2": "Quando fai 10 ripetizioni in ogni serie, aggiungi il minimo incremento di peso possibile e torna a 6.",
        "body.6.ol.3": "Se ti mancano due o più ripetizioni, fai un passo indietro e ricomincia a progredire.",
        "body.7.p": "Sai sempre cosa fare dopo, e il peso aumenta solo quando te lo sei guadagnato.",
        "body.9.h2": "Quanto velocemente dovrebbe aumentare il peso?",
        "body.10.ul.0":
          "**I principianti** spesso possono aumentare il peso a ogni sessione per i primi mesi, soprattutto nello squat e nello stacco da terra.",
        "body.10.ul.1": "**Gli intermedi** di solito progrediscono di settimana in settimana o nell'arco di un blocco.",
        "body.10.ul.2": "**Gli avanzati** possono aver bisogno di un intero blocco per aggiungere qualche chilo a un esercizio principale.",
        "body.11.p":
          "I dischi piccoli aiutano molto. Passare da 60 a 62,5 kg è un aumento del 4%; da 60 a 65 kg è dell'8%, difficile da ripetere. Se nella tua palestra i salti sono grandi, usa le ripetizioni per colmare la differenza. Il [calcolatore di dischi](/tools/plate-calculator/) mostra quali pesi puoi comporre con i tuoi dischi.",
        "body.12.h2": "Quando i progressi si fermano",
        "body.13.p":
          "Prima o poi tutti si bloccano. Prima di cambiare tutto, controlla le basi: dormi abbastanza, mangi abbastanza proteine, recuperi a sufficienza tra le serie e fai abbastanza serie settimanali per quel muscolo? Poi prova un cambiamento alla volta, come un breve ritorno a un peso più leggero, un intervallo di ripetizioni diverso o una [settimana di scarico](/guides/deload-week/). Approfondisci in [come superare uno stallo nella forza](/blog/how-to-break-a-strength-plateau/).",
        "body.14.tip":
          "Registra le tue serie. Non puoi aggiungere una ripetizione al numero della settimana scorsa se non sai quale fosse.",
        "body.15.h2": "Come lo gestisce Liftsmith",
        "body.16.p":
          "Liftsmith applica per te la doppia progressione, tenendo conto degli obiettivi di sforzo del tuo blocco. Ogni serie è precompilata con il peso e le ripetizioni successivi, arrotondati a ciò che puoi comporre con i tuoi dischi. Completa ogni serie e la sessione successiva aggiunge una ripetizione; raggiungi il limite superiore dell'intervallo e il peso aumenta di un incremento che puoi caricare. Se ti mancano due o più ripetizioni, l'app fa un passo indietro. Tocca «Perché?» sotto qualsiasi obiettivo per vedere il ragionamento in parole semplici.",
        "faq.0.q": "Che cos'è il sovraccarico progressivo?",
        "faq.0.a":
          "Chiedere gradualmente di più ai tuoi muscoli nel corso del tempo, di solito aggiungendo ripetizioni o peso, affinché continuino ad adattarsi.",
        "faq.1.q": "Quanto peso dovrei aggiungere ogni settimana?",
        "faq.1.a":
          "Il minimo incremento consentito dai tuoi dischi, e solo dopo aver raggiunto il limite superiore del tuo intervallo di ripetizioni in ogni serie.",
        "faq.2.q": "E se non riesco ad aumentare il peso?",
        "faq.2.a":
          "Aggiungi prima ripetizioni. Quando anche le ripetizioni si bloccano, controlla sonno, alimentazione, recupero e serie settimanali, poi prova un breve ritorno a un peso inferiore o uno scarico.",
      },
    },
  },
};

export default data;
