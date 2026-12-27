// Words for the filtered city gym pages (src/server/gymFilteredPage.ts), in all ten site languages. Server only.
import type { MsgLang } from "@/lib/messageText";

interface FilterText {
  h24: string;
  wheel: string;
  short24: string;
  shortWheel: string;
  intro24: string;
  introWheel: string;
  note24: string;
  noteWheel: string;
  browse: string;
  list: string;
  including: string;
}

export const GYM_FILTER_TEXT: Record<MsgLang, FilterText> = {
  en: {
    h24: "24-hour gyms in {city}",
    wheel: "Wheelchair-accessible gyms in {city}",
    short24: "24-hour gyms",
    shortWheel: "Wheelchair-accessible gyms",
    intro24: "{city}: {count} gyms have recorded opening hours of 24 hours a day, every day.",
    introWheel: "{city}: {count} gyms are recorded as wheelchair accessible.",
    note24:
      "Only gyms whose recorded hours confirm they are open around the clock are listed. Check with the gym before going, especially on holidays.",
    noteWheel:
      "Only gyms recorded as fully wheelchair accessible are listed. Contact the gym to confirm access to the entrance, changing rooms and equipment you need.",
    browse: "Find a gym by feature",
    list: "Gyms",
    including: "Including {names}.",
  },
  es: {
    h24: "Gimnasios abiertos 24 horas en {city}",
    wheel: "Gimnasios accesibles en silla de ruedas en {city}",
    short24: "Gimnasios de 24 horas",
    shortWheel: "Gimnasios accesibles en silla de ruedas",
    intro24: "{city}: {count} gimnasios tienen registrado un horario de 24 horas todos los días.",
    introWheel: "{city}: {count} gimnasios figuran como accesibles en silla de ruedas.",
    note24:
      "Solo aparecen los gimnasios cuyo horario registrado confirma que abren las 24 horas. Consulta con el gimnasio antes de ir, sobre todo en días festivos.",
    noteWheel:
      "Solo aparecen los gimnasios registrados como totalmente accesibles en silla de ruedas. Contacta con el gimnasio para confirmar el acceso a la entrada, los vestuarios y el equipo que necesitas.",
    browse: "Buscar gimnasios por característica",
    list: "Gimnasios",
    including: "Entre ellos: {names}.",
  },
  fr: {
    h24: "Salles de sport ouvertes 24 h/24 : {city}",
    wheel: "Salles de sport accessibles en fauteuil roulant : {city}",
    short24: "Salles ouvertes 24 h/24",
    shortWheel: "Salles accessibles en fauteuil roulant",
    intro24: "{city} : {count} salles de sport indiquent des horaires d'ouverture 24 h/24, tous les jours.",
    introWheel: "{city} : {count} salles de sport sont indiquées comme accessibles en fauteuil roulant.",
    note24:
      "Seules les salles dont les horaires enregistrés confirment une ouverture permanente sont affichées. Vérifiez auprès de la salle avant de vous déplacer, surtout les jours fériés.",
    noteWheel:
      "Seules les salles enregistrées comme entièrement accessibles en fauteuil roulant sont affichées. Contactez la salle pour vérifier l'accès à l'entrée, aux vestiaires et aux équipements dont vous avez besoin.",
    browse: "Trouver une salle selon vos besoins",
    list: "Salles de sport",
    including: "Notamment : {names}.",
  },
  de: {
    h24: "24-Stunden-Fitnessstudios in {city}",
    wheel: "Rollstuhlgerechte Fitnessstudios in {city}",
    short24: "24-Stunden-Fitnessstudios",
    shortWheel: "Rollstuhlgerechte Fitnessstudios",
    intro24: "{city}: {count} Fitnessstudios sind mit Öffnungszeiten rund um die Uhr an jedem Tag verzeichnet.",
    introWheel: "{city}: {count} Fitnessstudios sind als rollstuhlgerecht verzeichnet.",
    note24:
      "Hier stehen nur Studios, deren erfasste Öffnungszeiten eine durchgehende Öffnung bestätigen. Erkundige dich vor dem Besuch beim Studio, besonders an Feiertagen.",
    noteWheel:
      "Hier stehen nur Studios, die als vollständig rollstuhlgerecht erfasst sind. Kläre mit dem Studio, ob Eingang, Umkleiden und die Geräte, die du brauchst, zugänglich sind.",
    browse: "Fitnessstudios nach Merkmal finden",
    list: "Fitnessstudios",
    including: "Darunter: {names}.",
  },
  it: {
    h24: "Palestre aperte 24 ore: {city}",
    wheel: "Palestre accessibili in sedia a rotelle: {city}",
    short24: "Palestre aperte 24 ore",
    shortWheel: "Palestre accessibili in sedia a rotelle",
    intro24: "{city}: {count} palestre risultano aperte 24 ore su 24, tutti i giorni.",
    introWheel: "{city}: {count} palestre risultano accessibili in sedia a rotelle.",
    note24:
      "Sono elencate solo le palestre i cui orari registrati confermano l'apertura continua. Verifica con la palestra prima di andare, soprattutto nei giorni festivi.",
    noteWheel:
      "Sono elencate solo le palestre registrate come completamente accessibili in sedia a rotelle. Contatta la palestra per verificare l'accesso all'ingresso, agli spogliatoi e alle attrezzature che ti servono.",
    browse: "Trova una palestra per caratteristica",
    list: "Palestre",
    including: "Tra cui: {names}.",
  },
  ja: {
    h24: "{city}の24時間営業ジム",
    wheel: "{city}の車いす対応ジム",
    short24: "24時間営業ジム",
    shortWheel: "車いす対応ジム",
    intro24: "{city}では、{count}件のジムが毎日24時間営業として登録されています。",
    introWheel: "{city}では、{count}件のジムが車いす対応として登録されています。",
    note24: "登録された営業時間で24時間営業が確認できるジムのみを掲載しています。特に祝日は、訪れる前にジムへご確認ください。",
    noteWheel:
      "車いすで全面的に利用できると登録されているジムのみを掲載しています。入口、更衣室、必要な器具が利用できるかは、ジムにお問い合わせください。",
    browse: "条件からジムを探す",
    list: "ジム一覧",
    including: "例：{names}。",
  },
  pt: {
    h24: "Academias 24 horas em {city}",
    wheel: "Academias acessíveis para cadeirantes em {city}",
    short24: "Academias 24 horas",
    shortWheel: "Academias acessíveis para cadeirantes",
    intro24: "{city}: {count} academias têm horário registrado de 24 horas, todos os dias.",
    introWheel: "{city}: {count} academias estão registradas como acessíveis para cadeirantes.",
    note24:
      "A lista mostra apenas academias cujo horário registrado confirma funcionamento 24 horas. Confirme com a academia antes de ir, principalmente em feriados.",
    noteWheel:
      "A lista mostra apenas academias registradas como totalmente acessíveis para cadeirantes. Entre em contato com a academia para confirmar o acesso à entrada, aos vestiários e aos equipamentos de que você precisa.",
    browse: "Encontre academias por característica",
    list: "Academias",
    including: "Entre elas: {names}.",
  },
  ko: {
    h24: "{city} 24시간 헬스장",
    wheel: "{city} 휠체어 이용 가능 헬스장",
    short24: "24시간 헬스장",
    shortWheel: "휠체어 이용 가능 헬스장",
    intro24: "{city}에서 매일 24시간 운영하는 것으로 등록된 헬스장은 {count}곳이에요.",
    introWheel: "{city}에서 휠체어 이용이 가능한 것으로 등록된 헬스장은 {count}곳이에요.",
    note24: "등록된 운영 시간으로 24시간 운영이 확인된 헬스장만 보여 드려요. 방문하기 전에, 특히 공휴일에는 헬스장에 확인하세요.",
    noteWheel:
      "휠체어로 전체 시설을 이용할 수 있다고 등록된 헬스장만 보여 드려요. 출입구, 탈의실, 필요한 운동 기구를 이용할 수 있는지 헬스장에 문의하세요.",
    browse: "조건별로 헬스장 찾기",
    list: "헬스장",
    including: "예: {names}.",
  },
  pl: {
    h24: "Siłownie całodobowe: {city}",
    wheel: "Siłownie dostępne dla osób na wózkach: {city}",
    short24: "Siłownie całodobowe",
    shortWheel: "Siłownie dostępne dla osób na wózkach",
    intro24: "{city}: liczba siłowni z zapisanymi godzinami otwarcia przez całą dobę, codziennie: {count}.",
    introWheel: "{city}: liczba siłowni zapisanych jako dostępne dla osób na wózkach: {count}.",
    note24:
      "Lista obejmuje tylko siłownie, których zapisane godziny potwierdzają otwarcie przez całą dobę. Przed wizytą sprawdź godziny w siłowni, zwłaszcza w święta.",
    noteWheel:
      "Lista obejmuje tylko siłownie zapisane jako w pełni dostępne dla osób na wózkach. Skontaktuj się z siłownią, aby potwierdzić dostęp do wejścia, szatni i potrzebnego sprzętu.",
    browse: "Znajdź siłownię według udogodnień",
    list: "Siłownie",
    including: "Między innymi: {names}.",
  },
  tr: {
    h24: "{city}: 24 saat açık spor salonları",
    wheel: "{city}: tekerlekli sandalyeye uygun spor salonları",
    short24: "24 saat açık spor salonları",
    shortWheel: "Tekerlekli sandalyeye uygun spor salonları",
    intro24: "{city}: {count} spor salonunun kayıtlı çalışma saatleri her gün 24 saat.",
    introWheel: "{city}: {count} spor salonu tekerlekli sandalyeye uygun olarak kayıtlı.",
    note24:
      "Yalnızca kayıtlı çalışma saatleri günün her saati açık olduğunu doğrulayan salonlar listelenir. Özellikle tatil günlerinde gitmeden önce salonla iletişime geç.",
    noteWheel:
      "Yalnızca tekerlekli sandalyeyle tamamen erişilebilir olarak kayıtlı salonlar listelenir. Girişe, soyunma odalarına ve ihtiyacın olan ekipmanlara erişimi doğrulamak için salonla iletişime geç.",
    browse: "Özelliğe göre spor salonu bul",
    list: "Spor salonları",
    including: "Bunlar arasında: {names}.",
  },
};

export function gymFilterText(lang: MsgLang, key: keyof FilterText, vars: Record<string, string | number> = {}): string {
  return GYM_FILTER_TEXT[lang][key].replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));
}
