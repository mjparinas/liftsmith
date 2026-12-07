import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// Les sept outils du lot 3 en français (vous). Mêmes parties que extra/en.ts.

const rpePage: ToolPageText = {
  title: "Tableau RPE : charge pour chaque nombre de reps et RPE",
  description:
    "Tableau RPE et RIR : entrez votre max à une rep, voyez la charge pour 1 à 12 reps entre RPE 6,5 et 10, ou le pourcentage de votre max pour chaque cas.",
  name: "Tableau RPE",
  intro: "Quelle charge pour une série de 5 à RPE 8 ? Entrez votre max à une rep et lisez-la sur le tableau, ou passez aux pourcentages.",
  sticky: "La charge de chaque série, calculée",
  mid: {
    title: "Oubliez le tableau à la salle",
    body: "{app} règle la charge de chaque série selon votre objectif de reps en réserve et l’ajuste d’après votre dernière série.",
    button: "Planifier ma séance",
  },
  end: {
    title: "Entraînez-vous à l’effort, sans calcul",
    body: "{app} planifie vos séries en reps en réserve, descend la cible au fil du bloc et monte la charge quand vous l’avez méritée.",
  },
  faq: [
    [
      "Que signifie RPE en musculation ?",
      "Échelle de perception de l’effort : la dureté d’une série sur 1 à 10. En musculation, RPE 10 signifie que vous n’auriez pas pu faire une rep de plus, RPE 9 qu’il en restait une, RPE 8 deux, etc.",
    ],
    [
      "Quelle différence entre RPE et RIR ?",
      "Ils mesurent la même chose par des bouts opposés. RIR, ce sont les reps en réserve. RPE vaut 10 moins RIR : RPE 8, c’est 2 RIR. Beaucoup trouvent plus simple de compter les reps restantes.",
    ],
    [
      "À quel RPE s’entraîner ?",
      "La plupart des séries de travail se situent entre RPE 7 et 9 (1 à 3 reps en réserve). Assez dur pour gagner en force et muscle, avec assez de marge pour récupérer avant la séance suivante. Gardez RPE 10 pour des tests ponctuels.",
    ],
    [
      "Pourquoi le tableau ne colle pas à mes vraies séries ?",
      "Le tableau vient de formules de max à une rep qui conviennent à la plupart des pratiquants sur la plupart des mouvements, mais pas à tous. Si vous êtes meilleur en hautes reps que le tableau ne le suppose, fiez-vous à vos séries plutôt qu’au tableau.",
    ],
  ],
  more: {
    heading: "Comment utiliser un tableau RPE",
    paragraphs: [
      "Trouvez la ligne du nombre de reps et la colonne de l’effort visé. La case donne la charge. Une série de 5 à RPE 8 est en réalité un effort à 7 reps (5 faites, 2 en réserve) : la charge que vous pourriez soulever 7 fois à l’échec.",
      "Les chiffres viennent de la même estimation de max qu’avec notre calculateur de max à une rep : moyenne de Brzycki, Epley et d’une équation plus récente dépendant du poids jusqu’à 10 reps à l’échec, puis Mayhew, Wathan et la nouvelle équation au-delà. Les demi-pas (RPE 8,5) signifient « peut-être une rep de plus ».",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "reps en réserve" },
    { href: "/fr/tools/one-rep-max-calculator/", label: "le calculateur de max à une rep" },
    { href: "/blog/should-you-train-to-failure/", label: "faut-il s’entraîner à l’échec ?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Standards de force : où en suis-je ?",
  description:
    "Comparez votre développé couché, squat, soulevé de terre, développé ou rowing à des pratiquants entraînés de votre poids, âge et sexe, à partir d’une série récente.",
  name: "Standards de force",
  intro:
    "Où en suis-je ? Entrez une série récente d’un gros mouvement et voyez votre place face à des pratiquants entraînés comme vous : même poids de corps, ajusté pour l’âge et le sexe.",
  sticky: "Suivez votre score de force",
  mid: {
    title: "Voyez votre classement progresser",
    body: "{app} note chaque mouvement que vous logguez sur les mêmes standards, pour voir les points forts et les retards.",
    button: "Commencer le suivi gratuitement",
  },
  end: {
    title: "Comblez les écarts de force",
    body: "{app} voit quels mouvements traînent et planifie plus de travail pour ces muscles, avec la bonne charge à chaque série.",
  },
  faq: [
    [
      "Quel développé couché pour mon poids ?",
      "Un pratiquant entraîné depuis un an ou deux benche en général un peu plus que son poids de corps à une rep s’il est un homme, et aux deux tiers environ si c’est une femme. Choisissez Développé couché ci-dessus pour vos chiffres.",
    ],
    [
      "Pourquoi le poids de corps compte ?",
      "Plus on est lourd, plus on peut soulever en absolu ; comparer le squat d’un pratiquant à 60 kg à celui d’un à 100 kg n’est pas juste. Les standards s’ajustent à votre poids.",
    ],
    [
      "Pourquoi ajuster âge et sexe ?",
      "La force culmine vers 23–40 ans et diminue lentement ensuite ; les femmes lèvent en moyenne environ trois quarts de l’homme du même poids aux jambes et deux tiers au haut du corps. L’ajustement vous compare à des profils similaires.",
    ],
    [
      "Est-ce un classement de vraies personnes ?",
      "Non. C’est une estimation à partir de standards typiques : un modèle de répartition des pratiquants entraînés, pas une base de lifts réels. Utilisez-le pour repérer avances et retards, pas comme rang exact.",
    ],
  ],
  more: {
    heading: "Comment fonctionnent les standards",
    paragraphs: [
      "Votre série devient un max à une rep estimé, comme dans notre calculateur. On le compare à ce qu’un intermédiaire typique de votre poids soulève sur le même exercice, ajusté pour l’âge (un peu sous 23 ans, environ 1,2 % par an après 40, davantage après 60) et le sexe. Les entraînés se répartissent autour de ce standard : le résultat indique la part de ceux que vous dépassez probablement.",
      "Le tableau montre le max à une rep à chaque palier de cette répartition. Le 50e percentile, c’est l’intermédiaire typique ; le 90e, un pratiquant fort après plusieurs années d’entraînement régulier.",
    ],
  },
  reading: [
    { href: "/fr/tools/one-rep-max-calculator/", label: "le calculateur de max à une rep" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "trouver vos charges de départ" },
    { href: "/blog/strength-training-over-40/", label: "musculation après 40 ans" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Calculateur de masse grasse : méthode au mètre ruban",
  description:
    "Estimez votre pourcentage de masse grasse à partir du tour de taille, du cou, des hanches et de la taille avec la méthode US Navy, en cm ou pouces, avec les catégories habituelles.",
  name: "Calculateur de masse grasse",
  intro: "Votre pourcentage de masse grasse au mètre ruban et à la taille, avec la méthode US Navy : pas de balance, compas ou scan.",
  sticky: "Suivez la masse grasse avec vos lifts",
  mid: {
    title: "Vos mensurations en tendance",
    body: "Logguez taille et cou dans {app} ; un tap enregistre la masse grasse du jour, pour des calories, FFMI et notes coach à jour.",
    button: "Commencer gratuitement",
  },
  end: {
    title: "Perdez du gras, gardez le muscle",
    body: "{app} planifie l’entraînement selon récupération et progression, et le coach signale quand le tour de taille ou la masse grasse part dans le mauvais sens.",
  },
  faq: [
    [
      "Quelle précision pour la méthode au ruban ?",
      "Pour la plupart, elle tombe à 3–4 points de pourcentage d’un scan DEXA. Elle tend à lire un peu haut chez les très musclés, car un cou épais et une taille musclée ressemblent à du gras pour la formule. Mesuré de la même façon à chaque fois, elle suit bien l’évolution.",
    ],
    [
      "Où mesurer ?",
      "Taille au nombril, relâchée, après avoir expiré. Cou juste sous la pomme d’Adam, ruban légèrement incliné vers l’avant. Les femmes mesurent aussi les hanches au point le plus large. Trois mesures, prenez la médiane.",
    ],
    [
      "Quel pourcentage de masse grasse est sain ?",
      "L’American Council on Exercise place la moyenne autour de 18–24 % chez les hommes et 25–31 % chez les femmes, « en forme » à 14–17 % et 21–24 %, les athlètes encore en dessous. Le gras essentiel tourne autour de 2–5 % (hommes) et 10–13 % (femmes).",
    ],
    [
      "À quelle fréquence mesurer ?",
      "Toutes les une à deux semaines, même moment, avant de manger. Les variations au jour le jour sont surtout de l’eau.",
    ],
  ],
  more: {
    heading: "La formule",
    paragraphs: [
      "La méthode publiée par Hodgdon et Beckett pour l’US Navy en 1984. Chez l’homme, masse grasse = 495 ÷ (1,0324 − 0,19077 × log(taille − cou) + 0,15456 × log(taille corporelle)) − 450, en centimètres. Chez la femme : taille + hanches − cou, avec ses constantes. Les pouces sont convertis en cm d’abord.",
    ],
  },
  reading: [
    { href: "/fr/tools/ffmi-calculator/", label: "le calculateur FFMI" },
    { href: "/fr/tools/tdee-calculator/", label: "le calculateur TDEE" },
    { href: "/fr/tools/macro-calculator/", label: "le calculateur de macros" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "Calculateur FFMI : indice de masse maigre",
  description:
    "Calculez votre indice de masse sans grasse à partir du poids, de la taille et de la masse grasse, normalisé à 1,8 m, avec des paliers hommes/femmes et la masse maigre pour le palier suivant.",
  name: "Calculateur FFMI",
  intro:
    "Indice de masse maigre : la masse musculaire pour votre taille, ce que l’IMC ne dit pas, et combien de masse maigre manque pour le palier suivant.",
  sticky: "Suivez la croissance de la masse maigre",
  mid: {
    title: "Votre FFMI, à partir de vos pesées",
    body: "{app} calcule votre FFMI d’après votre dernière pesée et masse grasse, et indique la masse maigre pour le palier suivant.",
    button: "Commencer gratuitement",
  },
  end: {
    title: "Construisez le muscle, gardez-le",
    body: "{app} planifie par blocs, ajoute charge et reps quand vous les méritez, et décharge avant que la fatigue ne vous coûte la progression.",
  },
  faq: [
    [
      "Quel FFMI est bon ?",
      "Hommes : environ 18–20 moyen, 20–22 au-dessus de la moyenne, 22–23 excellent, 23–25 supérieur. Les paliers femmes sont environ 4 points plus bas. Ce sont des repères courants chez les pratiquants.",
    ],
    [
      "Quelle limite FFMI « naturelle » ?",
      "Une étude de 1995 (Kouri et al.) : les pratiquants sans dopage dépassent rarement un FFMI normalisé de 25, contrairement à beaucoup sous stéroïdes. Quelques personnes le dépassent naturellement : guide, pas test.",
    ],
    [
      "Que signifie FFMI normalisé ?",
      "Les grands portent plus de masse maigre pour leur taille ; la valeur normalisée ajoute 6,1 × (1,8 − votre taille en mètres). Cela rend comparables des tailles différentes.",
    ],
    [
      "Pourquoi le FFMI plutôt que l’IMC ?",
      "L’IMC ne distingue pas muscle et gras ; les musclés passent souvent en surpoids. Le FFMI ne compte que la masse maigre.",
    ],
  ],
  more: {
    heading: "Comment c’est calculé",
    paragraphs: [
      "Masse maigre = poids × (1 − masse grasse ÷ 100). FFMI = masse maigre en kg ÷ taille en m au carré ; FFMI normalisé ajoute 6,1 × (1,8 − taille). Livres et pouces sont convertis d’abord. La qualité dépend de votre mesure de masse grasse : mesurez-la de la même façon à chaque fois.",
    ],
  },
  reading: [
    { href: "/fr/tools/body-fat-calculator/", label: "le calculateur de masse grasse" },
    { href: "/fr/tools/macro-calculator/", label: "le calculateur de macros" },
    { href: "/fr/tools/strength-standards/", label: "standards de force" },
  ],
};

const hrPage: ToolPageText = {
  title: "Calculateur de zones cardiaques : vos cinq zones",
  description:
    "Calculez votre fréquence cardiaque maximale selon l’âge et vos cinq zones d’entraînement, en % du max ou de la réserve cardiaque avec votre FC au repos.",
  name: "Calculateur de zones cardiaques",
  intro:
    "Votre FC max et cinq zones d’entraînement, selon l’âge ou votre propre max, avec réserve cardiaque si vous connaissez votre FC au repos.",
  sticky: "La FC à chaque série",
  mid: {
    title: "FC en direct pendant la séance",
    body: "{app} lit une ceinture cardio ou votre montre pendant les séances, affiche la FC à chaque série et peut raccourcir le repos une fois récupéré.",
    button: "Commencer gratuitement",
  },
  end: {
    title: "Reposez-vous le temps qu’il faut, pas plus",
    body: "{app} chronomètre le repos, lit votre récupération via FC et sommeil, et ajuste la séance du jour.",
  },
  faq: [
    [
      "Comment estime-t-on la FC max ?",
      "À partir de l’âge avec Tanaka : 208 − 0,7 × âge, plus précis chez l’adulte que l’ancien 220 − âge. Les formules peuvent errer de 10 bpm ; si un gros effort vous a mené plus haut, utilisez ce chiffre.",
    ],
    [
      "Qu’est-ce que la réserve cardiaque ?",
      "L’écart entre FC au repos et max. Les zones issues de la réserve (Karvonen) suivent votre forme : si la FC au repos baisse, les zones bougent.",
    ],
    [
      "À quoi servent les cinq zones ?",
      "Zone 1 récupération et échauffements, zone 2 cardio facile où vous pourriez parler, zone 3 travail soutenu plus dur, zone 4 intervalles intenses, zone 5 efforts max d’une à deux minutes.",
    ],
    [
      "Comment la FC aide en musculation ?",
      "Entre séries lourdes, revenir vers le haut de la zone 2 est bon signe pour la série suivante. Cela montre aussi l’intensité d’un circuit ou d’un finisher.",
    ],
  ],
  more: {
    heading: "Les zones",
    paragraphs: [
      "Les zones couvrent 50–60, 60–70, 70–80, 80–90 et 90–100 % de la FC max. Avec la réserve, chaque pourcentage porte sur l’écart repos–max, ajouté à la FC au repos.",
    ],
  },
  reading: [
    { href: "/fr/tools/interval-timer/", label: "le chronomètre d’intervalles" },
    { href: "/fr/tools/tdee-calculator/", label: "le calculateur TDEE" },
    { href: "/blog/", label: "le blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Chronomètre d’intervalles : EMOM, Tabata et tours personnalisés",
  description:
    "Chronomètre d’intervalles en ligne gratuit pour EMOM, Tabata et vos propres phases travail/repos, avec compte à rebours, sons avant chaque changement, sans inscription.",
  name: "Chronomètre d’intervalles",
  intro:
    "EMOM, Tabata ou vos tours travail/repos, avec compte à rebours de cinq secondes et son avant chaque changement. Continue même en arrière-plan.",
  sticky: "Le chrono qui se lance tout seul",
  mid: {
    title: "Un timer de repos qui démarre seul",
    body: "Dans {app}, le repos démarre dès que vous logguez une série, décompte sur l’écran verrouillé et la montre, et le chrono d’intervalles est à un tap.",
    button: "Commencer gratuitement",
  },
  end: {
    title: "Finissez fort",
    body: "{app} planifie la musculation et ajoute des finishers cardio quand vous avez le temps, chaque série et tour loggué.",
  },
  faq: [
    [
      "Qu’est-ce qu’un EMOM ?",
      "Every minute on the minute : au début de chaque minute vous faites une série, puis vous reposez sur le temps restant. Plus vite, plus de repos. Dix tours, dix minutes.",
    ],
    [
      "Qu’est-ce qu’un Tabata ?",
      "Huit tours de 20 secondes d’effort intense et 10 de repos, quatre minutes au total. Issu de l’étude Tabata de 1996 sur l’entraînement par intervalles.",
    ],
    [
      "Le chrono continue si je change d’onglet ?",
      "Oui. Il calcule l’instant à partir de l’heure de départ, donc un onglet en arrière-plan ou un écran en veille ne le décale pas. Les sons peuvent attendre votre retour selon le navigateur.",
    ],
    ["Est-ce payant ?", "Non. C’est gratuit, sans compte, et rien de ce que vous saisissez n’est stocké ni envoyé."],
  ],
  reading: [
    { href: "/fr/tools/heart-rate-zone-calculator/", label: "le calculateur de zones cardiaques" },
    { href: "/fr/tools/warm-up-calculator/", label: "le calculateur d’échauffement" },
    { href: "/blog/", label: "le blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Calculateur de max d’entraînement : vagues de quatre semaines",
  description:
    "Calculez votre max d’entraînement et chaque série principale pour des vagues de quatre semaines au squat, bench, terre et développé : séries de 5, de 3, 5-3-1 et semaine légère.",
  name: "Calculateur de max d’entraînement",
  intro:
    "Votre max d’entraînement et chaque série principale pour des vagues de quatre semaines au squat, développé couché, soulevé de terre et développé debout, arrondi aux disques chargeables.",
  sticky: "Des vagues qui avancent toutes seules",
  mid: {
    title: "Tout le programme, géré pour vous",
    body: "Le programme gratuit Vagues de max d’entraînement de {app} calcule ces séries chaque semaine, loggue les reps de la dernière série et monte le max quand vous l’avez mérité.",
    button: "Commencer gratuitement",
  },
  end: {
    title: "Lent, régulier, fort",
    body: "{app} exécute gratuitement des programmes fixes comme celui-ci, avec les disques dessinés à chaque série et un timer de repos qui se lance seul.",
  },
  faq: [
    [
      "Qu’est-ce qu’un max d’entraînement ?",
      "Un chiffre un peu sous votre vrai max à une rep, en général 90 %, dont viennent tous les pourcentages de la semaine. Partir en dessous de votre record laisse de la marge pour progresser des mois.",
    ],
    [
      "Comment se déroulent les quatre semaines ?",
      "Semaine 1 : trois séries de 5 à 65, 75 et 85 % du max d’entraînement. Semaine 2 : séries de 3 à 70, 80 et 90 %. Semaine 3 : 5, 3 et 1 à 75, 85 et 95 %. La dernière série de chaque, autant de reps propres que possible. Semaine 4 : légère, 40–60 %.",
    ],
    [
      "Quand monter le max d’entraînement ?",
      "Après chaque cycle de quatre semaines : environ 2,5 kg (5 lb) au bench et au développé, 5 kg (10 lb) au squat et au terre. Si vous ratez les reps des dernières séries, repassez à 90 % de l’ancien max.",
    ],
    [
      "D’où vient ce schéma ?",
      "Les vagues s’inspirent d’un programme populaire de Jim Wendler ; le nom lui appartient. Ce calculateur et notre programme sont notre propre interprétation.",
    ],
  ],
  reading: [
    { href: "/fr/tools/one-rep-max-calculator/", label: "le calculateur de max à une rep" },
    { href: "/fr/tools/plate-calculator/", label: "le calculateur de disques" },
    { href: "/fr/tools/warm-up-calculator/", label: "le calculateur d’échauffement" },
  ],
};

export const FR_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "Votre max à une rep ({unit})",
      maxAria: "max à une rep",
      show: "Afficher",
      pct: "% du max",
      captionWeight:
        "Charge en {unit}, arrondie au {step} le plus proche pour chaque série (lignes : reps ; colonnes : RPE, avec reps en réserve en dessous).",
      captionPct: "Part de votre max à une rep pour chaque série (lignes : reps ; colonnes : RPE, avec reps en réserve en dessous).",
      reps: "Reps",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "Unités et sexe",
      man: "Homme",
      woman: "Femme",
      lift: "Mouvement",
      lifts: {
        "back-squat": "Squat",
        "bench-press": "Bench",
        deadlift: "Soulevé de terre",
        "overhead-press": "Développé",
        "barbell-row": "Rowing",
      },
      bw: "Poids de corps ({unit})",
      bwAria: "poids de corps",
      age: "Âge",
      ageAria: "âge",
      weight: "Charge soulevée ({unit})",
      weightAria: "charge soulevée",
      reps: "Reps (à l’échec)",
      repsAria: "reps",
      e1rm: "Max à une rep estimé {weight}",
      noE1rm: "–",
      standing: "Plus fort qu’environ {n} % des pratiquants entraînés comme vous",
      enterSet: "Entrez une série pour voir votre place",
      tableCaption: "Max à une rep estimé à chaque percentile, pour votre poids, âge et sexe",
      typical: "50e (intermédiaire typique)",
      nth: "{n}e",
      note: "Estimation à partir de standards typiques, pas un classement de vraies personnes. Compare dans des conditions similaires : même poids, ajusté pour l’âge et le sexe.",
      nextGoal: "+{gap} sur votre estimation atteint le {n}e percentile.",
      topBand: "C’est au-delà du 95e percentile, le haut de ce tableau. Très solide : maintenant, gardez-le.",
      median: "Le pratiquant Liftsmith médian de votre sexe et de votre poids estime {weight} (sur {n} pratiquants).",
      medianBehind: "Il vous manque {gap}.",
      medianPast: "Vous le dépassez de {gap}.",
      medianLevel: "Vous êtes à égalité avec lui.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "Unités",
      cm: "Centimètres",
      inches: "Pouces",
      sex: "Sexe",
      female: "Femme",
      male: "Homme",
      height: "Taille",
      waist: "Tour de taille, au nombril",
      neck: "Cou, sous la pomme d’Adam",
      hips: "Hanches, au point le plus large",
      check: "Vérifiez les mesures",
      women: "femmes",
      men: "hommes",
      range: "{from}–{to} %",
      andUp: "{from} % et plus",
      note: "Catégories de l’American Council on Exercise. La méthode au ruban est en général à 3–4 points d’un DEXA ; elle lit un peu haut chez les très musclés.",
      labels: {
        essential: "Gras essentiel",
        athletic: "Athlétique",
        fit: "En forme",
        average: "Moyen",
        high: "Élevé",
      },
    },
  },
  "ffmi-calculator": {
    page: ffmiPage,
    ui: {
      units: "Unités",
      metric: "Métrique",
      imperial: "Impérial",
      sex: "Sexe",
      female: "Femme",
      male: "Homme",
      weightKg: "Poids (kg)",
      weightLb: "Poids (lb)",
      heightCm: "Taille (cm)",
      heightIn: "Taille (in)",
      fat: "Masse grasse (%)",
      lean: "Masse maigre {lean}.",
      before: "Avant ajustement à la taille : {n}.",
      next: "Environ {lean} de masse maigre en plus pour atteindre {band}.",
      women: "femmes",
      men: "hommes",
      under: "sous {n}",
      range: "{from}–{to}",
      andUp: "{n} et plus",
      labels: {
        below: "Sous la moyenne",
        average: "Moyen",
        above: "Au-dessus de la moyenne",
        excellent: "Excellent",
        superior: "Supérieur",
        rare: "Rare sans dopage",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "Âge",
      max: "Fréquence cardiaque maximale (bpm)",
      estimated: "Estimée selon l’âge : 208 − 0,7 × {age} = {max}.",
      own: "Votre propre chiffre.",
      useEstimate: "Utiliser l’estimation",
      method: "Méthode",
      ofMax: "% du max",
      reserve: "Réserve cardiaque",
      resting: "FC au repos (bpm)",
      zone: "Zone {n} · {name}",
      underZone2: "Entre séries lourdes, enchaînez quand vous êtes redescendu vers {bpm} bpm environ, le haut de la zone 2.",
      zones: [
        ["Récupération", "Échauffements, retour au calme et marche entre les séries."],
        ["Endurance", "Cardio facile où vous pourriez parler, base pour récupérer entre les séries."],
        ["Tempo", "Cardio soutenu qui fait vraiment travailler."],
        ["Seuil", "Intervalles et circuits intenses."],
        ["Maximum", "Efforts max, une à deux minutes au plus."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "Type",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "Personnalisé" },
      every: "Toutes les (secondes)",
      work: "Travail (secondes)",
      rest: "Repos (secondes)",
      rounds: "Tours",
      total: "Total {time}, avec compte à rebours de 5 secondes.",
      phases: { ready: "Préparez-vous", work: "Travail", rest: "Repos", done: "Terminé" },
      waiting: "Prêt quand vous l’êtes",
      roundOf: "Tour {round} sur {of}",
      workRound: "Travail, tour {round} sur {of}",
      start: "Démarrer",
      pause: "Pause",
      resume: "Reprendre",
      reset: "Réinitialiser",
      again: "Recommencer",
      finished: "Tours : {rounds} · Travail : {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "Unités",
      tm: "Max d’entraînement",
      pct90: "90 % du max",
      pct85: "85 % du max",
      hint: "Commencez à 90 %. Si la dernière série de la semaine 3 ne fait pas le single avec des reps en réserve, passez à 85 %.",
      lifts: ["Squat", "Développé couché", "Soulevé de terre", "Développé debout"],
      max: "Max {name} ({unit})",
      tmLine: "Max d’entraînement {weight} {unit}",
      weeks: ["Semaine 1 : séries de 5", "Semaine 2 : séries de 3", "Semaine 3 : 5, 3 et 1", "Semaine 4 : semaine légère"],
      caption: "{name} : quatre semaines de séries principales",
      bump: "Le « + » signifie autant de reps propres que possible. Ajoutez 2,5 kg (5 lb) au max d’entraînement du développé et du bench et 5 kg (10 lb) au squat et au terre après chaque cycle de quatre semaines.",
    },
  },
};
