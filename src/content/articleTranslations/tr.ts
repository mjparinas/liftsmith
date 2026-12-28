// Article translations: tr.
import type { LanguageArticles } from "./types";

const data: LanguageArticles = {
  words: {
    tip: "İpucu:",
    updated: "Güncellenme:",
    minutes: "{n} dk okuma",
    free: "Ücretsiz başla, hesap gerekmez.",
    questions: "Sorular",
    editorial: "Yazılarımızı nasıl yazıyor ve kontrol ediyoruz: [editoryal standartlar](/editorial-standards/).",
    keepReading: "Okumaya devam et",
    inEnglish: "İngilizce",
    tryApp: "Uygulamayı dene",
    heroAlt: "{title}: başlığın yanında Liftsmith'in 3D figürü",
    figureAlt: "Liftsmith'in 3D figürü {name} hareketini tekrarın ortasında gösteriyor; vurgulanan kaslar: {muscles}",
    figureCaption: "{name}, uygulamadaki 3D gösterimden. En çok çalışan kaslar: {muscles}.",
    homeArticles: "Antrenman yazıları ve rehberleri",
    topics: {
      workouts: "Antrenmanlar",
      programming: "Antrenman planlama",
      strength: "Kuvvet",
      beginners: "Yeni başlayanlar",
      "home-workouts": "Ev antrenmanları",
      recovery: "Toparlanma",
      nutrition: "Beslenme",
      tracking: "Kayıt ve ilerleme",
      coaching: "Koçluk",
    },
    cta: {
      plan: {
        title: "Bugün senin için planlanmış bir antrenman al",
        body: "Liftsmith egzersizlerini, setlerini, tekrarlarını ve ağırlıklarını ekipmanına ve toparlanmana göre seçer, ardından her antrenmanda ilerletir.",
        button: "Bugünün antrenmanını al",
      },
      time: {
        title: "Dakikalarını seç, antrenmanını al",
        body: "Liftsmith'i 20, 30 veya 45 dakikaya ayarla; ısınma ve dinlenme dahil olmak üzere bu süreye uyan bir antrenman hazırlasın.",
        button: "Kısa bir antrenman oluştur",
      },
      home: {
        title: "Ev salonun için hazırlanmış bir plan",
        body: "Plakalara ve dambıllara kadar sahip olduklarını Liftsmith'e söyle; her antrenman yalnızca bunları kullansın.",
        button: "Ev antrenmanlarımı planla",
      },
      bodyweight: {
        title: "Ekipmansız eksiksiz antrenmanlar",
        body: "Liftsmith'te vücut ağırlığı salonunu seç ve her kas için eksiksiz bir plan al; güçlendikçe daha zor varyasyonlara geç.",
        button: "Vücut ağırlığı planına başla",
      },
      progress: {
        title: "Bir sonraki sefer tam olarak ne kaldıracağını bil",
        body: "Liftsmith hak ettiğinde bir tekrar veya bir ağırlık adımı ekler, hedefi tutturamadığında azaltır; böylece her antrenman seni ileri taşır.",
        button: "İlerlemeye başla",
      },
    },
    screens: {
      today: {
        alt: "Liftsmith'in Bugün ekranı: her egzersizi, setleri ve seçilme nedenleriyle bugün için planlanan antrenman",
        caption: "Liftsmith'te Bugün: sen uygulamayı açmadan antrenman planlanmıştır ve her egzersizin yanında bir neden bulunur.",
      },
      progress: {
        alt: "Liftsmith'in İlerleme ekranı: sırada ne yapılacağı, yükselen tahmini maksimumlar ve bu haftanın kas başına setleri",
        caption: "İlerleme: önce sırada ne yapılacağı, ardından tahmini maksimumların ve bu haftanın setleri.",
      },
      training: {
        alt: "Liftsmith'in antrenman ayarları: hedef, haftalık gün sayısı, antrenman süresi, uyarlanabilir antrenman seçenekleri ve süpersetler",
        caption: "Ayarlar › Antrenman: hedefin, günlerin, dakikaların ve uyarlanabilir antrenmanların nasıl oluşturulduğu.",
      },
      plates: {
        alt: "Liftsmith'in plaka hesaplayıcısı: hedef ağırlık için çubuğun her iki tarafına takılacak plakalar",
        caption: "Araçlar › Plakalar: salonundaki plakalarla çubuğun her iki tarafına ne takılacağı.",
      },
      gyms: {
        alt: "Liftsmith'te salonlar ve ekipmanlar: her salondaki ekipmanlar, plakalar ve çubuklar",
        caption: "Salonlar ve ekipmanlar: uygulamaya salonunda neler olduğunu söyle; her antrenman yalnızca bunları kullansın.",
      },
      warmup: {
        alt: "Liftsmith'in ısınma hesaplayıcısı: ilk çalışma ağırlığına kadar kademeli olarak artan setler",
        caption: "Araçlar › Isınma: plakalarınla oluşturabileceğin ağırlıklarla ilk çalışma ağırlığına kadar kademeli setler.",
      },
    },
  },
  articles: {
    "/blog/beginner-gym-workout-plan/": {
      source: "01f332cf",
      text: {
        title: "Sporda ilk 8 haftan: yeni başlayanlar için bir plan",
        seoTitle: "Yeni başlayanlar için spor planı: 8 hafta, haftada 3 gün",
        description:
          "Yeni başlayanlar için ücretsiz spor salonu planı: 8 hafta boyunca haftada üç gün tüm vücut antrenmanı, öğrenilecek hareketler, setler, tekrarlar ve ağırlıklar.",
        tag: "Yeni başlayanlar",
        "body.0.p":
          "En hızlı ilerlemeyi yeni başladığın dönemde kaydedersin. Karmaşık bir programa ihtiyacın yok. Birkaç iyi harekete, haftada üç güne ve ağırlığı artırmanın net bir yoluna ihtiyacın var.",
        "body.1.h2": "Plan",
        "body.2.p":
          "Ardışık olmayan üç günde antrenman yap (pazartesi, çarşamba, cuma uygun olur). İki antrenmanı dönüşümlü olarak uygula:",
        "body.3.p":
          "**Antrenman A:** [goblet squat](/exercises/goblet-squat/) 3×8–12, [dambıl bench press](/exercises/db-bench-press/) 3×8–12, [tek kol dambıl row](/exercises/db-row/) 3×8–12, [plank](/exercises/plank/) 3×30 sn.",
        "body.4.p":
          "**Antrenman B:** dambılla [Romanian deadlift](/exercises/db-rdl/) 3×8–12, [lat pulldown](/exercises/lat-pulldown/) 3×8–12, [oturarak dambıl omuz press](/exercises/db-shoulder-press/) 3×8–12, [geri lunge](/exercises/reverse-lunge/) her bacak için 2×10.",
        "body.5.p": "Setler arasında yaklaşık 2 dakika dinlen. Isınmayla birlikte her antrenman 45 ila 60 dakika sürer.",
        "body.7.h2": "Başlangıç ağırlıklarını seçme",
        "body.8.p":
          "Düşündüğünden daha hafif başla. İlk iki haftan pratik dönemidir. Yaklaşık 12 ila 14 tekrar kaldırabileceğin bir ağırlık seç ve 10 tekrar yap. Kolay geldiyse bir sonraki sefer artır. Çok hafif başladığı için kimse sakatlanmaz.",
        "body.9.h2": "Ağırlık artırma",
        "body.10.p":
          "[Çift aşamalı ilerleme](/guides/progressive-overload/) yöntemini kullan: her sette 12 tekrara ulaştığında ağırlığı en küçük artışla yükselt ve 8 tekrara dön. Yeni başlayanların çoğu aylarca her harekette bir veya iki haftada bir ağırlık artırır.",
        "body.11.h2": "8 hafta sonra",
        "body.12.p":
          "Hareketler doğal gelmeye başladığında halterle yapılan hareketlere geçmeye başla: [back squat](/exercises/back-squat/), [bench press](/exercises/bench-press/) ve [deadlift](/exercises/deadlift/). Bunlar yıllarca küçük adımlarla daha fazla ağırlık eklemeni sağlar.",
        "body.13.tip":
          "Her şeyi yaz. Yeni başlayanlar o kadar hızlı ilerler ki geçen haftanın değerlerini tahmin etmeye çalışırsan çok hafif veya çok ağır kaldırırsın.",
        "body.14.h2": "Planlamayı uygulamaya bırak",
        "body.15.p":
          "Liftsmith'e yeni başladığını, hangi ekipmanlara sahip olduğunu ve kaç gün antrenman yapabileceğini söyle; her antrenmanı senin için hazırlasın. Başlangıç ağırlıkları vücut ağırlığına ve deneyimine göre tahmin edilir ve ilk antrenmanın için biraz hafif ayarlanır. İlk antrenman ağırlığın çok hafif olduğunu gösterirse bir sonraki antrenman bunu hemen telafi eder.",
      },
    },
    "/blog/30-minute-strength-workout/": {
      source: "1095801c",
      text: {
        title: "Yine de güç kazandıran 30 dakikalık antrenmanlar",
        seoTitle: "30 dakikalık kuvvet antrenmanı: 3 hızlı spor salonu seansı",
        description:
          "Bugün yapabileceğin üç 30 dakikalık kuvvet antrenmanı: temel hareketler, eşleştirilmiş egzersizler, kısa ısınma ve akıllı dinlenmeyle verimli kısa seanslar.",
        tag: "Kısa antrenmanlar",
        "body.0.p":
          "Doğru şeylere ayırırsan otuz dakika gerçek ilerleme için yeterlidir. Sır daha çok çalışmak değil. Önemli olmayanları çıkarmak.",
        "body.1.h2": "Kısa antrenmanlar için beş kural",
        "body.2.ol.0":
          "**Bileşik hareketleri seç:** squat, itiş, row ve kalça menteşesi gibi aynı anda birden fazla kası çalıştıran hareketler.",
        "body.2.ol.1":
          "**Egzersizleri eşleştir:** birbiriyle çakışmayan egzersizleri seç ve dönüşümlü yap. [Süpersetlerin açıklaması](/blog/supersets-explained/) yazısına bak.",
        "body.2.ol.2": "**Daha az ısınma seti yap:** yalnızca ilk hareket için ağırlığı kademeli olarak düzgünce artır.",
        "body.2.ol.3": "**Her egzersizde iki ila üç zor set** yap. Faydanın çoğunu ilk setler sağlar.",
        "body.2.ol.4":
          "**Daha sık antrenman yap:** üç adet 30 dakikalık antrenman, zaman ayıramadığın bir adet 90 dakikalık antrenmandan daha iyidir.",
        "body.4.h2": "Üç örnek 30 dakikalık antrenman",
        "body.5.p":
          "**Tüm vücut A:** [goblet squat](/exercises/goblet-squat/) ile [tek kol dambıl row](/exercises/db-row/) eşleştirilir, 3 tur; ardından [dambıl bench press](/exercises/db-bench-press/) ile [dambıl Romanian deadlift](/exercises/db-rdl/) eşleştirilir, 3 tur.",
        "body.6.p":
          "**Tüm vücut B (halter):** [back squat](/exercises/back-squat/) 3 set, ardından [bench press](/exercises/bench-press/) ile [barbell row](/exercises/barbell-row/) eşleştirilir, 3 tur.",
        "body.7.p":
          "**Ekipmansız:** [split squat](/exercises/split-squat/) ile [şınav](/exercises/push-up/), ardından [tek bacak Romanian deadlift](/exercises/single-leg-rdl/) ile [kapıda havlu row](/exercises/towel-row/), her biri 3 tur, ayrıca bir [plank](/exercises/plank/).",
        "body.8.tip":
          "Gelmeden önce planla. Makineler arasında dolaşıp sırada ne yapacağına karar vermeye çalışmak kısa antrenmanları bitirir.",
        "body.9.h2": "Uygulama zamanına uysun",
        "body.10.p":
          "Liftsmith'te antrenman süresini 30 dakikaya ayarla; ısınma setleri, dinlenme ve hazırlık süresi dahil olmak üzere bu süreye uyan bir plan hazırlasın. Kaydırıcıyı hareket ettirdiğinde her şeyi yeniden düzenlemek yerine sona egzersiz ekler veya sondan çıkarır. Antrenmanın ortasında zamanın azalırsa Pro, planın geri kalanını kalan dakikalarına göre kısaltabilir.",
      },
    },
    "/blog/home-gym-dumbbell-workout/": {
      source: "33107e46",
      text: {
        title: "Yalnızca dambılla gerçek güç kazandıran ev antrenmanları",
        seoTitle: "Evde dambıl antrenmanı: güç için tüm vücut planı",
        description:
          "Yalnızca dambıl ve sehpayla her kası nasıl çalıştırırsın: en iyi egzersizler, haftalık bir plan ve sınırlı sayıda dambılla ilerlemeye devam etmenin yolları.",
        tag: "Ev salonu",
        "body.0.p":
          "Bir çift ayarlanabilir dambıl ve bir sehpa etkileyici bir vücut oluşturabilir. Halterin sağladığı ağır yüklerin bir kısmından mahrum kalırsın, ancak hareket açıklığı, denge ve tek seferde bir tarafı çalıştırma olanağı kazanırsın.",
        "body.1.h2": "Egzersizler",
        "body.3.h2": "Üç günlük bir plan",
        "body.4.p":
          "**1. gün:** dambıl bench press, tek kol row, goblet squat, yana açış, curl. **2. gün:** Bulgarian split squat, Romanian deadlift, eğimli bench press, arka omuz açışı. **3. gün:** oturarak omuz press, göğüs destekli row, yürüyerek lunge, baş üstü triceps extension, hammer curl. Her biri üç veya dört set, 8 ila 15 tekrar.",
        "body.6.h2": "Dambıllar yetersiz kaldığında ilerleme",
        "body.7.p":
          "Dambılla en zor kısım bacakları ağır çalıştırmaktır. Goblet squat kolaylaştığında tek bacak çalışmalarına geç: [Bulgarian split squat](/exercises/bulgarian-split-squat/) her bacağa binen yükü iki katına çıkarır. Diğer yöntemler:",
        "body.8.ul.0": "**Tekrar ekle:** yaklaşık 20 tekrara kadar çık, sonra egzersizi daha ağır yapmak yerine zorlaştır.",
        "body.8.ul.1": "**İnişi yavaşlat:** üç veya dört saniyede in.",
        "body.8.ul.2": "**Durakla:** squat'ın en alt noktası gibi en zor noktada bekle.",
        "body.8.ul.3": "**Tek seferde bir tarafı çalıştır:** tek kol row, tek bacak Romanian deadlift, tek kol press.",
        "body.9.tip":
          "Önce gerçekten ilk ihtiyaç duyacağın dambıl çiftini satın al. Çoğu kişi için bu, bacak hareketleri ve row için daha ağır bir çifttir.",
        "body.10.h2": "Tam olarak sahip olduklarına göre planla",
        "body.11.p":
          "Liftsmith'te “Ev salonu” seçeneğini seç ve hangi dambıllara sahip olduğunu belirt; önerdiği her ağırlık gerçekten kullanabileceğin bir ağırlık olur. Salonlar ekranı sırada ne alabileceğini de önerir: en fazla yeni egzersizin veya daha küçük ağırlık artışlarının önünü açacak plakalar ya da ekipmanlar. Mağaza bağlantıları veya sponsorlu öneriler yoktur.",
      },
    },
    "/blog/no-equipment-strength-workout/": {
      source: "252c97da",
      text: {
        title: "Ekipmansız kuvvet antrenmanı",
        seoTitle: "Ekipmansız kuvvet antrenmanı: egzersizler ve haftalık plan",
        description:
          "Evde, otelde veya parkta ekipmansız nasıl güç kazanırsın: temel egzersizler, bunları zorlaştırmanın yolları ve basit bir haftalık plan.",
        tag: "Vücut ağırlığı",
        "body.0.p":
          "Yalnızca vücudun ve zeminle güçlenebilirsin. Yöntem ağırlıklarla aynıdır: çalışmayı giderek zorlaştırmaya devam et. Ekleyecek plakan olmadığında bunu egzersizi değiştirerek yaparsın.",
        "body.1.h2": "Egzersizler",
        "body.3.h2": "İlerledikçe zorlaştır",
        "body.4.p": "Yaklaşık 15 ila 20 düzgün tekrar yapabildiğinde bir üst seviyeye geç:",
        "body.5.ul.0":
          "**İtiş:** [duvar şınavı](/exercises/wall-push-up/) → [şınav](/exercises/push-up/) → [ayaklar yüksekte şınav](/exercises/decline-push-up/) → [öne eğik şınav](/exercises/pseudo-planche-push-up/).",
        "body.5.ul.1":
          "**Bacaklar:** [vücut ağırlığıyla squat](/exercises/bodyweight-squat/) → [split squat](/exercises/split-squat/) → [shrimp squat](/exercises/shrimp-squat/) → [tek bacak squat](/exercises/pistol-squat/).",
        "body.5.ul.2":
          "**Kalça menteşesi:** [glute bridge](/exercises/glute-bridge/) → [tek bacak Romanian deadlift](/exercises/single-leg-rdl/) → [Nordic curl](/exercises/nordic-curl/).",
        "body.5.ul.3": "**Çekiş:** [kapıda havlu row](/exercises/towel-row/) ve takabiliyorsan bir barfiks çubuğu.",
        "body.7.h2": "Basit bir plan",
        "body.8.p":
          "Haftada üç gün, tüm vücut: bir itiş, bir çekiş, bir squat, bir kalça menteşesi ve bir core egzersizi; her biri üç set ve tükenişten bir veya iki tekrar önce durarak. Yavaş inmek (üç saniyede iniş) kolay tekrarları daha etkili kılar.",
        "body.9.tip":
          "Çekiş hareketleri, vücut ağırlığı antrenmanının zayıf noktasıdır. Mümkünse bir barfiks çubuğu veya bir çift jimnastik halkası edin: bunlar düz ve ters tutuşla barfiks çekmeni ve row yapmanı sağlar.",
        "body.10.h2": "Vücut ağırlığınla eksiksiz bir plan",
        "body.11.p":
          "Liftsmith'in “Vücut ağırlığı” salonu, hiç ekipman olmadan her büyük kas için eksiksiz antrenmanlar hazırlar; Vücut ağırlığı becerileri programı da tekrarlarını tamamladıkça her hareketi daha zor bir basamağa taşır.",
      },
    },
    "/guides/progressive-overload/": {
      source: "c0ef7aa8",
      text: {
        title: "Aşamalı aşırı yükleme: güçlenmeye devam etmenin yolu",
        description:
          "Aşamalı aşırı yüklemenin açıklaması: ilerlemenin yolları, adım adım çift aşamalı ilerleme, ağırlığı ne kadar hızlı artıracağın ve ilerleme durunca ne yapacağın.",
        tag: "İlerleme",
        "body.0.p":
          "Aşamalı aşırı yükleme, zaman içinde vücudundan biraz daha fazlasını istemek demektir. Sonsuza kadar aynı ağırlığı aynı tekrar sayısıyla kaldırırsan vücudunun değişmek için bir nedeni olmaz. Bir ara bir tekrar, başka bir zaman birkaç kilo ekle; vücudun uyum sağlamaya devam eder. Bu, tüm iyi programların paylaştığı ilkedir.",
        "body.1.h2": "İlerlemenin yolları",
        "body.2.ul.0": "**Daha fazla ağırlık**, aynı tekrarlarla: klasik yöntem ve güçlendiğinin en açık göstergesi.",
        "body.2.ul.1": "**Daha fazla tekrar**, aynı ağırlıkla: bir sonraki ağırlık artışı çok büyük olduğunda ilerlemenin en kolay yolu.",
        "body.2.ul.2": "**Daha fazla set**, hafta boyunca bir kas için: toparlanabileceğin sınıra kadar daha fazla toplam çalışma.",
        "body.2.ul.3": "**Daha iyi tekrarlar:** daha derin bir squat, kontrollü bir iniş, bir duraklama. Aynı ağırlıkla daha zor.",
        "body.2.ul.4": "**Daha az dinlenme**, aynı çalışma için: daha küçük bir etken, çoğunlukla kondisyon için yararlı.",
        "body.3.p": "Çoğu kişi için işin neredeyse tamamını tekrarlar ve ağırlık yapar.",
        "body.4.h2": "Adım adım çift aşamalı ilerleme",
        "body.5.p":
          "Çift aşamalı ilerleme, bunu haftadan haftaya uygulamanın en güvenilir yoludur. Bir tekrar aralığı seç, örneğin 6 ila 10:",
        "body.6.ol.0": "Her sette 6 tekrar kaldırabileceğin ve bir veya iki tekrar yedekte kalacağı bir ağırlıkla başla.",
        "body.6.ol.1": "Her antrenmanda setlerine bir tekrar eklemeye çalış.",
        "body.6.ol.2": "Her sette 10 tekrara ulaştığında mümkün olan en küçük ağırlık artışını yap ve 6 tekrara dön.",
        "body.6.ol.3": "Hedefinden iki veya daha fazla tekrar eksik kalırsan bir adım geri git ve yeniden ilerle.",
        "body.7.p": "Sırada ne yapacağını her zaman bilirsin ve ağırlık yalnızca hak ettiğinde artar.",
        "body.9.h2": "Ağırlık ne kadar hızlı artmalı?",
        "body.10.ul.0":
          "**Yeni başlayanlar** ilk birkaç ay boyunca, özellikle squat ve deadlift'te, çoğu zaman her antrenmanda ağırlık artırabilir.",
        "body.10.ul.1": "**Orta seviyedekiler** genellikle haftadan haftaya veya bir antrenman bloğu boyunca ilerler.",
        "body.10.ul.2": "**İleri seviyedekiler** büyük bir harekete birkaç kilo eklemek için bütün bir bloğa ihtiyaç duyabilir.",
        "body.11.p":
          "Küçük plakalar çok işe yarar. 60 kg'dan 62,5 kg'a çıkmak %4'lük bir artıştır; 60 kg'dan 65 kg'a çıkmak ise %8'dir ve bunu tekrarlamak zordur. Salonundaki artışlar büyükse aradaki farkı tekrarlarla kapat. [Plaka hesaplayıcı](/tools/plate-calculator/) plakalarınla hangi ağırlıkları oluşturabileceğini gösterir.",
        "body.12.h2": "İlerleme durduğunda",
        "body.13.p":
          "Herkes sonunda tıkanır. Her şeyi değiştirmeden önce temelleri kontrol et: yeterince uyuyor musun, yeterli protein alıyor musun, setler arasında yeterince dinleniyor musun ve ilgili kas için haftada yeterince set yapıyor musun? Ardından her seferinde tek bir değişiklik dene; örneğin kısa süreliğine daha hafif bir ağırlığa dönmek, farklı bir tekrar aralığı veya bir [deload haftası](/guides/deload-week/). Daha fazlası için: [kuvvet platosu nasıl aşılır](/blog/how-to-break-a-strength-plateau/).",
        "body.14.tip": "Setlerini kaydet. Geçen haftaki sayının ne olduğunu bilmiyorsan ona bir tekrar ekleyemezsin.",
        "body.15.h2": "Liftsmith bunu nasıl yapar?",
        "body.16.p":
          "Liftsmith, bloğunun efor hedeflerine ek olarak çift aşamalı ilerlemeyi senin için uygular. Her set, plakalarınla oluşturabileceğin değerlere yuvarlanmış bir sonraki ağırlık ve tekrarlarla önceden doldurulur. Her seti tamamlarsan bir sonraki antrenman bir tekrar ekler; aralığın üst sınırına ulaşırsan ağırlık, oluşturabileceğin bir adım kadar artar. İki veya daha fazla tekrar eksik kalırsan bir adım geri gider. Gerekçeyi sade bir dille görmek için herhangi bir hedefin altındaki “Neden?” düğmesine dokun.",
        "faq.0.q": "Aşamalı aşırı yükleme nedir?",
        "faq.0.a":
          "Kaslarının uyum sağlamaya devam etmesi için zaman içinde onlardan, genellikle tekrar veya ağırlık ekleyerek, kademeli olarak daha fazlasını istemektir.",
        "faq.1.q": "Her hafta ne kadar ağırlık eklemeliyim?",
        "faq.1.a": "Plakalarının izin verdiği en küçük artış kadar ve yalnızca her sette tekrar aralığının üst sınırına ulaştıktan sonra.",
        "faq.2.q": "Ağırlık ekleyemezsem ne yapmalıyım?",
        "faq.2.a":
          "Önce tekrar ekle. Tekrarlar da tıkanırsa uykunu, beslenmeni, dinlenmeni ve haftalık setlerini kontrol et; ardından kısa süreli bir ağırlık düşürme veya deload dene.",
      },
    },
  },
};

export default data;
