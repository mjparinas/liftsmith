// Links to the English blank templates from the programs and coaches pages, in every site language.
import type { SiteLang } from "@/lib/siteLang";

export const PRINTABLE_LINKS: Record<SiteLang, [string, string]> = {
  en: ["Prefer to write your own workouts on paper?", "Free printable workout templates"],
  es: ["¿Prefieres anotar tus propios entrenamientos en papel?", "Plantillas de entrenamiento imprimibles gratis (en inglés)"],
  fr: ["Vous préférez noter vos propres séances sur papier ?", "Modèles d'entraînement gratuits à imprimer (en anglais)"],
  de: ["Du schreibst dein Training lieber selbst auf Papier?", "Kostenlose Trainingsvorlagen zum Ausdrucken (auf Englisch)"],
  it: ["Preferisci annotare i tuoi allenamenti su carta?", "Modelli di allenamento gratuiti da stampare (in inglese)"],
  ja: ["自分のトレーニングを紙に記録したい方へ。", "無料の印刷用トレーニングテンプレート（英語）"],
  pt: ["Prefere anotar seus próprios treinos no papel?", "Modelos de treino gratuitos para imprimir (em inglês)"],
  ko: ["운동을 직접 종이에 기록하고 싶으신가요?", "무료 인쇄용 운동 템플릿 (영어)"],
  pl: ["Wolisz zapisywać własne treningi na papierze?", "Darmowe szablony treningowe do druku (po angielsku)"],
  tr: ["Antrenmanlarını kâğıda yazmayı mı tercih ediyorsun?", "Ücretsiz yazdırılabilir antrenman şablonları (İngilizce)"],
};

export const CHECKIN_LINKS: Record<SiteLang, [string, string]> = {
  en: ["Prefer paper check-ins?", "Printable client check-in form"],
  es: ["¿Prefieres hacer el seguimiento en papel?", "Formulario imprimible de seguimiento para clientes (en inglés)"],
  fr: ["Vous préférez les bilans sur papier ?", "Formulaire de suivi client à imprimer (en anglais)"],
  de: ["Lieber Check-ins auf Papier?", "Check-in-Formular für Kunden zum Ausdrucken (auf Englisch)"],
  it: ["Preferisci i check-in su carta?", "Modulo di check-in per clienti da stampare (in inglese)"],
  ja: ["紙でチェックインしたい方へ。", "印刷用クライアントチェックインフォーム（英語）"],
  pt: ["Prefere fazer check-ins no papel?", "Formulário de check-in para clientes para imprimir (em inglês)"],
  ko: ["종이로 체크인하고 싶으신가요?", "인쇄용 고객 체크인 양식 (영어)"],
  pl: ["Wolisz podsumowania na papierze?", "Formularz podsumowania dla klientów do druku (po angielsku)"],
  tr: ["Takibi kâğıt üzerinde mi yapmayı tercih ediyorsun?", "Yazdırılabilir danışan takip formu (İngilizce)"],
};
