import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// 3. parti yedi araç (sen). extra/en.ts ile aynı yapı.
const rpePage: ToolPageText = {
  title: "RPE tablosu: her tekrar sayısı ve RPE için ağırlık",
  description:
    "RPE ve RIR tablosu: tek tekrar maksimumunu gir; RPE 6,5–10 arasında 1–12 tekrar için ağırlığı veya her tekrarın maksimum yüzdesini gör.",
  name: "RPE tablosu",
  intro: "RPE 8'de 5 tekrarlık set ne kadar ağır olmalı? Tek tekrar maksimumunu gir, tablodan oku veya yüzdelere geç.",
  sticky: "Her setin ağırlığı, hesaplanmış",
  mid: {
    title: "Tabloyu salonda bırak",
    body: "{app} her setin ağırlığını rezerv tekrar hedefinden belirler ve son setine göre ayarlar.",
    button: "Antrenmanımı planla",
  },
  end: {
    title: "Matematik yok, çabaya göre çalış",
    body: "{app} setlerini rezerv tekrara göre planlar, blok boyunca hedefi düşürür ve hak edince ağırlığı artırır.",
  },
  faq: [
    [
      "Kaldırışta RPE ne demek?",
      "Algılanan çaba: setin 1–10 ölçeğinde ne kadar zor olduğu. RPE 10 bir tekrar daha yok, RPE 9 bir kaldı, RPE 8 iki kaldı demektir.",
    ],
    [
      "RPE ile RIR farkı?",
      "Aynı şeyin zıt uçlarından bakışı. RIR kalan tekrarlar; RPE 10 eksi RIR, yani RPE 8 RIR 2'dir. Birçok kişi kalan tekrarı saymayı daha kolay bulur.",
    ],
    [
      "Hangi RPE'de çalışmalıyım?",
      "Çoğu iş seti RPE 7–9 (1–3 tekrar kaldı). Güç ve kas için yeterli, sonraki seans için de toparlanma payı var. RPE 10'u ara sıra test için sakla.",
    ],
    [
      "Tablo gerçek setlerimle neden uyuşmuyor?",
      "Tablo tek tekrar maksimum formüllerinden gelir; çoğu kişi ve hareket için uyar ama herkese değil. Yüksek tekrarda tablodan iyisen setlerine güven.",
    ],
  ],
  more: {
    heading: "RPE tablosu nasıl kullanılır",
    paragraphs: [
      "Yaptığın tekrar sayısının satırını ve istediğin çabanın sütununu bul; hücre ağırlıktır. RPE 8'de 5 tekrar aslında 7 tekrarlık çabadır (5 yapıldı, 2 kaldı) — tükenişe 7 kez kaldırabileceğin ağırlık.",
      "Sayılar tek tekrar maksimum hesaplayıcımızla aynı tahminden: tükenişe 10 tekrara kadar Brzycki, Epley ve yeni ağırlık bağımlı denklemin ortalaması; üstünde Mayhew, Wathan ve yeni denklem. Yarım adımlar (RPE 8,5) “belki bir tekrar daha” demektir.",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "rezerv tekrarlar" },
    { href: "/tr/tools/one-rep-max-calculator/", label: "tek tekrar maksimum hesaplayıcı" },
    { href: "/blog/should-you-train-to-failure/", label: "tükenişe kadar çalışmalı mısın?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Güç standartları: ne kadar güçlüyüm?",
  description:
    "Bench, squat, deadlift, press veya row'daki son setinin, senin kilo, yaş ve cinsiyetindeki antrenmanlılarla nasıl kıyaslandığını gör.",
  name: "Güç standartları",
  intro:
    "Ne kadar güçlüyüm? Büyük bir kaldırışın son setini gir; senin gibi antrenman yapanlar arasında nerede olduğunu gör: aynı vücut ağırlığı, yaş ve cinsiyet düzeltmeli.",
  sticky: "Güç puanını takip et",
  mid: {
    title: "Sıranın yükseldiğini izle",
    body: "{app} kaydettiğin her kaldırışı aynı standartlarla puanlar; hangileri önde, hangileri geride görürsün.",
    button: "Ücretsiz takibe başla",
  },
  end: {
    title: "Güçteki boşlukları kapat",
    body: "{app} geride kalan kaldırışları görür, o kaslara daha fazla iş planlar ve her sete doğru ağırlığı koyar.",
  },
  faq: [
    [
      "Kiloma göre iyi bench nedir?",
      "Bir–iki yıl antrenman yapan biri genelde erkekte vücut ağırlığından biraz fazla tek tekrar, kadında yaklaşık üçte ikisi bench yapar. Yukarıdan Bench press seç, kendi kilo ve yaşın için rakamları gör.",
    ],
    [
      "Vücut ağırlığı neden önemli?",
      "Daha ağır olanlar mutlak olarak daha fazla kaldırır; 60 kg'lık squat ile 100 kg'lığı adil kıyaslamak olmaz. Standartlar kiloya göre ölçeklenir.",
    ],
    [
      "Yaş ve cinsiyet neden düzeltilir?",
      "Güç kabaca 23–40 arası zirve, sonra yavaş düşer; kadınlar alt vücutta aynı kilodaki erkeklerin yaklaşık dörtte üçü, üst vücutta üçte ikisini kaldırır. Düzeltme benzer olanlarla kıyaslar.",
    ],
    [
      "Bu gerçek insanların sıralaması mı?",
      "Hayır. Tipik standartlardan tahmin: antrenmanlıların nerede olduğunun modeli, gerçek kaldırış veritabanı değil. Hangi kaldırışlar önde, hangileri geride görmek için kullan; kesin sıra değil.",
    ],
  ],
  more: {
    heading: "Standartlar nasıl işler",
    paragraphs: [
      "Setin, tek tekrar maksimum hesaplayıcıdaki gibi tahmini tek tekrar maksimuma çevrilir. Aynı harekette senin kilondaki tipik orta seviye ile kıyaslanır; yaş (23 altı, 40 sonrası yılda ~%1,2, 60 sonrası daha fazla) ve cinsiyet düzeltilir. Antrenmanlılar standart etrafına yayılır; sonuç muhtemelen onlardan yüzde kaçının üstünde olduğundur.",
      "Tablo her yüzdelik adımdaki tahmini tek tekrar maksimumu gösterir. 50. yüzdelik tipik orta; 90. yıllarca düzenli antrenmandan sonra güçlü biri.",
    ],
  },
  reading: [
    { href: "/tr/tools/one-rep-max-calculator/", label: "tek tekrar maksimum hesaplayıcı" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "başlangıç ağırlıklarını bulma" },
    { href: "/blog/strength-training-over-40/", label: "40 yaş üstü güç antrenmanı" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Vücut yağı hesaplayıcı: mezura yöntemi",
  description: "Bel, boyun, kalça ve boydan ABD Donanması yöntemiyle vücut yağı yüzdesini tahmin et; cm veya inç, yaygın kategorilerle.",
  name: "Vücut yağı hesaplayıcı",
  intro: "Mezura ve boydan vücut yağı yüzdesi, ABD Donanması yöntemiyle; tartı, kumpas veya tarama gerekmez.",
  sticky: "Kaldırışlarla yağı takip et",
  mid: {
    title: "Ölçülerin trende dönsün",
    body: "{app}'te bel ve boynu kaydet; bir dokunuş bugünkü yağı saklar, kalori, FFMI ve koç notları doğru kalır.",
    button: "Ücretsiz başla",
  },
  end: {
    title: "Yağı ver, kası koru",
    body: "{app} antrenmanı toparlanma ve ilerlemeye göre planlar; bel veya yağ yanlış yöne giderse koç fark eder.",
  },
  faq: [
    [
      "Mezura yöntemi ne kadar doğru?",
      "Çoğu kişide DEXA'dan 3–4 puan içinde. Çok kaslılarda biraz yüksek okuyabilir; kalın boyun ve kaslı bel formülde yağ gibi görünür. Her sefer aynı ölçülürse değişim takibi için iyidir.",
    ],
    [
      "Nereden ölçülür?",
      "Bel göbekte, gevşek, nefes verince. Boyun elmacık kemiği altı, önde hafif aşağı eğik bant. Kadınlar en geniş kalça da. Her ölçü üç kez, ortanca değer.",
    ],
    [
      "Sağlıklı vücut yağı yüzdesi?",
      "American Council on Exercise: erkekte ortalama ~18–24, kadında 25–31; fit 14–17 ve 21–24; sporcular daha düşük. Esansiyel yağ erkekte ~2–5, kadında 10–13.",
    ],
    ["Ne sıklıkla ölçmeli?", "Haftada bir veya iki, aynı saat ve yemekten önce. Günlük değişimlerin çoğu sudur."],
  ],
  more: {
    heading: "Formül",
    paragraphs: [
      "Hodgdon ve Beckett'in 1984'te ABD Donanması için yayınladığı yöntem. Erkekte: 495 ÷ (1,0324 − 0,19077 × log(bel − boyun) + 0,15456 × log(boy)) − 450, cm. Kadında bel + kalça − boyun, kendi sabitleri. İnç önce cm'ye çevrilir.",
    ],
  },
  reading: [
    { href: "/tr/tools/ffmi-calculator/", label: "FFMI hesaplayıcı" },
    { href: "/tr/tools/tdee-calculator/", label: "TDEE hesaplayıcı" },
    { href: "/tr/tools/macro-calculator/", label: "makro hesaplayıcı" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "FFMI hesaplayıcı: yağsız kütle indeksi",
  description: "Kilo, boy ve vücut yağından FFMI hesapla; 1,8 m'ye normalize, kadın-erkek bantları ve sonraki banta kalan yağsız kütle.",
  name: "FFMI hesaplayıcı",
  intro: "Yağsız kütle indeksi: boyuna göre ne kadar kas taşıyorsun — BMI bunu söylemez — ve sonraki banta ne kadar yağsız kütle kaldı.",
  sticky: "Yağsız kütlenin büyümesini izle",
  mid: {
    title: "FFMI'n, kendi tartılarından",
    body: "{app} son tartı ve vücut yağından FFMI hesaplar ve sonraki banta ne kadar yağsız kütle gerektiğini söyler.",
    button: "Ücretsiz başla",
  },
  end: {
    title: "Kası kur, sonra koru",
    body: "{app} bloklar halinde planlar, hak edince ağırlık ve tekrar ekler, yorgunluk zarar vermeden deload yapar.",
  },
  faq: [
    [
      "İyi FFMI nedir?",
      "Erkekte ~18–20 ortalama, 20–22 üstü, 22–23 mükemmel, 23–25 üstün. Kadın bantları yaklaşık 4 düşük. Kaba rehberler.",
    ],
    [
      "Doğal FFMI sınırı?",
      "Kouri 1995: ilaçsızlar nadiren normalize 25'i geçer; steroid kullananların çoğu geçer. Doğalda geçenler var; rehberdir, test değil.",
    ],
    [
      "Normalize FFMI ne?",
      "Uzun olan daha fazla yağsız kütle taşır; normalize değere 6,1 × (1,8 − boy m) eklenir. Farklı boyları kıyaslamayı kolaylaştırır.",
    ],
    ["Neden BMI değil FFMI?", "BMI kas ile yağı ayırt etmez; kaslılar çoğu kez fazla kilolu görünür. FFMI sadece yağsız kütleyi sayar."],
  ],
  more: {
    heading: "Nasıl hesaplanır",
    paragraphs: [
      "Yağsız kütle = kilo × (1 − yağ ÷ 100). FFMI yağsız kg ÷ boy m²; normalize FFMI 6,1 × (1,8 − boy) ekler. Pound ve inç önce metriğe. Vücut yağı sayısı kadar iyidir; her sefer aynı ölç.",
    ],
  },
  reading: [
    { href: "/tr/tools/body-fat-calculator/", label: "vücut yağı hesaplayıcı" },
    { href: "/tr/tools/macro-calculator/", label: "makro hesaplayıcı" },
    { href: "/tr/tools/strength-standards/", label: "güç standartları" },
  ],
};

const hrPage: ToolPageText = {
  title: "Nabız zonu hesaplayıcı: beş zon",
  description: "Yaştan maksimum nabız ve beş antrenman zonu; maksimumun yüzdesi veya dinlenme nabzın varsa nabız rezervi.",
  name: "Nabız zonu hesaplayıcı",
  intro: "Yaş veya kendi maksimumundan maksimum nabız ve beş zon; dinlenme nabzın varsa rezerv yöntemi de.",
  sticky: "Her sette nabız",
  mid: {
    title: "Kaldırırken canlı nabız",
    body: "{app} antrenmanda göğüs bandı veya saati okur, her sette nabzı gösterir, toparlanınca dinlenmeyi erken bitirebilir.",
    button: "Ücretsiz başla",
  },
  end: {
    title: "Gerektiği kadar dinlen, fazlası değil",
    body: "{app} dinlenmeyi sayar, nabız ve uykudan toparlanmayı okur, günün antrenmanını buna göre ayarlar.",
  },
  faq: [
    [
      "Maksimum nabız nasıl bulunur?",
      "Tanaka: 208 − 0,7 × yaş; yetişkinlerde eski 220 − yaştan daha doğru. Formüller ±10 vurabilir; zor efor daha yüksek gördüyse onu kullan.",
    ],
    [
      "Nabız rezervi nedir?",
      "Dinlenme ile maksimum arasındaki fark. Bununla zonlar (Karvonen) formuna uyum sağlar; dinlenme düşünce zonlar kayar.",
    ],
    [
      "Beş zon ne için?",
      "Zon 1 toparlanma ve ısınma; 2 konuşarak yapılan hafif kardiyo; 3 daha zor sürekli iş; 4 ağır interval; 5 bir–iki dakikalık tam gaz.",
    ],
    [
      "Kaldırışta nabız nasıl yardım eder?",
      "Ağır setler arasında nabzın zon 2 üstüne dönmesi sonraki sete hazır olduğunun işareti. Devre veya finisher'ın ne kadar zor olduğunu da gösterir.",
    ],
  ],
  more: {
    heading: "Zonlar",
    paragraphs: [
      "Zonlar maksimum nabzın %50–60, 60–70, 70–80, 80–90 ve 90–100'ü. Rezervde her yüzde dinlenme–maksimum aralığının yüzdesi, dinlenmeye eklenir.",
    ],
  },
  reading: [
    { href: "/tr/tools/interval-timer/", label: "interval zamanlayıcı" },
    { href: "/tr/tools/tdee-calculator/", label: "TDEE hesaplayıcı" },
    { href: "/blog/", label: "blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Interval zamanlayıcı: EMOM, Tabata ve özel turlar",
  description:
    "EMOM, Tabata ve kendi iş–dinlenme turların için ücretsiz çevrimiçi zamanlayıcı; geri sayım, her değişimden önce ses, kayıt yok.",
  name: "Interval zamanlayıcı",
  intro:
    "EMOM, Tabata veya kendi iş–dinlenme turların; beş saniye geri sayım ve her değişimden önce ses. Arka plandaki sekmede bile zaman tutar.",
  sticky: "Kendiliğinden başlayan zamanlayıcı",
  mid: {
    title: "Kendiliğinden başlayan dinlenme",
    body: "{app}'te seti kaydettiğin an dinlenme zamanlayıcısı başlar, kilit ekranı ve saatte sayar; interval zamanlayıcı bir dokunuş uzağında.",
    button: "Ücretsiz başla",
  },
  end: {
    title: "Güçlü bitir",
    body: "{app} kaldırışları planlar, vakit varsa kondisyon finisher ekler, her set ve turu kaydeder.",
  },
  faq: [
    [
      "EMOM nedir?",
      "Every minute on the minute: her dakikanın başında set yaparsın, kalan süre dinlenme. Hızlı set daha uzun dinlenme. On tur on dakika.",
    ],
    ["Tabata antrenmanı?", "20 saniye sert iş, 10 saniye dinlenme; sekiz tur, dört dakika. Izumi Tabata'nın 1996 interval çalışmasından."],
    [
      "Sekme değişince devam eder mi?",
      "Evet. Başlangıç saatinden konumu hesaplar; arka plan veya uyuyan ekran bozmaz. Sesler tarayıcıya göre dönene kadar bekleyebilir.",
    ],
    ["Ücretli mi?", "Hayır. Ücretsiz, hesap yok; girdiğin hiçbir şey saklanmaz veya gönderilmez."],
  ],
  reading: [
    { href: "/tr/tools/heart-rate-zone-calculator/", label: "nabız zonu hesaplayıcı" },
    { href: "/tr/tools/warm-up-calculator/", label: "ısınma hesaplayıcı" },
    { href: "/blog/", label: "blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Antrenman maksimumu hesaplayıcı: dört haftalık dalgalar",
  description:
    "Squat, bench, deadlift ve press için dört haftalık dalgalarda antrenman maksimumu ve her ana set: beşli, üçlü, 5-3-1 ve hafif hafta.",
  name: "Antrenman maksimumu hesaplayıcı",
  intro:
    "Squat, bench, deadlift ve overhead press için dört haftalık dalgalarda antrenman maksimumu ve ana setler, yükleyebileceğin plakalara yuvarlanmış.",
  sticky: "Kendi kendine ilerleyen dalgalar",
  mid: {
    title: "Tüm program senin için",
    body: "{app}'in ücretsiz Antrenman maksimumu dalgaları programı bu setleri her hafta hesaplar, son set tekrarlarını kaydeder, hak edince antrenman maksimumunu yükseltir.",
    button: "Ücretsiz başla",
  },
  end: {
    title: "Yavaş, istikrarlı, güçlü",
    body: "{app} bunun gibi sabit programları ücretsiz yürütür, her sette plakaları çizer, dinlenme zamanlayıcısı kendiliğinden başlar.",
  },
  faq: [
    [
      "Antrenman maksimumu nedir?",
      "Gerçek tek tekrar maksimumunun biraz altındaki sayı, genelde %90; haftanın tüm yüzdeleri bundan gelir. En iyinden hafif başlamak aylarca ilerleme payı verir.",
    ],
    [
      "Dört hafta nasıl işler?",
      "Hafta 1: antrenman maksimumunun %65, 75, 85'inde üç beşli. Hafta 2: üçlü %70, 80, 90. Hafta 3: beş, üç, bir %75, 85, 95. Her haftanın son seti temiz tekrar kadar. Hafta 4 hafif %40–60.",
    ],
    [
      "Ne zaman antrenman maksimumunu artırırım?",
      "Her dört haftada bench ve pres ~2,5 kg (5 lb), squat ve deadlift 5 kg (10 lb). Son setlerde tekrar kaçırırsan %90'a düşür.",
    ],
    [
      "Nereden geliyor?",
      "Dalgalar Jim Wendler'ın popüler programını izler; adı sahibine aittir. Bu hesaplayıcı ve programımız kendi yorumumuz.",
    ],
  ],
  reading: [
    { href: "/tr/tools/one-rep-max-calculator/", label: "tek tekrar maksimum hesaplayıcı" },
    { href: "/tr/tools/plate-calculator/", label: "plaka hesaplayıcı" },
    { href: "/tr/tools/warm-up-calculator/", label: "ısınma hesaplayıcı" },
  ],
};

export const TR_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "Tek tekrar maksimumun ({unit})",
      maxAria: "tek tekrar maksimum",
      show: "Göster",
      pct: "Maksimumun %'si",
      captionWeight: "{unit} cinsinden ağırlık, her set için en yakın {step}'e yuvarlanır (satırlar: tekrar; sütunlar: RPE, altında RIR).",
      captionPct: "Her set için maksimumunun payı (satırlar: tekrar; sütunlar: RPE, altında RIR).",
      reps: "Tekrar",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "Birim ve cinsiyet",
      man: "Erkek",
      woman: "Kadın",
      lift: "Kaldırış",
      lifts: {
        "back-squat": "Squat",
        "bench-press": "Bench",
        deadlift: "Deadlift",
        "overhead-press": "Press",
        "barbell-row": "Row",
      },
      bw: "Vücut ağırlığı ({unit})",
      bwAria: "vücut ağırlığı",
      age: "Yaş",
      ageAria: "yaş",
      weight: "Kaldırılan ağırlık ({unit})",
      weightAria: "kaldırılan ağırlık",
      reps: "Tekrar (tükenişe)",
      repsAria: "tekrar",
      e1rm: "Tahmini tek tekrar maksimum {weight}",
      noE1rm: "–",
      standing: "Senin gibi antrenman yapanların yaklaşık %{n}'inden güçlüsün",
      enterSet: "Konumunu görmek için set gir",
      tableCaption: "Kilo, yaş ve cinsiyet için her yüzdelikte tahmini tek tekrar maksimum",
      typical: "50. (tipik orta)",
      nth: "{n}.",
      note: "Tipik standartlardan tahmin; gerçek insan sıralaması değil. Aynı vücut ağırlığı, yaş ve cinsiyet düzeltmeli kıyas.",
      nextGoal: "Tahmininize +{gap} eklemek {n}. yüzdeliğe ulaştırır.",
      topBand: "Bu, tablonun en üstü olan 95. yüzdeliğin ötesinde. Çok güçlü: şimdi bunu koruyun.",
      median: "Sizinle aynı cinsiyet ve vücut ağırlığındaki ortanca Liftsmith sporcusunun tahmini {weight} ({n} sporcuya göre).",
      medianBehind: "{gap} kaldı.",
      medianPast: "{gap} öndesiniz.",
      medianLevel: "Aynı seviyedesiniz.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "Birimler",
      cm: "Santimetre",
      inches: "İnç",
      sex: "Cinsiyet",
      female: "Kadın",
      male: "Erkek",
      height: "Boy",
      waist: "Bel, göbekte",
      neck: "Boyun, elmacık kemiği altı",
      hips: "Kalça, en geniş nokta",
      check: "Ölçüleri kontrol et",
      women: "kadın",
      men: "erkek",
      range: "{from}–{to}%",
      andUp: "{from}% ve üzeri",
      note: "Kategoriler American Council on Exercise. Mezura yöntemi genelde DEXA'dan 3–4 puan içinde; çok kaslılarda biraz yüksek.",
      labels: {
        essential: "Esansiyel yağ",
        athletic: "Atletik",
        fit: "Formda",
        average: "Ortalama",
        high: "Yüksek",
      },
    },
  },
  "ffmi-calculator": {
    page: ffmiPage,
    ui: {
      units: "Birimler",
      metric: "Metrik",
      imperial: "İmperial",
      sex: "Cinsiyet",
      female: "Kadın",
      male: "Erkek",
      weightKg: "Kilo (kg)",
      weightLb: "Kilo (lb)",
      heightCm: "Boy (cm)",
      heightIn: "Boy (inç)",
      fat: "Vücut yağı (%)",
      lean: "Yağsız kütle {lean}.",
      before: "Boy düzeltmesinden önce: {n}.",
      next: "Yaklaşık {lean} daha yağsız kütlen {band}'a ulaşır.",
      women: "kadın",
      men: "erkek",
      under: "{n} altı",
      range: "{from}–{to}",
      andUp: "{n} ve üzeri",
      labels: {
        below: "Ortalamanın altı",
        average: "Ortalama",
        above: "Ortalamanın üstü",
        excellent: "Mükemmel",
        superior: "Üstün",
        rare: "İlaçsız nadir",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "Yaş",
      max: "Maksimum nabız (bpm)",
      estimated: "Yaştan tahmin: 208 − 0,7 × {age} = {max}.",
      own: "Kendi sayın.",
      useEstimate: "Tahmini kullan",
      method: "Yöntem",
      ofMax: "Maksimumun %'si",
      reserve: "Nabız rezervi",
      resting: "Dinlenme nabzı (bpm)",
      zone: "Zon {n} · {name}",
      underZone2: "Ağır setler arasında nabız yaklaşık {bpm} bpm'nin (zon 2 üstü) altına inince sonraki sete başlayabilirsin.",
      zones: [
        ["Toparlanma", "Isınma, soğuma, setler arası yürüyüş."],
        ["Dayanıklılık", "Konuşarak yapılan hafif kardiyo; setler arası toparlanma tabanı."],
        ["Tempo", "İş gibi hissettiren sürekli kardiyo."],
        ["Eşik", "Ağır intervaller ve devreler."],
        ["Maksimum", "Tam gaz, en fazla bir–iki dakika."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "Tür",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "Kendi" },
      every: "Her (saniye)",
      work: "İş (saniye)",
      rest: "Dinlenme (saniye)",
      rounds: "Tur",
      total: "Toplam {time}, 5 saniyelik geri sayımla.",
      phases: { ready: "Hazırlan", work: "İş", rest: "Dinlenme", done: "Bitti" },
      waiting: "Hazırsan başla",
      roundOf: "Tur {round} / {of}",
      workRound: "İş, tur {round} / {of}",
      start: "Başlat",
      pause: "Duraklat",
      resume: "Sürdür",
      reset: "Sıfırla",
      again: "Yeniden başla",
      finished: "Tur: {rounds} · Çalışma: {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "Birimler",
      tm: "Antrenman maksimumu",
      pct90: "Maksimumun %90'ı",
      pct85: "Maksimumun %85'i",
      hint: "%90 ile başla. 3. haftanın son tekrarı rezervsiz çıkmazsa %85 kullan.",
      lifts: ["Squat", "Bench press", "Deadlift", "Overhead press"],
      max: "{name} maksimumu ({unit})",
      tmLine: "Antrenman maksimumu {weight} {unit}",
      weeks: ["Hafta 1: beşli", "Hafta 2: üçlü", "Hafta 3: beş, üç, bir", "Hafta 4: hafif hafta"],
      caption: "{name}: dört hafta ana set",
      bump: '"+" temiz tekrar kadar demektir. Her dört haftada bench ve pres antrenman maksimumuna 2,5 kg (5 lb), squat ve deadlift\'e 5 kg (10 lb) ekle.',
    },
  },
};
