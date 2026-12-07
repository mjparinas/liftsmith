// The 404 page's words in every site language (src/app/not-found.tsx; docs/decisions/public-pages-and-seo.md "The 404
// page"). The page is one static file for every missing address, so it carries all ten and picks by the address.
import type { SiteLang } from "@/lib/siteLang";

export interface NotFoundWords {
  title: string;
  line: string;
  /** The closest real page to the address, {name} its link. */
  didYouMean: string;
  /** Above the links. */
  where: string;
  tools: [string, string];
  programs: [string, string];
  exercises: [string, string];
  app: [string, string];
  home: string;
}

export const NOT_FOUND: Record<SiteLang, NotFoundWords> = {
  en: {
    title: "No page on this bar",
    line: "Our lifter looked everywhere and can only shrug. The link may be old, or the address has a typo.",
    didYouMean: "Did you mean {name}?",
    where: "Most people were looking for one of these:",
    tools: ["Free tools", "Plate, 1RM and TDEE calculators, and a workout generator"],
    programs: ["Programs", "Proven plans with every set and rep written out"],
    exercises: ["Exercises", "Every lift with a 3D demo and form cues"],
    app: ["Open the app", "Today's workout, planned around your gym"],
    home: "Back to the home page",
  },
  es: {
    title: "No hay página en esta barra",
    line: "Nuestro levantador buscó por todas partes y solo puede encogerse de hombros. Puede que el enlace sea antiguo o que la dirección tenga una errata.",
    didYouMean: "¿Querías decir {name}?",
    where: "La mayoría buscaba una de estas:",
    tools: ["Herramientas gratis", "Calculadoras de discos, 1RM y TDEE, y un generador de entrenamientos"],
    programs: ["Programas", "Planes probados con cada serie y repetición por escrito"],
    exercises: ["Ejercicios", "Cada ejercicio con demo en 3D y claves de técnica"],
    app: ["Abrir la app", "El entrenamiento de hoy, planificado según tu gimnasio"],
    home: "Volver a la página de inicio",
  },
  fr: {
    title: "Aucune page sur cette barre",
    line: "Notre athlète a cherché partout et ne peut que hausser les épaules. Le lien est peut-être ancien, ou l'adresse contient une faute de frappe.",
    didYouMean: "Vouliez-vous dire {name} ?",
    where: "La plupart des gens cherchaient l'une de ces pages :",
    tools: ["Outils gratuits", "Calculateurs de disques, de 1RM et de TDEE, et un générateur de séances"],
    programs: ["Programmes", "Des plans éprouvés, chaque série et répétition écrite"],
    exercises: ["Exercices", "Chaque mouvement avec une démo 3D et des repères techniques"],
    app: ["Ouvrir l'app", "La séance du jour, planifiée selon votre salle"],
    home: "Retour à l'accueil",
  },
  de: {
    title: "Auf dieser Hantel liegt keine Seite",
    line: "Unser Athlet hat überall gesucht und kann nur mit den Schultern zucken. Vielleicht ist der Link alt, oder in der Adresse steckt ein Tippfehler.",
    didYouMean: "Meintest du {name}?",
    where: "Die meisten suchten eine dieser Seiten:",
    tools: ["Kostenlose Tools", "Scheiben-, 1RM- und TDEE-Rechner und ein Workout-Generator"],
    programs: ["Programme", "Bewährte Pläne, jeder Satz und jede Wiederholung ausgeschrieben"],
    exercises: ["Übungen", "Jede Übung mit 3D-Demo und Technikhinweisen"],
    app: ["App öffnen", "Das heutige Workout, geplant für dein Studio"],
    home: "Zurück zur Startseite",
  },
  it: {
    title: "Nessuna pagina su questo bilanciere",
    line: "Il nostro atleta ha cercato ovunque e può solo fare spallucce. Forse il link è vecchio, o nell'indirizzo c'è un errore di battitura.",
    didYouMean: "Forse cercavi {name}?",
    where: "Quasi tutti cercavano una di queste:",
    tools: ["Strumenti gratuiti", "Calcolatori di dischi, 1RM e TDEE, e un generatore di allenamenti"],
    programs: ["Programmi", "Piani collaudati con ogni serie e ripetizione scritta"],
    exercises: ["Esercizi", "Ogni esercizio con demo 3D e indicazioni tecniche"],
    app: ["Apri l'app", "L'allenamento di oggi, pianificato sulla tua palestra"],
    home: "Torna alla home",
  },
  ja: {
    title: "このバーにページはありません",
    line: "リフターがくまなく探しましたが、肩をすくめるばかりです。リンクが古いか、アドレスに入力ミスがあるのかもしれません。",
    didYouMean: "もしかして「{name}」ですか?",
    where: "多くの方が探していたのはこちらです:",
    tools: ["無料ツール", "プレート・1RM・TDEEの計算ツールとワークアウト生成"],
    programs: ["プログラム", "セットと回数まですべて書かれた定番プラン"],
    exercises: ["種目", "すべての種目に3Dデモとフォームのポイント"],
    app: ["アプリを開く", "あなたのジムに合わせた今日のワークアウト"],
    home: "ホームに戻る",
  },
  pt: {
    title: "Nenhuma página nesta barra",
    line: "Nosso atleta procurou em todo lugar e só consegue dar de ombros. O link pode ser antigo, ou o endereço tem um erro de digitação.",
    didYouMean: "Você quis dizer {name}?",
    where: "A maioria das pessoas procurava uma destas:",
    tools: ["Ferramentas grátis", "Calculadoras de anilhas, 1RM e TDEE, e um gerador de treinos"],
    programs: ["Programas", "Planos consagrados com cada série e repetição por escrito"],
    exercises: ["Exercícios", "Cada exercício com demonstração 3D e dicas de técnica"],
    app: ["Abrir o app", "O treino de hoje, planejado para a sua academia"],
    home: "Voltar para a página inicial",
  },
  ko: {
    title: "이 바에는 페이지가 없어요",
    line: "리프터가 샅샅이 찾아봤지만 어깨만 으쓱할 뿐이에요. 링크가 오래됐거나 주소에 오타가 있을 수 있어요.",
    didYouMean: "혹시 {name} 페이지를 찾으셨나요?",
    where: "대부분 이 중 하나를 찾고 있었어요:",
    tools: ["무료 도구", "원판, 1RM, TDEE 계산기와 운동 생성기"],
    programs: ["프로그램", "세트와 횟수까지 모두 적힌 검증된 플랜"],
    exercises: ["운동", "모든 운동의 3D 데모와 자세 포인트"],
    app: ["앱 열기", "내 헬스장에 맞춰 짠 오늘의 운동"],
    home: "홈으로 돌아가기",
  },
  pl: {
    title: "Na tej sztandze nie ma strony",
    line: "Nasz zawodnik szukał wszędzie i może tylko wzruszyć ramionami. Link może być stary albo w adresie jest literówka.",
    didYouMean: "Czy chodziło o: {name}?",
    where: "Większość osób szukała jednej z tych stron:",
    tools: ["Darmowe narzędzia", "Kalkulatory talerzy, 1RM i TDEE oraz generator treningów"],
    programs: ["Programy", "Sprawdzone plany z rozpisaną każdą serią i powtórzeniem"],
    exercises: ["Ćwiczenia", "Każde ćwiczenie z demo 3D i wskazówkami technicznymi"],
    app: ["Otwórz aplikację", "Dzisiejszy trening zaplanowany pod Twoją siłownię"],
    home: "Wróć na stronę główną",
  },
  tr: {
    title: "Bu barda sayfa yok",
    line: "Sporcumuz her yere baktı ve yalnızca omuz silkebiliyor. Bağlantı eski olabilir ya da adreste bir yazım hatası vardır.",
    didYouMean: "Şunu mu demek istedin: {name}?",
    where: "Çoğu kişi bunlardan birini arıyordu:",
    tools: ["Ücretsiz araçlar", "Plaka, 1RM ve TDEE hesaplayıcıları ve bir antrenman oluşturucu"],
    programs: ["Programlar", "Her seti ve tekrarı yazılı, kendini kanıtlamış planlar"],
    exercises: ["Egzersizler", "Her hareket için 3D gösterim ve form ipuçları"],
    app: ["Uygulamayı aç", "Salonuna göre planlanmış bugünün antrenmanı"],
    home: "Ana sayfaya dön",
  },
};

/** The language of a missing address: its first segment when that's a site language ("/de/whatever/"), else none. */
export function langOfPath(pathname: string): SiteLang | undefined {
  const first = pathname.split("/")[1] ?? "";
  return first in NOT_FOUND && first !== "en" ? (first as SiteLang) : undefined;
}
