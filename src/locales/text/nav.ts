import type { Message } from "@/lib/i18n";

// Text for keys starting "nav.", in every language. English is the source: add a key here first,
// then its Spanish and French. A missing translation falls back to English.

export const en = {
  "nav.crash.title": "Oops, this screen tripped up",
  "nav.crash.body": "Not your fault. Your workout and data are safe, so reload and carry on.",
  "nav.main": "Main",
  "nav.back.today": "Today",
  "nav.loading": "Loading",
  "nav.crash.reload": "Reload",
  "nav.crash.details": "Error details",
} as const;

type Key = keyof typeof en;

export const es: Partial<Record<Key, Message>> = {
  "nav.crash.title": "Vaya, esta pantalla tropezó",
  "nav.crash.body": "No es culpa tuya. Tu entrenamiento y tus datos están a salvo: recarga y sigue.",
  "nav.main": "Principal",
  "nav.back.today": "Hoy",
  "nav.loading": "Cargando",
  "nav.crash.reload": "Recargar",
  "nav.crash.details": "Detalles del error",
};

export const fr: Partial<Record<Key, Message>> = {
  "nav.crash.title": "Oups, cet écran a trébuché",
  "nav.crash.body": "Ce n’est pas ta faute. Ta séance et tes données sont en sécurité : recharge et continue.",
  "nav.main": "Principale",
  "nav.back.today": "Aujourd’hui",
  "nav.loading": "Chargement",
  "nav.crash.reload": "Recharger",
  "nav.crash.details": "Détails de l’erreur",
};

export const de: Partial<Record<Key, Message>> = {
  "nav.crash.title": "Hoppla, dieser Bildschirm ist gestolpert",
  "nav.crash.body": "Das liegt nicht an dir. Dein Training und deine Daten sind sicher. Lade neu und mach weiter.",
  "nav.main": "Hauptmenü",
  "nav.back.today": "Heute",
  "nav.loading": "Wird geladen",
  "nav.crash.reload": "Neu laden",
  "nav.crash.details": "Fehlerdetails",
};

export const it: Partial<Record<Key, Message>> = {
  "nav.crash.title": "Ops, questa schermata è inciampata",
  "nav.crash.body": "Non è colpa tua. Il tuo allenamento e i tuoi dati sono al sicuro: ricarica e continua.",
  "nav.main": "Principale",
  "nav.back.today": "Oggi",
  "nav.loading": "Caricamento",
  "nav.crash.reload": "Ricarica",
  "nav.crash.details": "Dettagli dell’errore",
};

export const ja: Partial<Record<Key, Message>> = {
  "nav.crash.title": "この画面でつまずきました",
  "nav.crash.body": "あなたのせいではありません。ワークアウトとデータは無事です。再読み込みして続けましょう。",
  "nav.main": "メイン",
  "nav.back.today": "今日",
  "nav.loading": "読み込み中",
  "nav.crash.reload": "再読み込み",
  "nav.crash.details": "エラーの詳細",
};

export const pt: Partial<Record<Key, Message>> = {
  "nav.crash.title": "Opa, esta tela tropeçou",
  "nav.crash.body": "Não é culpa sua. Seu treino e seus dados estão a salvo: recarregue e continue.",
  "nav.main": "Principal",
  "nav.back.today": "Hoje",
  "nav.loading": "Carregando",
  "nav.crash.reload": "Recarregar",
  "nav.crash.details": "Detalhes do erro",
};

export const ko: Partial<Record<Key, Message>> = {
  "nav.crash.title": "앗, 이 화면에서 문제가 생겼어요",
  "nav.crash.body": "걱정 마세요. 운동과 데이터는 안전해요. 새로고침하고 계속하세요.",
  "nav.main": "메인",
  "nav.back.today": "오늘",
  "nav.loading": "불러오는 중",
  "nav.crash.reload": "새로고침",
  "nav.crash.details": "오류 정보",
};

export const tr: Partial<Record<Key, Message>> = {
  "nav.crash.title": "Hay aksi, bu ekran tökezledi",
  "nav.crash.body": "Senin hatan değil. Antrenmanın ve verilerin güvende. Yeniden yükle ve devam et.",
  "nav.main": "Ana",
  "nav.back.today": "Bugün",
  "nav.loading": "Yükleniyor",
  "nav.crash.reload": "Yeniden yükle",
  "nav.crash.details": "Hata ayrıntıları",
};

export const pl: Partial<Record<Key, Message>> = {
  "nav.crash.title": "Ups, ten ekran się potknął",
  "nav.crash.body": "To nie twoja wina. Twój trening i dane są bezpieczne. Odśwież i działaj dalej.",
  "nav.main": "Główna",
  "nav.back.today": "Dziś",
  "nav.loading": "Ładowanie",
  "nav.crash.reload": "Odśwież",
  "nav.crash.details": "Szczegóły błędu",
};
