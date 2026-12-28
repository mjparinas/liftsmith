// Article translations: pl.
import type { LanguageArticles } from "./types";

const data: LanguageArticles = {
  words: {
    tip: "Wskazówka:",
    updated: "Zaktualizowano",
    minutes: "Czas czytania: {n} min",
    free: "Zacznij za darmo, bez zakładania konta.",
    questions: "Pytania",
    editorial: "Jak piszemy i sprawdzamy nasze artykuły: [standardy redakcyjne](/editorial-standards/).",
    keepReading: "Czytaj dalej",
    inEnglish: "po angielsku",
    tryApp: "Wypróbuj aplikację",
    heroAlt: "{title}: figura 3D Liftsmith obok tytułu",
    figureAlt: "{name} — figura 3D Liftsmith w połowie powtórzenia, z wyróżnionymi głównymi mięśniami: {muscles}",
    figureCaption: "{name} — z demonstracji 3D w aplikacji. Najmocniej pracują: {muscles}.",
    homeArticles: "Artykuły i poradniki treningowe",
    topics: {
      workouts: "Treningi",
      programming: "Planowanie treningów",
      strength: "Siła",
      beginners: "Początkujący",
      "home-workouts": "Treningi w domu",
      recovery: "Regeneracja",
      nutrition: "Odżywianie",
      tracking: "Zapisywanie i postępy",
      coaching: "Trening z trenerem",
    },
    cta: {
      plan: {
        title: "Otrzymaj trening zaplanowany dla ciebie na dziś",
        body: "Liftsmith dobiera ćwiczenia, serie, powtórzenia i ciężary na podstawie twojego sprzętu i regeneracji, a następnie zwiększa obciążenie na każdym treningu.",
        button: "Pobierz dzisiejszy trening",
      },
      time: {
        title: "Wybierz liczbę minut i otrzymaj trening",
        body: "Ustaw Liftsmith na 20, 30 lub 45 minut, a aplikacja ułoży pasujący trening, razem z rozgrzewką i odpoczynkiem.",
        button: "Ułóż krótki trening",
      },
      home: {
        title: "Plan stworzony dla twojej domowej siłowni",
        body: "Powiedz Liftsmith, co masz, z dokładnością do talerzy i hantli, a każdy trening wykorzysta tylko to.",
        button: "Zaplanuj moje treningi w domu",
      },
      bodyweight: {
        title: "Pełne treningi bez sprzętu",
        body: "Wybierz w Liftsmith siłownię z masą ciała i otrzymaj pełny plan na każdy mięsień, z trudniejszymi wariantami w miarę wzrostu siły.",
        button: "Zacznij plan z masą ciała",
      },
      progress: {
        title: "Wiedz dokładnie, ile podnieść następnym razem",
        body: "Liftsmith dodaje powtórzenie lub krok ciężaru, gdy na to zapracujesz, i zmniejsza obciążenie, gdy nie wykonasz celu, dzięki czemu każdy trening prowadzi cię do przodu.",
        button: "Zacznij robić postępy",
      },
    },
    screens: {
      today: {
        alt: "Ekran Dziś w Liftsmith: zaplanowany na dziś trening z każdym ćwiczeniem, jego seriami i powodem wyboru",
        caption: "Dziś w Liftsmith: trening jest zaplanowany, zanim otworzysz aplikację, a przy każdym ćwiczeniu jest uzasadnienie.",
      },
      progress: {
        alt: "Ekran Postępy w Liftsmith: co zrobić dalej, rosnące szacowane maksima i serie na mięsień w tym tygodniu",
        caption: "Postępy: najpierw co zrobić dalej, potem szacowane maksima i serie z tego tygodnia.",
      },
      training: {
        alt: "Ustawienia treningu w Liftsmith: cel, dni w tygodniu, długość treningu, opcje treningów adaptacyjnych i superserie",
        caption: "Ustawienia › Trening: twój cel, dni, minuty i sposób układania treningów adaptacyjnych.",
      },
      plates: {
        alt: "Kalkulator talerzy w Liftsmith: jakie talerze założyć na każdą stronę sztangi, aby uzyskać docelowy ciężar",
        caption: "Narzędzia › Talerze: co założyć na każdą stronę sztangi z talerzy dostępnych na twojej siłowni.",
      },
      gyms: {
        alt: "Siłownie i sprzęt w Liftsmith: sprzęt, talerze i gryfy na każdej siłowni",
        caption: "Siłownie i sprzęt: powiedz aplikacji, co ma twoja siłownia, a każdy trening wykorzysta tylko to.",
      },
      warmup: {
        alt: "Kalkulator rozgrzewki w Liftsmith: serie ze stopniowo rosnącym ciężarem do pierwszego ciężaru roboczego",
        caption:
          "Narzędzia › Rozgrzewka: serie ze stopniowo rosnącym ciężarem do pierwszego ciężaru roboczego, z ciężarami, które możesz złożyć ze swoich talerzy.",
      },
    },
  },
  articles: {
    "/blog/beginner-gym-workout-plan/": {
      source: "01f332cf",
      text: {
        title: "Twoje pierwsze 8 tygodni na siłowni: plan dla początkujących",
        seoTitle: "Plan dla początkujących na siłowni: 3 dni, 8 tygodni",
        description:
          "Darmowy plan treningowy dla początkujących na siłowni: trzy treningi całego ciała w tygodniu przez 8 tygodni, ćwiczenia, serie, powtórzenia i ciężary.",
        tag: "Początkujący",
        "body.0.p":
          "Na początku robisz najszybsze postępy w całym swoim treningu. Nie potrzebujesz skomplikowanego programu. Potrzebujesz kilku dobrych ćwiczeń, trzech dni w tygodniu i jasnego sposobu na zwiększanie ciężaru.",
        "body.1.h2": "Plan",
        "body.2.p":
          "Trenuj przez trzy dni, które nie następują po sobie (dobrze sprawdzą się poniedziałek, środa i piątek). Wykonuj na zmianę dwa treningi:",
        "body.3.p":
          "**Trening A:** [przysiad goblet](/exercises/goblet-squat/) 3×8–12, [wyciskanie hantli na ławce poziomej](/exercises/db-bench-press/) 3×8–12, [wiosłowanie hantlem jednorącz](/exercises/db-row/) 3×8–12, [deska](/exercises/plank/) 3×30 s.",
        "body.4.p":
          "**Trening B:** [rumuński martwy ciąg](/exercises/db-rdl/) z hantlami 3×8–12, [ściąganie drążka wyciągu górnego](/exercises/lat-pulldown/) 3×8–12, [wyciskanie hantli siedząc](/exercises/db-shoulder-press/) 3×8–12, [wykroki w tył](/exercises/reverse-lunge/) 2×10 na każdą nogę.",
        "body.5.p": "Odpoczywaj około 2 minut między seriami. Każdy trening trwa od 45 do 60 minut razem z rozgrzewką.",
        "body.7.h2": "Wybór ciężarów początkowych",
        "body.8.p":
          "Zacznij od mniejszego ciężaru, niż myślisz. Pierwsze dwa tygodnie służą do nauki. Wybierz ciężar, który możesz podnieść około 12–14 razy, i zrób 10 powtórzeń. Jeśli było łatwo, następnym razem zwiększ ciężar. Nikt nie robi sobie krzywdy, zaczynając od zbyt małego ciężaru.",
        "body.9.h2": "Zwiększanie ciężaru",
        "body.10.p":
          "Stosuj [podwójną progresję](/guides/progressive-overload/): gdy wykonasz 12 powtórzeń w każdej serii, zwiększ ciężar o najmniejszy możliwy krok i wróć do 8. Większość początkujących przez wiele miesięcy zwiększa ciężar w każdym ćwiczeniu co tydzień lub co dwa tygodnie.",
        "body.11.h2": "Po 8 tygodniach",
        "body.12.p":
          "Gdy ruchy staną się naturalne, zacznij przechodzić do ćwiczeń ze sztangą: [przysiadu ze sztangą na plecach](/exercises/back-squat/), [wyciskania sztangi na ławce](/exercises/bench-press/) i [martwego ciągu](/exercises/deadlift/). Pozwalają one przez lata dokładać ciężar małymi krokami.",
        "body.13.tip":
          "Zapisuj wszystko. Początkujący robią postępy tak szybko, że zgadywanie wyników z poprzedniego tygodnia oznacza podnoszenie zbyt małego lub zbyt dużego ciężaru.",
        "body.14.h2": "Pomiń planowanie",
        "body.15.p":
          "Powiedz Liftsmith, że zaczynasz, jaki masz sprzęt i ile dni możesz trenować, a aplikacja ułoży każdy trening za ciebie. Ciężary początkowe są szacowane na podstawie twojej masy ciała i doświadczenia, a na pierwszy trening ustawiane nieco lżej. Jeśli pierwszy trening pokaże, że było za lekko, następny od razu to skoryguje.",
      },
    },
    "/blog/30-minute-strength-workout/": {
      source: "1095801c",
      text: {
        title: "30-minutowe treningi, które nadal budują siłę",
        seoTitle: "30-minutowy trening siłowy: 3 szybkie treningi na siłowni",
        description:
          "Trzy 30-minutowe treningi siłowe na dziś i sposób na krótką sesję: ćwiczenia wielostawowe, łączenie ćwiczeń, krótka rozgrzewka i mądry odpoczynek.",
        tag: "Krótkie treningi",
        "body.0.p":
          "Trzydzieści minut wystarczy, żeby robić prawdziwe postępy, jeśli poświęcisz ten czas na właściwe rzeczy. Sekret nie polega na cięższej pracy. Polega na usunięciu tego, co nie ma znaczenia.",
        "body.1.h2": "Pięć zasad krótkich treningów",
        "body.2.ol.0":
          "**Wybieraj ćwiczenia wielostawowe**, które angażują kilka mięśni naraz: przysiady, wyciskania, wiosłowania i ruchy zawiasowe w biodrach.",
        "body.2.ol.1":
          "**Łącz ćwiczenia**, które ze sobą nie kolidują, i wykonuj je na zmianę. Zobacz [superserie wyjaśnione](/blog/supersets-explained/).",
        "body.2.ol.2": "**Mniej serii rozgrzewkowych:** stopniowo zwiększaj ciężar tylko przed pierwszym ćwiczeniem.",
        "body.2.ol.3": "**Dwie do trzech ciężkich serii** na ćwiczenie. Pierwsze serie dają większość korzyści.",
        "body.2.ol.4": "**Trenuj częściej:** trzy 30-minutowe treningi są lepsze niż jeden 90-minutowy, na który nie możesz znaleźć czasu.",
        "body.4.h2": "Trzy przykładowe 30-minutowe treningi",
        "body.5.p":
          "**Całe ciało A:** [przysiad goblet](/exercises/goblet-squat/) w parze z [wiosłowaniem hantlem jednorącz](/exercises/db-row/), 3 rundy; następnie [wyciskanie hantli na ławce poziomej](/exercises/db-bench-press/) w parze z [rumuńskim martwym ciągiem z hantlami](/exercises/db-rdl/), 3 rundy.",
        "body.6.p":
          "**Całe ciało B (sztanga):** [przysiad ze sztangą na plecach](/exercises/back-squat/) 3 serie, następnie [wyciskanie sztangi na ławce](/exercises/bench-press/) w parze z [wiosłowaniem sztangą w opadzie](/exercises/barbell-row/), 3 rundy.",
        "body.7.p":
          "**Bez sprzętu:** [przysiad wykroczny](/exercises/split-squat/) z [pompkami](/exercises/push-up/), następnie [rumuński martwy ciąg na jednej nodze](/exercises/single-leg-rdl/) z [wiosłowaniem z ręcznikiem na drzwiach](/exercises/towel-row/), po 3 rundy, a do tego [deska](/exercises/plank/).",
        "body.8.tip":
          "Zaplanuj trening przed przyjściem. Chodzenie między maszynami i zastanawianie się, co zrobić dalej, marnuje krótkie treningi.",
        "body.9.h2": "Pozwól aplikacji dopasować trening do czasu",
        "body.10.p":
          "Ustaw długość treningu w Liftsmith na 30 minut, a aplikacja ułoży pasujący plan, uwzględniając serie rozgrzewkowe, odpoczynek i czas przygotowania. Przesunięcie suwaka dodaje lub usuwa ćwiczenia na końcu, zamiast zmieniać całą kolejność. Jeśli w trakcie treningu zabraknie ci czasu, Pro może skrócić resztę planu do pozostałych minut.",
      },
    },
    "/blog/home-gym-dumbbell-workout/": {
      source: "33107e46",
      text: {
        title: "Treningi w domu z samymi hantlami, które budują prawdziwą siłę",
        seoTitle: "Trening z hantlami w domu: plan całego ciała na siłę",
        description:
          "Jak trenować każdy mięsień tylko z hantlami i ławką: najlepsze ćwiczenia, plan tygodnia i sposób na dalsze postępy przy ograniczonej liczbie hantli.",
        tag: "Domowa siłownia",
        "body.0.p":
          "Para regulowanych hantli i ławka mogą pomóc zbudować imponującą sylwetkę. Tracisz część dużych obciążeń, które daje sztanga, ale zyskujesz zakres ruchu, równowagę i możliwość trenowania jednej strony naraz.",
        "body.1.h2": "Ćwiczenia",
        "body.3.h2": "Plan na trzy dni",
        "body.4.p":
          "**Dzień 1:** wyciskanie hantli na ławce poziomej, wiosłowanie jednorącz, przysiad goblet, unoszenie hantli bokiem, uginanie ramion. **Dzień 2:** przysiad bułgarski, rumuński martwy ciąg, wyciskanie na ławce skośnej, odwodzenia ramion na tylną część barków. **Dzień 3:** wyciskanie siedząc, wiosłowanie z podparciem klatki piersiowej, wykroki chodzone, prostowanie ramion nad głową, uginanie młotkowe. Po trzy lub cztery serie każdego ćwiczenia, 8–15 powtórzeń.",
        "body.6.h2": "Postępy, gdy hantle są już za lekkie",
        "body.7.p":
          "Najtrudniejszą częścią treningu z hantlami jest mocne obciążenie nóg. Gdy przysiady goblet staną się łatwe, przejdź do ćwiczeń na jednej nodze: [przysiady bułgarskie](/exercises/bulgarian-split-squat/) podwajają obciążenie każdej nogi. Inne sposoby:",
        "body.8.ul.0": "**Dodawaj powtórzenia** do około 20, a potem utrudnij ćwiczenie zamiast zwiększać ciężar.",
        "body.8.ul.1": "**Opuszczaj wolniej**, przez trzy lub cztery sekundy.",
        "body.8.ul.2": "**Zatrzymaj się** w najtrudniejszym punkcie, na przykład na dole przysiadu.",
        "body.8.ul.3": "**Ćwicz jedną stronę naraz:** wiosłowanie jednorącz, rumuński martwy ciąg na jednej nodze, wyciskanie jednorącz.",
        "body.9.tip":
          "Kup najpierw tę parę hantli, której naprawdę zabraknie ci jako pierwszej. Dla większości osób będzie to cięższa para do ćwiczeń nóg i wiosłowania.",
        "body.10.h2": "Plan dopasowany dokładnie do tego, co masz",
        "body.11.p":
          "Wybierz „Domowa siłownia” w Liftsmith, podaj, jakie masz hantle, a każdy proponowany ciężar będzie takim, którego naprawdę możesz użyć. Ekran Siłownie podpowiada też, co kupić w następnej kolejności: talerze lub sprzęt, które odblokują najwięcej nowych ćwiczeń albo mniejsze skoki ciężaru, bez linków do sklepów i sponsorowanych propozycji.",
      },
    },
    "/blog/no-equipment-strength-workout/": {
      source: "252c97da",
      text: {
        title: "Trening siłowy bez sprzętu",
        seoTitle: "Trening siłowy bez sprzętu: ćwiczenia i plan tygodnia",
        description:
          "Jak budować siłę w domu, w hotelu lub w parku bez sprzętu: najważniejsze ćwiczenia, sposoby ich utrudniania i prosty plan tygodnia.",
        tag: "Masa ciała",
        "body.0.p":
          "Możesz stać się silny, korzystając tylko ze swojego ciała i podłogi. Sztuczka jest taka sama jak z ciężarami: stopniowo utrudniaj sobie pracę. Nie mając talerzy do dołożenia, robisz to, zmieniając ćwiczenie.",
        "body.1.h2": "Ćwiczenia",
        "body.3.h2": "Stopniowo zwiększaj trudność",
        "body.4.p": "Gdy możesz wykonać około 15–20 dobrych powtórzeń, przejdź na wyższy poziom:",
        "body.5.ul.0":
          "**Pchanie:** [pompki przy ścianie](/exercises/wall-push-up/) → [pompki](/exercises/push-up/) → [pompki z nogami na podwyższeniu](/exercises/decline-push-up/) → [pompki z pochyleniem do przodu](/exercises/pseudo-planche-push-up/).",
        "body.5.ul.1":
          "**Nogi:** [przysiad bez obciążenia](/exercises/bodyweight-squat/) → [przysiad wykroczny](/exercises/split-squat/) → [przysiad krewetka](/exercises/shrimp-squat/) → [przysiad na jednej nodze](/exercises/pistol-squat/).",
        "body.5.ul.2":
          "**Ruch zawiasowy w biodrach:** [mostek biodrowy](/exercises/glute-bridge/) → [rumuński martwy ciąg na jednej nodze](/exercises/single-leg-rdl/) → [uginanie nordyckie](/exercises/nordic-curl/).",
        "body.5.ul.3":
          "**Przyciąganie:** [wiosłowanie z ręcznikiem na drzwiach](/exercises/towel-row/) oraz drążek do podciągania, jeśli możesz go zamontować.",
        "body.7.h2": "Prosty plan",
        "body.8.p":
          "Trzy dni w tygodniu, całe ciało: jedno ćwiczenie pchające, jedno przyciągające, jeden przysiad, jeden ruch zawiasowy w biodrach i jedno ćwiczenie na core, po trzy serie, kończąc jedno lub dwa powtórzenia przed upadkiem mięśniowym. Wolne opuszczanie (trzy sekundy w dół) sprawia, że łatwe powtórzenia dają więcej.",
        "body.9.tip":
          "Przyciąganie to słaby punkt treningu z masą własnego ciała. Jeśli możesz, zdobądź drążek do podciągania lub kółka gimnastyczne: umożliwiają podciąganie nachwytem i podchwytem oraz wiosłowanie.",
        "body.10.h2": "Pełny plan z masą własnego ciała",
        "body.11.p":
          "Siłownia „Masa ciała” w Liftsmith układa pełne treningi na każdy główny mięsień bez żadnego sprzętu, a program Umiejętności z masą ciała prowadzi każdy ruch po kolejnych, coraz trudniejszych stopniach, gdy wykonujesz zaplanowane powtórzenia.",
      },
    },
    "/guides/progressive-overload/": {
      source: "c0ef7aa8",
      text: {
        title: "Progresywne przeciążenie: jak stale zwiększać siłę",
        description:
          "Progresywne przeciążenie: sposoby robienia postępów, podwójna progresja krok po kroku, tempo zwiększania ciężaru i co robić, gdy postępy się zatrzymają.",
        tag: "Postępy",
        "body.0.p":
          "Progresywne przeciążenie oznacza stawianie swojemu ciału z czasem nieco większych wymagań. Jeśli zawsze podnosisz ten sam ciężar tyle samo razy, twoje ciało nie ma powodu, żeby się zmieniać. Dodaj tu jedno powtórzenie, tam kilka kilogramów, a będzie się dalej adaptować. To zasada wspólna dla wszystkich dobrych programów.",
        "body.1.h2": "Sposoby robienia postępów",
        "body.2.ul.0": "**Większy ciężar** przy tej samej liczbie powtórzeń: klasyka i najwyraźniejszy znak, że jesteś silniejszy.",
        "body.2.ul.1":
          "**Więcej powtórzeń** z tym samym ciężarem: najłatwiejszy sposób na postępy, gdy następny skok ciężaru jest zbyt duży.",
        "body.2.ul.2": "**Więcej serii** na dany mięsień w ciągu tygodnia: więcej pracy ogółem, do granicy twojej regeneracji.",
        "body.2.ul.3": "**Lepsze powtórzenia:** głębszy przysiad, kontrolowane opuszczanie, pauza. Trudniej przy tym samym ciężarze.",
        "body.2.ul.4": "**Krótszy odpoczynek** przy tej samej pracy: mniejsze znaczenie, przydatne głównie dla kondycji.",
        "body.3.p": "U większości osób prawie całą pracę wykonują powtórzenia i ciężar.",
        "body.4.h2": "Podwójna progresja krok po kroku",
        "body.5.p":
          "Podwójna progresja to najbardziej niezawodny sposób stosowania tej zasady z tygodnia na tydzień. Wybierz zakres powtórzeń, na przykład od 6 do 10:",
        "body.6.ol.0": "Zacznij od ciężaru, który podniesiesz 6 razy w każdej serii, z zapasem jednego lub dwóch powtórzeń.",
        "body.6.ol.1": "Na każdym treningu staraj się dodać jedno powtórzenie do swoich serii.",
        "body.6.ol.2": "Gdy wykonasz 10 powtórzeń w każdej serii, zwiększ ciężar o najmniejszy możliwy krok i wróć do 6.",
        "body.6.ol.3": "Jeśli zabraknie ci dwóch lub więcej powtórzeń, cofnij się o krok i znów buduj.",
        "body.7.p": "Zawsze wiesz, co robić dalej, a ciężar rośnie dopiero wtedy, gdy na to zasłużysz.",
        "body.9.h2": "Jak szybko zwiększać ciężar?",
        "body.10.ul.0":
          "**Początkujący** często mogą zwiększać ciężar na każdym treningu przez pierwsze kilka miesięcy, zwłaszcza w przysiadach i martwym ciągu.",
        "body.10.ul.1": "**Średnio zaawansowani** zwykle robią postępy z tygodnia na tydzień lub w ciągu bloku treningowego.",
        "body.10.ul.2": "**Zaawansowani** mogą potrzebować całego bloku, żeby dołożyć kilka kilogramów do głównego ćwiczenia.",
        "body.11.p":
          "Małe talerze bardzo pomagają. Przejście z 60 do 62,5 kg to wzrost o 4%; z 60 do 65 kg to 8%, co trudno powtarzać. Jeśli na twojej siłowni skoki są duże, wypełnij lukę powtórzeniami. [Kalkulator talerzy](/tools/plate-calculator/) pokazuje, jakie ciężary możesz złożyć ze swoich talerzy.",
        "body.12.h2": "Gdy postępy się zatrzymują",
        "body.13.p":
          "Każdy w końcu trafia na zastój. Zanim zmienisz wszystko, sprawdź podstawy: czy się wysypiasz, jesz wystarczająco dużo białka, odpoczywasz wystarczająco długo między seriami i robisz wystarczająco dużo serii tygodniowo na dany mięsień? Następnie wprowadzaj po jednej zmianie, na przykład krótki powrót do mniejszego ciężaru, inny zakres powtórzeń lub [tydzień deloadu](/guides/deload-week/). Więcej na ten temat w artykule [jak przełamać zastój siłowy](/blog/how-to-break-a-strength-plateau/).",
        "body.14.tip": "Zapisuj swoje serie. Nie możesz dodać powtórzenia do wyniku z poprzedniego tygodnia, jeśli nie wiesz, jaki był.",
        "body.15.h2": "Jak robi to Liftsmith",
        "body.16.p":
          "Liftsmith prowadzi za ciebie podwójną progresję, uwzględniając cele wysiłku w twoim bloku. Każda seria jest wstępnie wypełniona następnym ciężarem i liczbą powtórzeń, zaokrąglonymi do tego, co możesz złożyć ze swoich talerzy. Wykonaj każdą serię, a następny trening doda powtórzenie; osiągnij górną granicę zakresu, a ciężar wzrośnie o jeden możliwy do złożenia krok. Jeśli zabraknie ci dwóch lub więcej powtórzeń, aplikacja cofnie się o krok. Dotknij „Dlaczego?” pod dowolnym celem, aby zobaczyć wyjaśnienie prostymi słowami.",
        "faq.0.q": "Czym jest progresywne przeciążenie?",
        "faq.0.a":
          "Stopniowe stawianie mięśniom większych wymagań z upływem czasu, zwykle przez dodawanie powtórzeń lub ciężaru, aby nadal się adaptowały.",
        "faq.1.q": "Ile ciężaru dodawać co tydzień?",
        "faq.1.a":
          "Najmniejszy krok, na jaki pozwalają twoje talerze, i dopiero wtedy, gdy osiągniesz górną granicę zakresu powtórzeń w każdej serii.",
        "faq.2.q": "Co zrobić, jeśli nie mogę zwiększyć ciężaru?",
        "faq.2.a":
          "Najpierw dodaj powtórzenia. Gdy powtórzenia też się zatrzymają, sprawdź sen, jedzenie, odpoczynek i serie tygodniowe, a potem spróbuj krótkiego zmniejszenia ciężaru lub deloadu.",
      },
    },
  },
};

export default data;
