// The website's error page in every site language (src/app/error.tsx and global-error.tsx; docs/decisions/
// public-pages-and-seo.md "The 404 page"). Like the 404 page it can't know the language ahead of time, so it carries all
// ten and picks by the address, then by the language the visitor last chose on the site.
import type { SiteLang } from "@/lib/siteLang";

export interface SiteErrorWords {
  title: string;
  line: string;
  retry: string;
  status: string;
  home: string;
}

export const SITE_ERROR: Record<SiteLang, SiteErrorWords> = {
  en: {
    title: "This page hit a snag",
    line: "Something went wrong on our side while loading it. Try again, and if it keeps happening, the status page says whether we already know.",
    retry: "Try again",
    status: "Check the site status",
    home: "Back to the home page",
  },
  es: {
    title: "Esta página ha tenido un problema",
    line: "Algo ha fallado por nuestra parte al cargarla. Inténtalo de nuevo y, si sigue pasando, la página de estado te dirá si ya lo sabemos.",
    retry: "Intentar de nuevo",
    status: "Ver el estado del sitio",
    home: "Volver a la página de inicio",
  },
  fr: {
    title: "Cette page a eu un souci",
    line: "Quelque chose a mal tourné de notre côté pendant le chargement. Réessayez ; si le problème continue, la page d'état indique si nous sommes déjà au courant.",
    retry: "Réessayer",
    status: "Voir l'état du site",
    home: "Retour à l'accueil",
  },
  de: {
    title: "Diese Seite hat gehakt",
    line: "Beim Laden ist bei uns etwas schiefgegangen. Versuch es noch einmal. Wenn es weiter passiert, zeigt die Statusseite, ob wir schon davon wissen.",
    retry: "Noch einmal versuchen",
    status: "Status der Website ansehen",
    home: "Zurück zur Startseite",
  },
  it: {
    title: "Questa pagina si è inceppata",
    line: "Qualcosa è andato storto da parte nostra durante il caricamento. Riprova; se succede ancora, la pagina di stato ti dice se lo sappiamo già.",
    retry: "Riprova",
    status: "Controlla lo stato del sito",
    home: "Torna alla home",
  },
  ja: {
    title: "ページの読み込みで問題が起きました",
    line: "読み込み中にこちら側で問題が発生しました。もう一度お試しください。続く場合は、すでに把握している問題かどうかをステータスページで確認できます。",
    retry: "もう一度試す",
    status: "サイトのステータスを見る",
    home: "ホームに戻る",
  },
  pt: {
    title: "Esta página teve um problema",
    line: "Algo deu errado do nosso lado ao carregar. Tente de novo; se continuar, a página de status mostra se já estamos sabendo.",
    retry: "Tentar de novo",
    status: "Ver o status do site",
    home: "Voltar para a página inicial",
  },
  ko: {
    title: "페이지에 문제가 생겼어요",
    line: "불러오는 중에 저희 쪽에서 문제가 생겼어요. 다시 시도해 보세요. 계속 그렇다면 상태 페이지에서 이미 알고 있는 문제인지 확인할 수 있어요.",
    retry: "다시 시도",
    status: "사이트 상태 보기",
    home: "홈으로 돌아가기",
  },
  pl: {
    title: "Ta strona się zacięła",
    line: "Podczas ładowania coś poszło nie tak po naszej stronie. Spróbuj ponownie, a jeśli to się powtarza, strona statusu pokaże, czy już o tym wiemy.",
    retry: "Spróbuj ponownie",
    status: "Sprawdź status serwisu",
    home: "Wróć na stronę główną",
  },
  tr: {
    title: "Bu sayfada bir sorun çıktı",
    line: "Yüklenirken bizim tarafımızda bir şeyler ters gitti. Yeniden dene; sorun sürerse durum sayfası bunu zaten bilip bilmediğimizi gösterir.",
    retry: "Yeniden dene",
    status: "Site durumuna bak",
    home: "Ana sayfaya dön",
  },
};
