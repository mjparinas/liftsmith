// Article translations: fr.
import type { LanguageArticles } from "./types";

const data: LanguageArticles = {
  words: {
    tip: "Conseil :",
    updated: "Mis à jour le",
    minutes: "{n} min de lecture",
    free: "Gratuit pour commencer, aucun compte nécessaire.",
    questions: "Questions",
    editorial: "Comment nous écrivons et vérifions nos articles : [normes éditoriales](/editorial-standards/).",
    keepReading: "Continuer la lecture",
    inEnglish: "en anglais",
    tryApp: "Essayer l'application",
    heroAlt: "{title} : la silhouette 3D de Liftsmith à côté du titre",
    figureAlt: "{name} montré par la silhouette 3D de Liftsmith au milieu d'une répétition, muscles principaux mis en évidence : {muscles}",
    figureCaption: "{name}, d'après la démonstration 3D de l'application. Muscles les plus sollicités : {muscles}.",
    homeArticles: "Articles et guides d'entraînement",
    topics: {
      workouts: "Séances",
      programming: "Programmation",
      strength: "Force",
      beginners: "Débutants",
      "home-workouts": "Séances à domicile",
      recovery: "Récupération",
      nutrition: "Nutrition",
      tracking: "Suivi et progrès",
      coaching: "Coaching",
    },
    cta: {
      plan: {
        title: "Obtenez une séance planifiée pour vous aujourd'hui",
        body: "Liftsmith choisit vos exercices, séries, répétitions et charges selon votre matériel et votre récupération, puis les fait progresser à chaque séance.",
        button: "Obtenir la séance du jour",
      },
      time: {
        title: "Choisissez vos minutes, obtenez une séance",
        body: "Réglez Liftsmith sur 20, 30 ou 45 minutes et l'application construit une séance adaptée, échauffement et repos compris.",
        button: "Créer une séance courte",
      },
      home: {
        title: "Un programme conçu pour votre salle à domicile",
        body: "Indiquez à Liftsmith ce que vous possédez, jusqu'aux disques et aux haltères, et chaque séance n'utilise que cela.",
        button: "Planifier mes séances à domicile",
      },
      bodyweight: {
        title: "Des séances complètes sans matériel",
        body: "Choisissez la salle au poids du corps dans Liftsmith et obtenez un programme complet pour chaque muscle, avec des variantes plus difficiles à mesure que vous gagnez en force.",
        button: "Commencer un programme au poids du corps",
      },
      progress: {
        title: "Sachez exactement quoi soulever la prochaine fois",
        body: "Liftsmith ajoute une répétition ou un palier de charge quand vous l'avez mérité, et réduit la difficulté quand vous n'y arrivez pas, pour que chaque séance vous fasse avancer.",
        button: "Commencer à progresser",
      },
    },
    screens: {
      today: {
        alt: "L'écran Aujourd'hui de Liftsmith : la séance prévue aujourd'hui avec chaque exercice, ses séries et la raison de son choix",
        caption:
          "Aujourd'hui dans Liftsmith : la séance est planifiée avant que vous ouvriez l'application, avec une raison à côté de chaque exercice.",
      },
      progress: {
        alt: "L'écran Progrès de Liftsmith : quoi faire ensuite, les maximums estimés en hausse et les séries par muscle de cette semaine",
        caption: "Progrès : d'abord quoi faire ensuite, puis vos maximums estimés et les séries de cette semaine.",
      },
      training: {
        alt: "Les réglages d'entraînement de Liftsmith : objectif, jours par semaine, durée des séances, options des séances adaptatives et supersets",
        caption:
          "Réglages › Entraînement : votre objectif, vos jours, vos minutes et la façon dont les séances adaptatives sont construites.",
      },
      plates: {
        alt: "Le calculateur de disques de Liftsmith : quels disques mettre de chaque côté de la barre pour atteindre une charge cible",
        caption: "Outils › Disques : quoi mettre de chaque côté de la barre, avec les disques de votre salle.",
      },
      gyms: {
        alt: "Les salles et le matériel dans Liftsmith : le matériel, les disques et les barres de chaque salle",
        caption: "Salles et matériel : indiquez à l'application ce que contient votre salle et chaque séance n'utilise que cela.",
      },
      warmup: {
        alt: "Le calculateur d'échauffement de Liftsmith : des séries progressives jusqu'à la première charge de travail",
        caption:
          "Outils › Échauffement : des séries progressives jusqu'à votre première charge de travail, avec des charges que vos disques permettent.",
      },
    },
  },
  articles: {
    "/blog/beginner-gym-workout-plan/": {
      source: "01f332cf",
      text: {
        title: "Vos 8 premières semaines en salle : un programme débutant",
        seoTitle: "Programme de musculation débutant : 3 jours par semaine",
        description:
          "Un programme de musculation gratuit pour débutants : trois séances complètes par semaine pendant 8 semaines, exercices, séries, répétitions et charges.",
        tag: "Débutants",
        "body.0.p":
          "C'est au début que vous progressez le plus vite. Vous n'avez pas besoin d'un programme compliqué. Il vous faut quelques bons exercices, trois jours par semaine et une méthode claire pour augmenter les charges.",
        "body.1.h2": "Le programme",
        "body.2.p": "Entraînez-vous trois jours non consécutifs (lundi, mercredi et vendredi, par exemple). Alternez deux séances :",
        "body.3.p":
          "**Séance A :** [goblet squat](/exercises/goblet-squat/) 3×8 à 12, [développé couché aux haltères](/exercises/db-bench-press/) 3×8 à 12, [rowing un bras à l'haltère](/exercises/db-row/) 3×8 à 12, [gainage](/exercises/plank/) 3×30 s.",
        "body.4.p":
          "**Séance B :** [soulevé de terre roumain](/exercises/db-rdl/) aux haltères 3×8 à 12, [tirage vertical](/exercises/lat-pulldown/) 3×8 à 12, [développé épaules assis aux haltères](/exercises/db-shoulder-press/) 3×8 à 12, [fente arrière](/exercises/reverse-lunge/) 2×10 par jambe.",
        "body.5.p": "Reposez-vous environ 2 minutes entre les séries. Chaque séance dure de 45 à 60 minutes, échauffement compris.",
        "body.7.h2": "Choisir vos charges de départ",
        "body.8.p":
          "Commencez plus léger que vous ne le pensez. Vos deux premières semaines servent à apprendre. Choisissez une charge que vous pourriez soulever environ 12 à 14 fois et faites 10 répétitions. Si c'était facile, augmentez la charge la fois suivante. Personne ne se blesse en commençant trop léger.",
        "body.9.h2": "Augmenter les charges",
        "body.10.p":
          "Utilisez la [double progression](/guides/progressive-overload/) : quand vous faites 12 répétitions sur chaque série, augmentez la charge du plus petit palier possible et revenez à 8. La plupart des débutants augmentent les charges toutes les une à deux semaines sur chaque exercice, pendant des mois.",
        "body.11.h2": "Après 8 semaines",
        "body.12.p":
          "Une fois que les mouvements vous semblent naturels, commencez à passer aux exercices à la barre : le [squat arrière](/exercises/back-squat/), le [développé couché](/exercises/bench-press/) et le [soulevé de terre](/exercises/deadlift/). Ils vous permettent d'augmenter les charges par petits paliers pendant des années.",
        "body.13.tip":
          "Notez tout. Les débutants progressent si vite que deviner les chiffres de la semaine précédente vous amène à soulever trop léger ou trop lourd.",
        "body.14.h2": "Laissez la planification de côté",
        "body.15.p":
          "Indiquez à Liftsmith que vous débutez, quel matériel vous avez et combien de jours vous pouvez vous entraîner : l'application construit chaque séance pour vous. Les charges de départ sont estimées à partir de votre poids corporel et de votre expérience, et restent plutôt légères pour votre première séance. Si cette première séance montre que c'était trop léger, la suivante s'ajuste immédiatement.",
      },
    },
    "/blog/30-minute-strength-workout/": {
      source: "1095801c",
      text: {
        title: "Des séances de 30 minutes qui développent quand même la force",
        seoTitle: "Musculation en 30 minutes : 3 séances rapides en salle",
        description:
          "Trois séances de musculation de 30 minutes à faire dès aujourd'hui : grands exercices, exercices associés, échauffements courts et repos bien géré.",
        tag: "Séances courtes",
        "body.0.p":
          "Trente minutes suffisent pour vraiment progresser si vous les consacrez à l'essentiel. Le secret n'est pas de travailler plus dur. C'est de supprimer ce qui ne compte pas.",
        "body.1.h2": "Cinq règles pour les séances courtes",
        "body.2.ol.0":
          "**Choisissez des exercices polyarticulaires** qui sollicitent plusieurs muscles à la fois : squats, développés, rowings, flexions de hanches.",
        "body.2.ol.1":
          "**Associez des exercices** qui n'entrent pas en concurrence et alternez-les. Consultez [les supersets expliqués](/blog/supersets-explained/).",
        "body.2.ol.2": "**Moins de séries d'échauffement :** augmentez progressivement la charge uniquement pour le premier exercice.",
        "body.2.ol.3": "**Deux à trois séries difficiles** par exercice. Les premières séries vous apportent l'essentiel des bénéfices.",
        "body.2.ol.4":
          "**Entraînez-vous plus souvent :** trois séances de 30 minutes valent mieux qu'une séance de 90 minutes que vous ne trouvez pas le temps de faire.",
        "body.4.h2": "Trois exemples de séances de 30 minutes",
        "body.5.p":
          "**Corps entier A :** [goblet squat](/exercises/goblet-squat/) associé au [rowing un bras à l'haltère](/exercises/db-row/), 3 tours ; puis [développé couché aux haltères](/exercises/db-bench-press/) associé au [soulevé de terre roumain aux haltères](/exercises/db-rdl/), 3 tours.",
        "body.6.p":
          "**Corps entier B (barre) :** [squat arrière](/exercises/back-squat/) 3 séries, puis [développé couché](/exercises/bench-press/) associé au [rowing barre](/exercises/barbell-row/), 3 tours.",
        "body.7.p":
          "**Sans matériel :** [fente statique](/exercises/split-squat/) avec [pompes](/exercises/push-up/), puis [soulevé de terre roumain sur une jambe](/exercises/single-leg-rdl/) avec [rowing à la serviette sur une porte](/exercises/towel-row/), 3 tours chacun, plus un [gainage](/exercises/plank/).",
        "body.8.tip":
          "Préparez votre séance avant d'arriver. Passer d'une machine à l'autre en cherchant quoi faire ensuite, c'est ce qui fait perdre le fil des séances courtes.",
        "body.9.h2": "Laissez l'application s'adapter à votre temps",
        "body.10.p":
          "Réglez la durée de séance dans Liftsmith sur 30 minutes : l'application construit un programme adapté, en comptant les séries d'échauffement, le repos et le temps d'installation. Déplacez le curseur et elle ajoute ou retire des exercices à la fin, sans tout réorganiser. Si vous manquez de temps en cours de séance, Pro peut réduire le reste du programme aux minutes qu'il vous reste.",
      },
    },
    "/blog/home-gym-dumbbell-workout/": {
      source: "33107e46",
      text: {
        title: "Des séances à domicile uniquement aux haltères pour une vraie force",
        seoTitle: "Musculation à domicile aux haltères : programme complet",
        description:
          "Travailler tous les muscles avec des haltères et un banc : les meilleurs exercices, un programme hebdomadaire et comment progresser avec peu de matériel.",
        tag: "Salle à domicile",
        "body.0.p":
          "Une paire d'haltères réglables et un banc peuvent vous aider à développer un corps impressionnant. Vous perdez une partie des charges lourdes que permet une barre, mais vous gagnez en amplitude de mouvement et en équilibre, et vous pouvez travailler un côté à la fois.",
        "body.1.h2": "Les exercices",
        "body.3.h2": "Un programme sur trois jours",
        "body.4.p":
          "**Jour 1 :** développé couché aux haltères, rowing un bras, goblet squat, élévations latérales, curl. **Jour 2 :** squat bulgare, soulevé de terre roumain, développé incliné, oiseau pour les deltoïdes postérieurs. **Jour 3 :** développé assis, rowing avec appui de la poitrine, fentes marchées, extension au-dessus de la tête, curl marteau. Trois ou quatre séries de chaque, 8 à 15 répétitions.",
        "body.6.h2": "Progresser quand vos haltères atteignent leur limite",
        "body.7.p":
          "Travailler lourd les jambes est le plus difficile avec des haltères. Quand les goblet squats deviennent faciles, passez au travail sur une jambe : les [squats bulgares](/exercises/bulgarian-split-squat/) doublent la charge sur chaque jambe. Autres astuces :",
        "body.8.ul.0": "**Ajoutez des répétitions** jusqu'à environ 20, puis rendez l'exercice plus difficile plutôt que plus lourd.",
        "body.8.ul.1": "**Ralentissez la descente** pour qu'elle dure trois ou quatre secondes.",
        "body.8.ul.2": "**Faites une pause** au point le plus difficile, comme en bas d'un squat.",
        "body.8.ul.3":
          "**Travaillez un côté à la fois :** rowings à un bras, soulevés de terre roumains sur une jambe, développés à un bras.",
        "body.9.tip":
          "Achetez en priorité la paire d'haltères dont vous aurez réellement besoin en premier. Pour la plupart des gens, c'est une paire plus lourde pour les jambes et les rowings.",
        "body.10.h2": "Un programme adapté exactement à ce que vous possédez",
        "body.11.p":
          "Choisissez « Salle à domicile » dans Liftsmith, indiquez quels haltères vous possédez, et chaque charge proposée sera une charge que vous pouvez réellement utiliser. L'écran Salles suggère aussi quoi acheter ensuite : les disques ou le matériel qui vous donneraient accès au plus grand nombre de nouveaux exercices ou à des paliers de charge plus petits, sans liens vers des boutiques ni choix sponsorisés.",
      },
    },
    "/blog/no-equipment-strength-workout/": {
      source: "252c97da",
      text: {
        title: "La musculation sans matériel",
        seoTitle: "Musculation sans matériel : exercices et programme hebdo",
        description:
          "Gagner en force chez vous, à l'hôtel ou dans un parc sans matériel : les exercices clés, comment les durcir et un programme hebdomadaire simple.",
        tag: "Poids du corps",
        "body.0.p":
          "Vous pouvez devenir fort avec seulement votre corps et le sol. L'astuce est la même qu'avec des charges : rendre le travail de plus en plus difficile. Sans disques à ajouter, vous y arrivez en changeant d'exercice.",
        "body.1.h2": "Les exercices",
        "body.3.h2": "Augmentez progressivement la difficulté",
        "body.4.p": "Quand vous pouvez faire environ 15 à 20 bonnes répétitions, passez au niveau supérieur :",
        "body.5.ul.0":
          "**Poussée :** [pompes contre le mur](/exercises/wall-push-up/) → [pompes](/exercises/push-up/) → [pompes pieds surélevés](/exercises/decline-push-up/) → [pompes penché en avant](/exercises/pseudo-planche-push-up/).",
        "body.5.ul.1":
          "**Jambes :** [squat au poids du corps](/exercises/bodyweight-squat/) → [fente statique](/exercises/split-squat/) → [squat crevette](/exercises/shrimp-squat/) → [squat sur une jambe](/exercises/pistol-squat/).",
        "body.5.ul.2":
          "**Flexion de hanches :** [pont fessier](/exercises/glute-bridge/) → [soulevé de terre roumain sur une jambe](/exercises/single-leg-rdl/) → [nordic curl](/exercises/nordic-curl/).",
        "body.5.ul.3":
          "**Tirage :** un [rowing à la serviette sur une porte](/exercises/towel-row/), et une barre de traction si vous pouvez en installer une.",
        "body.7.h2": "Un programme simple",
        "body.8.p":
          "Trois jours par semaine, le corps entier : un exercice de poussée, un de tirage, un squat, une flexion de hanches et un exercice de gainage, trois séries de chaque, en vous arrêtant une ou deux répétitions avant l'échec. Descendre lentement (trois secondes) rend les répétitions faciles plus efficaces.",
        "body.9.tip":
          "Le tirage est le point faible de l'entraînement au poids du corps. Si vous le pouvez, procurez-vous une barre de traction ou une paire d'anneaux : ils vous donnent accès aux tractions en pronation et en supination, ainsi qu'aux rowings.",
        "body.10.h2": "Un programme complet au poids du corps",
        "body.11.p":
          "La salle « Poids du corps » de Liftsmith construit des séances complètes pour chaque grand muscle, sans aucun matériel, et le programme Figures au poids du corps fait progresser chaque mouvement vers des étapes plus difficiles à mesure que vous atteignez vos répétitions.",
      },
    },
    "/guides/progressive-overload/": {
      source: "c0ef7aa8",
      text: {
        title: "Surcharge progressive : comment continuer à gagner en force",
        description:
          "La surcharge progressive expliquée : les façons de progresser, la double progression étape par étape, le rythme d'augmentation des charges et les blocages.",
        tag: "Progrès",
        "body.0.p":
          "La surcharge progressive consiste à demander un peu plus à votre corps au fil du temps. Si vous soulevez toujours la même charge pour le même nombre de répétitions, votre corps n'a aucune raison de changer. Ajoutez une répétition ici et quelques kilos là, et il continue de s'adapter. C'est le principe commun à tous les bons programmes.",
        "body.1.h2": "Les façons de progresser",
        "body.2.ul.0":
          "**Plus de charge** pour le même nombre de répétitions : la méthode classique, et le signe le plus clair que vous êtes plus fort.",
        "body.2.ul.1":
          "**Plus de répétitions** avec la même charge : le moyen le plus simple de progresser quand le palier de charge suivant est trop important.",
        "body.2.ul.2":
          "**Plus de séries** pour un muscle sur la semaine : davantage de travail au total, dans la limite de ce dont vous pouvez récupérer.",
        "body.2.ul.3":
          "**De meilleures répétitions :** un squat plus profond, une descente contrôlée, une pause. Plus difficile avec la même charge.",
        "body.2.ul.4": "**Moins de repos** pour le même travail : un levier plus modeste, surtout utile pour la condition physique.",
        "body.3.p": "Pour la plupart des pratiquants, les répétitions et la charge font presque tout le travail.",
        "body.4.h2": "La double progression, étape par étape",
        "body.5.p":
          "La double progression est la façon la plus fiable d'appliquer ce principe d'une semaine à l'autre. Choisissez une fourchette de répétitions, par exemple de 6 à 10 :",
        "body.6.ol.0":
          "Commencez avec une charge que vous pouvez soulever 6 fois sur chaque série, en gardant une ou deux répétitions en réserve.",
        "body.6.ol.1": "À chaque séance, essayez d'ajouter une répétition à vos séries.",
        "body.6.ol.2":
          "Quand vous atteignez 10 répétitions sur chaque série, augmentez la charge du plus petit palier possible et revenez à 6.",
        "body.6.ol.3": "S'il vous manque deux répétitions ou plus, faites un pas en arrière et reconstruisez.",
        "body.7.p": "Vous savez toujours quoi faire ensuite, et la charge n'augmente que lorsque vous l'avez mérité.",
        "body.9.h2": "À quel rythme augmenter la charge ?",
        "body.10.ul.0":
          "**Les débutants** peuvent souvent augmenter la charge à chaque séance pendant les premiers mois, surtout au squat et au soulevé de terre.",
        "body.10.ul.1": "**Les pratiquants intermédiaires** progressent généralement d'une semaine à l'autre ou au cours d'un bloc.",
        "body.10.ul.2":
          "**Les pratiquants avancés** peuvent avoir besoin d'un bloc entier pour ajouter quelques kilos à un grand exercice.",
        "body.11.p":
          "Les petits disques aident beaucoup. Passer de 60 à 62,5 kg représente une hausse de 4 % ; de 60 à 65 kg, c'est 8 %, ce qui est difficile à répéter. Si les paliers de votre salle sont importants, utilisez les répétitions pour combler l'écart. Le [calculateur de disques](/tools/plate-calculator/) montre ce que vous pouvez charger avec vos disques.",
        "body.12.h2": "Quand les progrès s'arrêtent",
        "body.13.p":
          "Tout le monde finit par stagner. Avant de tout changer, vérifiez l'essentiel : dormez-vous bien, mangez-vous assez de protéines, vous reposez-vous assez longtemps entre les séries et faites-vous assez de séries par semaine pour le muscle concerné ? Essayez ensuite un seul changement à la fois, comme un court retour à une charge plus légère, une autre fourchette de répétitions ou une [semaine de décharge](/guides/deload-week/). Pour en savoir plus : [comment sortir d'une stagnation](/blog/how-to-break-a-strength-plateau/).",
        "body.14.tip":
          "Notez vos séries. Vous ne pouvez pas ajouter une répétition au chiffre de la semaine dernière si vous ne savez pas lequel c'était.",
        "body.15.h2": "Comment Liftsmith s'en charge",
        "body.16.p":
          "Liftsmith applique la double progression pour vous, en tenant compte des objectifs d'effort de votre bloc. Chaque série est préremplie avec la charge et les répétitions suivantes, arrondies à ce que vos disques permettent. Réussissez chaque série et la séance suivante ajoute une répétition ; atteignez le haut de la fourchette et la charge augmente d'un palier réalisable. S'il vous manque deux répétitions ou plus, l'application revient en arrière. Touchez « Pourquoi ? » sous n'importe quel objectif pour voir le raisonnement en termes simples.",
        "faq.0.q": "Qu'est-ce que la surcharge progressive ?",
        "faq.0.a":
          "Demander progressivement plus à vos muscles au fil du temps, généralement en ajoutant des répétitions ou de la charge, pour qu'ils continuent de s'adapter.",
        "faq.1.q": "Quelle charge dois-je ajouter chaque semaine ?",
        "faq.1.a":
          "Le plus petit palier que vos disques permettent, et seulement après avoir atteint le haut de votre fourchette de répétitions sur chaque série.",
        "faq.2.q": "Et si je ne peux pas augmenter la charge ?",
        "faq.2.a":
          "Ajoutez d'abord des répétitions. Quand les répétitions stagnent aussi, vérifiez votre sommeil, votre alimentation, votre repos et vos séries hebdomadaires, puis essayez un court retour à une charge plus légère ou une décharge.",
      },
    },
  },
};

export default data;
