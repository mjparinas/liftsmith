import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// Siedem narzędzi z partii 3 (ty). Ta sama forma co extra/en.ts.
const rpePage: ToolPageText = {
  title: "Tabela RPE: ciężar przy każdej liczbie powtórzeń i RPE",
  description:
    "Tabela RPE i RIR: podaj swój jednopowtórzeniowy maksimum i zobacz ciężar dla 1–12 powtórzeń przy RPE 6,5–10 albo procent maksimum przy każdej liczbie.",
  name: "Tabela RPE",
  intro: "Jak ciężko powinna być seria 5 powtórzeń przy RPE 8? Wpisz maksimum i odczytaj ciężar z tabeli albo przełącz na procenty.",
  sticky: "Ciężar każdej serii, obliczony",
  mid: {
    title: "Zostaw tabelę na siłowni",
    body: "{app} ustawia ciężar każdej serii według celu rezerwy powtórzeń i dostosowuje go po poprzedniej serii.",
    button: "Zaplanuj trening",
  },
  end: {
    title: "Trenuj według wysiłku, bez matematyki",
    body: "{app} planuje serie według rezerwy powtórzeń, obniża cel w kolejnych blokach i podnosi ciężar, gdy na to zasłużysz.",
  },
  faq: [
    [
      "Co oznacza RPE w treningu?",
      "Skala subiektywnego wysiłku: jak ciężka była seria w skali 1–10. W treningu RPE 10 to brak kolejnego powtórzenia, RPE 9 to jedno w zapasie, RPE 8 to dwa i tak dalej.",
    ],
    [
      "Czym różni się RPE od RIR?",
      "Mierzą to samo z przeciwnych stron. RIR to rezerwa powtórzeń. RPE to 10 minus RIR, więc RPE 8 to RIR 2. Wielu woli liczyć pozostałe powtórzenia niż oceniać wysiłek.",
    ],
    [
      "Przy jakim RPE trenować?",
      "Większość serii roboczych to RPE 7–9 (1–3 powtórzenia w zapasie). Wystarczająco ciężko na siłę i mięśnie, z miejscem na regenerację. RPE 10 zostaw na okazjonalne testy.",
    ],
    [
      "Dlaczego tabela nie zgadza się z moimi seriami?",
      "Tabela bazuje na wzorach 1RM, które pasują większości na większości ćwiczeń, ale nie każdemu. Jeśli lepiej radzisz sobie z wysokimi powtórzeniami niż tabela, ufaj swoim seriom.",
    ],
  ],
  more: {
    heading: "Jak korzystać z tabeli RPE",
    paragraphs: [
      "Znajdź wiersz dla liczby powtórzeń i kolumnę dla docelowego wysiłku. Komórka to ciężar. Seria 5 przy RPE 8 to w praktyce wysiłek na 7 powtórzeń (5 zrobione, 2 w zapasie) — ciężar, który uniósłbyś 7 razy do upadku.",
      "Liczby pochodzą z tej samej estymaty co kalkulator 1RM: średnia Brzyckiego, Epleya i nowszego równania zależnego od ciężaru do 10 powtórzeń do upadku oraz Mayhew, Wathan i nowszego powyżej. Połówki (RPE 8,5) znaczą „może jeszcze jedno”.",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "rezerwa powtórzeń" },
    { href: "/pl/tools/one-rep-max-calculator/", label: "kalkulator 1RM" },
    { href: "/blog/should-you-train-to-failure/", label: "czy trenować do upadku?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Standardy siły: jak silny jestem?",
  description:
    "Zobacz, jak twoje wyciskanie, przysiad, martwy, wyciskanie nad głowę lub wiosłowanie wypada na tle trenujących o twojej masie, wieku i płci — z dowolnej serii.",
  name: "Standardy siły",
  intro:
    "Jak silny jestem? Wpisz niedawną serię dużego ćwiczenia i zobacz miejsce wśród trenujących jak ty: ta sama masa ciała, skorygowana o wiek i płeć.",
  sticky: "Śledź wynik siły",
  mid: {
    title: "Patrz, jak rośnie twoja pozycja",
    body: "{app} ocenia każde ćwiczenie, które logujesz, według tych samych standardów, więc widać, co jest z przodu, a co wymaga pracy.",
    button: "Zacznij logować za darmo",
  },
  end: {
    title: "Zamknij luki w sile",
    body: "{app} widzi, które ćwiczenia odstają, i planuje więcej pracy dla tych mięśni, z właściwym ciężarem w każdej serii.",
  },
  faq: [
    [
      "Jaki wycisk na ławce przy mojej wadze?",
      "Kto trenuje rok–dwa, zwykle wyciska nieco więcej niż masa ciała na jedno powtórzenie (mężczyźni) albo około dwóch trzecich (kobiety). Wybierz Wyciskanie na ławce powyżej, by zobaczyć liczby dla swojej wagi i wieku.",
    ],
    [
      "Dlaczego masa ciała ma znaczenie?",
      "Ciężsi podnoszą więcej bezwzględnie, więc porównywanie przysiadu osoby 60 kg z osobą 100 kg jest niesprawiedliwe. Standardy skalują się z masą.",
    ],
    [
      "Dlaczego korekta wieku i płci?",
      "Szczyt siły to około 23–40 lat, potem powolny spadek; kobiety zwykle podnoszą około trzech czwartych mężczyzn tej samej wagi na dolnej i dwie trzecie na górnej części ciała. Korekta porównuje podobnych.",
    ],
    [
      "Czy to ranking prawdziwych ludzi?",
      "Nie. To estymata z typowych standardów — model, gdzie są trenujący, a nie baza prawdziwych wyników. Użyj, by zobaczyć, co jest z przodu i co z tyłu, nie jako dokładną pozycję.",
    ],
  ],
  more: {
    heading: "Jak działają standardy",
    paragraphs: [
      "Seria zamienia się w szacowane 1RM tak jak w kalkulatorze. Porównujemy z tym, co typowy średniozaawansowany twojej masy podnosi w tym samym ćwiczeniu, z korektą wieku (nieco poniżej 23, ok. 1,2% rocznie po 40, więcej po 60) i płci. Trenujący rozłożeni są wokół standardu, więc wynik to odsetek, od którego prawdopodobnie jesteś silniejszy.",
      "Tabela pokazuje 1RM na każdym stopniu tego rozkładu. Percentyl 50 to typowy średniozaawansowany; 90. to silny po latach regularnego treningu.",
    ],
  },
  reading: [
    { href: "/pl/tools/one-rep-max-calculator/", label: "kalkulator 1RM" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "startowe ciężary" },
    { href: "/blog/strength-training-over-40/", label: "trening siłowy po 40." },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Kalkulator tkanki tłuszczowej: metoda miarki",
  description:
    "Oszacuj procent tkanki tłuszczowej z talii, szyi, bioder i wzrostu metodą US Navy, w cm lub calach, z typowymi kategoriami.",
  name: "Kalkulator tkanki tłuszczowej",
  intro: "Procent tkanki tłuszczowej z miarki i wzrostu, metodą US Navy — bez wagi, suwmiarki czy skanu.",
  sticky: "Śledź tkankę tłuszczową z ciężarami",
  mid: {
    title: "Z pomiarów robi się trend",
    body: "Loguj talię i szyję w {app} — jeden dotyk zapisuje dzisiejszy procent, a kalorie, FFMI i notatki trenera zostają trafne.",
    button: "Zacznij za darmo",
  },
  end: {
    title: "Schudnij z tłuszczu, zachowaj mięśnie",
    body: "{app} planuje trening pod regenerację i postęp, a trener zauważy, gdy talia lub procent idzie w złą stronę.",
  },
  faq: [
    [
      "Jak dokładna jest metoda miarki?",
      "U większości wychodzi w 3–4 punkty procentowe od DEXA. U bardzo umięśnionych bywa nieco za wysoko, bo gruba szyja i talia wyglądają jak tłuszcz we wzorze. Przy tym samym sposobie pomiaru dobrze śledzi zmiany.",
    ],
    [
      "Gdzie mierzyć?",
      "Talia na pępku, rozluźniony, po wydechu. Szyja tuż pod krtanią Adama, taśma lekko w dół z przodu. Kobiety też biodra w najszerszym miejscu. Każdy pomiar trzy razy, bierz środkową wartość.",
    ],
    [
      "Jaki procent jest zdrowy?",
      "American Council on Exercise: średnio ok. 18–24% u mężczyzn i 25–31% u kobiet, forma 14–17% i 21–24%, sportowcy niżej. Tłuszcz niezbędny ok. 2–5% (M) i 10–13% (K).",
    ],
    ["Jak często mierzyć?", "Co tydzień lub dwa, o tej samej porze i przed jedzeniem. Dzień do dnia to głównie woda."],
  ],
  more: {
    heading: "Wzór",
    paragraphs: [
      "Opublikowany przez Hodgdon i Beckett dla US Navy w 1984 r. U mężczyzn: 495 ÷ (1,0324 − 0,19077 × log(talia − szyja) + 0,15456 × log(wzrost)) − 450, w cm. U kobiet talia + biodra − szyja, z innymi stałymi. Cale najpierw na cm.",
    ],
  },
  reading: [
    { href: "/pl/tools/ffmi-calculator/", label: "kalkulator FFMI" },
    { href: "/pl/tools/tdee-calculator/", label: "kalkulator TDEE" },
    { href: "/pl/tools/macro-calculator/", label: "kalkulator makro" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "Kalkulator FFMI: indeks masy beztłuszczowej",
  description:
    "Oblicz FFMI z masy, wzrostu i tkanki tłuszczowej, znormalizowany do 1,8 m, z pasami dla płci i ile masy beztłuszczowej do następnego pasu.",
  name: "Kalkulator FFMI",
  intro: "Indeks masy beztłuszczowej: ile mięśnia na wzrost — czego BMI nie pokaże — i ile masy beztłuszczowej do następnego pasu.",
  sticky: "Obserwuj wzrost masy beztłuszczowej",
  mid: {
    title: "Twój FFMI z własnych ważeń",
    body: "{app} liczy FFMI z ostatniej wagi i tkanki tłuszczowej i mówi, ile masy beztłuszczowej do następnego pasu.",
    button: "Zacznij za darmo",
  },
  end: {
    title: "Buduj mięśnie i je utrzymaj",
    body: "{app} planuje w blokach, dodaje ciężar i powtórzenia, gdy na to zasłużysz, i robi deload, zanim zmęczenie zaszkodzi.",
  },
  faq: [
    [
      "Jaki FFMI jest dobry?",
      "U mężczyzn ok. 18–20 to średnia, 20–22 powyżej, 22–23 doskonały, 23–25 znakomity. U kobiet pasma są niżej o ok. 4. To przybliżone przewodniki.",
    ],
    [
      "Naturalny limit FFMI?",
      "Badanie Kouri z 1995: bez farmacji rzadko powyżej znormalizowanego 25, ze sterydami wielu powyżej. Kilku przekracza naturalnie — to przewodnik, nie test.",
    ],
    [
      "Co znaczy znormalizowany FFMI?",
      "Wyżsi mają więcej masy beztłuszczowej, więc do znormalizowanej wartości dodaje się 6,1 × (1,8 − wzrost w m). Ułatwia porównania.",
    ],
    [
      "Dlaczego FFMI zamiast BMI?",
      "BMI nie rozróżnia mięśnia od tłuszczu; umięśnieni często wychodzą z nadwagą. FFMI liczy tylko masę beztłuszczową.",
    ],
  ],
  more: {
    heading: "Jak to liczymy",
    paragraphs: [
      "Masa beztłuszczowa = masa × (1 − tłuszcz ÷ 100). FFMI to masa beztłuszczowa w kg ÷ wzrost², znormalizowany FFMI dodaje 6,1 × (1,8 − wzrost). Funty i cale najpierw na metryczne. Warto tyle, ile wiarygodny procent tłuszczu — mierz tak samo.",
    ],
  },
  reading: [
    { href: "/pl/tools/body-fat-calculator/", label: "kalkulator tkanki tłuszczowej" },
    { href: "/pl/tools/macro-calculator/", label: "kalkulator makro" },
    { href: "/pl/tools/strength-standards/", label: "standardy siły" },
  ],
};

const hrPage: ToolPageText = {
  title: "Kalkulator stref tętna: pięć stref",
  description: "Oblicz maksymalne tętno z wieku i pięć stref treningowych — jako % maksimum albo rezerwy tętna ze spoczynkowym.",
  name: "Kalkulator stref tętna",
  intro: "Maksymalne tętno i pięć stref z wieku lub własnego maksimum, z rezerwą tętna, jeśli znasz spoczynkowe.",
  sticky: "Tętno przy każdej serii",
  mid: {
    title: "Tętno na żywo podczas treningu",
    body: "{app} czyta pasek lub zegarek na treningu, pokazuje tętno w każdej serii i może skrócić odpoczynek po regeneracji.",
    button: "Zacznij za darmo",
  },
  end: {
    title: "Odpoczywaj tyle, ile trzeba — nie dłużej",
    body: "{app} mierzy odpoczynek, czyta regenerację z tętna i snu i dopasowuje trening dnia.",
  },
  faq: [
    [
      "Jak liczymy maksymalne tętno?",
      "Z wieku wzorem Tanaki: 208 − 0,7 × wiek — dokładniejszym u dorosłych niż stare 220 − wiek. Wzory mogą się mylić o 10 uderzeń; jeśli przy wysiłku było wyżej, użyj tej liczby.",
    ],
    [
      "Co to rezerwa tętna?",
      "Różnica między spoczynkowym a maksymalnym. Strefy z rezerwy (Karvonen) podążają za formą: niższe spoczynkowe przesuwają strefy.",
    ],
    [
      "Do czego pięć stref?",
      "Strefa 1: regeneracja i rozgrzewka; 2: lekkie cardio z rozmową; 3: stała, trudniejsza praca; 4: ciężkie interwały; 5: maksymalny wysiłek na minutę–dwie.",
    ],
    [
      "Jak tętno pomaga przy ciężarach?",
      "Między ciężkimi seriami powrót tętna ku górze strefy 2 to sygnał, że można zacząć następną. Pokazuje też, jak ciężki był obwód lub finisher.",
    ],
  ],
  more: {
    heading: "Strefy",
    paragraphs: [
      "Strefy to 50–60, 60–70, 70–80, 80–90 i 90–100% maksymalnego tętna. Przy rezerwie każdy procent dotyczy przedziału spoczynek–maksimum, dodanego do spoczynkowego.",
    ],
  },
  reading: [
    { href: "/pl/tools/interval-timer/", label: "timer interwałowy" },
    { href: "/pl/tools/tdee-calculator/", label: "kalkulator TDEE" },
    { href: "/blog/", label: "blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Timer interwałowy: EMOM, Tabata i własne rundy",
  description:
    "Darmowy timer online do EMOM, Tabaty i własnych rund pracy i odpoczynku, z odliczaniem, dźwiękami przed zmianą i bez rejestracji.",
  name: "Timer interwałowy",
  intro:
    "EMOM, Tabata lub własne rundy pracy i odpoczynku, z 5-sekundowym odliczaniem i dźwiękiem przed każdą zmianą. Trzyma czas także w tle.",
  sticky: "Timer, który startuje sam",
  mid: {
    title: "Timer odpoczynku, który startuje sam",
    body: "W {app} timer odpoczynku rusza, gdy logujesz serię, odlicza na ekranie blokady i zegarku, a timer interwałowy jest pod jednym dotknięciem.",
    button: "Zacznij za darmo",
  },
  end: {
    title: "Dokończ mocno",
    body: "{app} planuje podnoszenie i dodaje finishery kondycyjne, gdy masz czas, logując każdą serię i rundę.",
  },
  faq: [
    [
      "Co to EMOM?",
      "Every minute on the minute: na początku każdej minuty robisz serię, reszta minuty to odpoczynek. Szybsza seria = dłuższy odpoczynek. Dziesięć rund to dziesięć minut.",
    ],
    [
      "Co to trening Tabata?",
      "Osiem rund po 20 s pracy i 10 s odpoczynku, łącznie 4 minuty. Z badań Izumi Tabaty z 1996 o treningu interwałowym.",
    ],
    [
      "Czy timer działa po zmianie karty?",
      "Tak. Liczy pozycję od startu, więc tło lub uśpiony ekran nie psują czasu. Dźwięki mogą poczekać do powrotu — zależy od przeglądarki.",
    ],
    ["Czy to kosztuje?", "Nie. Za darmo, bez konta; nic z wpisów nie jest zapisywane ani wysyłane."],
  ],
  reading: [
    { href: "/pl/tools/heart-rate-zone-calculator/", label: "kalkulator stref tętna" },
    { href: "/pl/tools/warm-up-calculator/", label: "kalkulator rozgrzewki" },
    { href: "/blog/", label: "blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Kalkulator training max: fale czterotygodniowe",
  description:
    "Oblicz training max i każdą główną serię dla fal czterech tygodni przy przysiadzie, wyciskaniu, martwym i pressie: piątki, trójki, 5-3-1 i tydzień lekki.",
  name: "Kalkulator training max",
  intro:
    "Training max i każda główna seria dla fal czterech tygodni przy przysiadzie, wyciskaniu, martwym i pressie nad głowę, zaokrąglone do talerzy, które możesz założyć.",
  sticky: "Fale, które idą same",
  mid: {
    title: "Cały program za ciebie",
    body: "Darmowy program Fal training max w {app} liczy te serie co tydzień, loguje powtórzenia ostatniej serii i podnosi training max, gdy na to zasłużysz.",
    button: "Zacznij za darmo",
  },
  end: {
    title: "Powoli, stabilnie, mocno",
    body: "{app} prowadzi takie stałe programy za darmo, z talerzami przy każdej serii i timerem odpoczynku, który startuje sam.",
  },
  faq: [
    [
      "Co to training max?",
      "Liczba trochę poniżej prawdziwego 1RM, zwykle 90%, od której biorą się procenty tygodnia. Lżej niż rekord daje miejsce na miesiące progresu.",
    ],
    [
      "Jak działają cztery tygodnie?",
      "Tydzień 1: trzy serie po 5 przy 65, 75 i 85% TM. Tydzień 2: trójki przy 70, 80 i 90%. Tydzień 3: 5, 3 i 1 przy 75, 85 i 95%. Ostatnia seria każdego tygodnia na tyle czystych powtórzeń, ile się da. Tydzień 4 lekki, 40–60%.",
    ],
    [
      "Kiedy podnieść training max?",
      "Co cztery tygodnie: ok. 2,5 kg (5 lb) na wycisk i press, 5 kg (10 lb) na przysiad i martwy. Jeśli nie dowioziesz powtórzeń na końcówkach, zejdź do 90% poprzedniego.",
    ],
    [
      "Skąd to pochodzi?",
      "Fale bazują na popularnym programie Jima Wendlera; nazwa należy do autora. Ten kalkulator i nasz program to własna interpretacja.",
    ],
  ],
  reading: [
    { href: "/pl/tools/one-rep-max-calculator/", label: "kalkulator 1RM" },
    { href: "/pl/tools/plate-calculator/", label: "kalkulator talerzy" },
    { href: "/pl/tools/warm-up-calculator/", label: "kalkulator rozgrzewki" },
  ],
};

export const PL_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "Twoje 1RM ({unit})",
      maxAria: "1RM",
      show: "Pokaż",
      pct: "% maksimum",
      captionWeight: "Ciężar w {unit}, zaokrąglony do {step} w każdej serii (wiersze: powtórzenia; kolumny: RPE, pod spodem RIR).",
      captionPct: "Udział twojego 1RM w każdej serii (wiersze: powtórzenia; kolumny: RPE, pod spodem RIR).",
      reps: "Powt.",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "Jednostki i płeć",
      man: "Mężczyzna",
      woman: "Kobieta",
      lift: "Ćwiczenie",
      lifts: {
        "back-squat": "Przysiad",
        "bench-press": "Wyciskanie",
        deadlift: "Martwy",
        "overhead-press": "Press",
        "barbell-row": "Wiosłowanie",
      },
      bw: "Masa ciała ({unit})",
      bwAria: "masa ciała",
      age: "Wiek",
      ageAria: "wiek",
      weight: "Uniesiony ciężar ({unit})",
      weightAria: "uniesiony ciężar",
      reps: "Powtórzenia (do upadku)",
      repsAria: "powtórzenia",
      e1rm: "Szacowane 1RM {weight}",
      noE1rm: "–",
      standing: "Silniejszy niż ok. {n}% trenujących jak ty",
      enterSet: "Wpisz serię, by zobaczyć pozycję",
      tableCaption: "Szacowane 1RM na każdym percentylu dla masy, wieku i płci",
      typical: "50. (typowy średniozaawansowany)",
      nth: "{n}.",
      note: "Estymata z typowych standardów, nie ranking prawdziwych ludzi. Porównanie jak do jak: ta sama masa, korekta wieku i płci.",
      nextGoal: "+{gap} do twojej estymaty daje {n}. percentyl.",
      topBand: "To powyżej 95. percentyla, szczyt tej tabeli. Świetna siła: teraz ją utrzymaj.",
      median: "Środkowy ćwiczący w Liftsmith twojej płci i masy ciała ma estymatę {weight} (z {n} osób).",
      medianBehind: "Brakuje ci {gap}.",
      medianPast: "Wyprzedzasz go o {gap}.",
      medianLevel: "Jesteś na jego poziomie.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "Jednostki",
      cm: "Centymetry",
      inches: "Cale",
      sex: "Płeć",
      female: "Kobieta",
      male: "Mężczyzna",
      height: "Wzrost",
      waist: "Talia, na pępku",
      neck: "Szyja, pod krtanią Adama",
      hips: "Biodra, w najszerszym miejscu",
      check: "Sprawdź pomiary",
      women: "kobiety",
      men: "mężczyźni",
      range: "{from}–{to}%",
      andUp: "{from}% i więcej",
      note: "Kategorie American Council on Exercise. Metoda miarki zwykle w 3–4 pkt od DEXA; u bardzo umięśnionych bywa nieco za wysoko.",
      labels: {
        essential: "Tłuszcz niezbędny",
        athletic: "Sportowy",
        fit: "Sprawny",
        average: "Średni",
        high: "Wysoki",
      },
    },
  },
  "ffmi-calculator": {
    page: ffmiPage,
    ui: {
      units: "Jednostki",
      metric: "Metryczne",
      imperial: "Imperialne",
      sex: "Płeć",
      female: "Kobieta",
      male: "Mężczyzna",
      weightKg: "Masa (kg)",
      weightLb: "Masa (lb)",
      heightCm: "Wzrost (cm)",
      heightIn: "Wzrost (cale)",
      fat: "Tkanka tłuszczowa (%)",
      lean: "Masa beztłuszczowa {lean}.",
      before: "Przed korektą wzrostu: {n}.",
      next: "Około {lean} masy beztłuszczowej więcej do {band}.",
      women: "kobiety",
      men: "mężczyźni",
      under: "poniżej {n}",
      range: "{from}–{to}",
      andUp: "{n} i więcej",
      labels: {
        below: "Poniżej średniej",
        average: "Średnia",
        above: "Powyżej średniej",
        excellent: "Doskonały",
        superior: "Znakomity",
        rare: "Rzadkie bez farmacji",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "Wiek",
      max: "Maksymalne tętno (uderz./min)",
      estimated: "Z wieku: 208 − 0,7 × {age} = {max}.",
      own: "Własna liczba.",
      useEstimate: "Użyj estymaty",
      method: "Metoda",
      ofMax: "% maksimum",
      reserve: "Rezerwa tętna",
      resting: "Tętno spoczynkowe (uderz./min)",
      zone: "Strefa {n} · {name}",
      underZone2: "Między ciężkimi seriami zacznij następną, gdy tętno spadnie poniżej ok. {bpm} uderz./min — góra strefy 2.",
      zones: [
        ["Regeneracja", "Rozgrzewka, schłodzenie, chodzenie między seriami."],
        ["Wytrzymałość", "Lekkie cardio z rozmową — baza regeneracji między seriami."],
        ["Tempo", "Stałe cardio, które robi wrażenie pracy."],
        ["Próg", "Ciężkie interwały i obwody."],
        ["Maksimum", "Maksymalny wysiłek, najwyżej minuta–dwie."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "Rodzaj",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "Własny" },
      every: "Co (sekundy)",
      work: "Praca (sekundy)",
      rest: "Odpoczynek (sekundy)",
      rounds: "Rundy",
      total: "Łącznie {time}, z 5-sekundowym odliczaniem.",
      phases: { ready: "Przygotuj się", work: "Praca", rest: "Odpoczynek", done: "Koniec" },
      waiting: "Gotowy, gdy ty",
      roundOf: "Runda {round} z {of}",
      workRound: "Praca, runda {round} z {of}",
      start: "Start",
      pause: "Pauza",
      resume: "Wznów",
      reset: "Reset",
      again: "Od nowa",
      finished: "Rundy: {rounds} · Praca: {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "Jednostki",
      tm: "Training max",
      pct90: "90% maksimum",
      pct85: "85% maksimum",
      hint: "Zacznij od 90%. Jeśli ostatnia jedynka w tygodniu 3 nie wychodzi z zapasem, użyj 85%.",
      lifts: ["Przysiad", "Wyciskanie", "Martwy", "Press nad głowę"],
      max: "Maks. {name} ({unit})",
      tmLine: "Training max {weight} {unit}",
      weeks: ["Tydz. 1: piątki", "Tydz. 2: trójki", "Tydz. 3: 5, 3, 1", "Tydz. 4: tydzień lekki"],
      caption: "{name}: cztery tygodnie serii głównych",
      bump: "„+” to tyle czystych powtórzeń, ile dasz radę. Co cztery tygodnie +2,5 kg (5 lb) na wycisk i press, +5 kg (10 lb) na przysiad i martwy.",
    },
  },
};
