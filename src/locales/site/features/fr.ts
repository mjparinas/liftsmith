import type { FeaturesText } from "./types";

// The features page in French (vous). English is src/content/features.ts plus en.ts; keep the same ids and {placeholders}.
// A no-break space goes before ? ! : % and inside « », as French typography asks.

export const fr: FeaturesText = {
  chrome: {
    title: "Fonctionnalités de {name} et compatibilité",
    description:
      "Toutes les fonctionnalités de {name}, celles qui sont gratuites, les plus récentes, et un tableau des montres, applis santé, balances et services compatibles sur Android, iPhone et le Web.",
    crumb: "Fonctionnalités",
    h1: "Toutes les fonctionnalités de {name}",
    intro:
      "Les {count} fonctionnalités, celles qui sont gratuites, ce qui marche avec quoi et les nouveautés. Presque tout est gratuit ; consultez les {pricing} pour voir ce qu’ajoute Pro.",
    pricing: "tarifs",
    onThisPage: "Sur cette page",
    newestNav: "Nouveautés",
    worksWithNav: "Compatibilité",
    newestH: "Les plus récentes",
    newestIntro: "Ajoutées récemment, par catégorie. Chaque changement, correctifs compris, est dans {whatsNew}.",
    whatsNew: "Quoi de neuf",
    midTitle: "Voyez par vous-même",
    midBody: "Gratuit, sans compte. Votre première séance est planifiée en moins d’une minute.",
    midButton: "Commencer gratuitement",
    worksH: "Ce avec quoi {name} fonctionne",
    worksIntro:
      "Applis, montres et appareils, et où chacun fonctionne. « Via Santé » signifie que les données arrivent dans {name} par Health Connect sur Android ou Apple Santé sur iPhone. « Chrome » désigne l’appli Web dans Chrome, qui gère le Web Bluetooth.",
    tableLabel: "Tableau de compatibilité",
    cols: { connection: "Connexion", does: "Ce qu’elle fait", android: "Android", iphone: "iPhone", web: "Web", plan: "Offre" },
    footnote:
      "« Bientôt » signifie que c’est prêt et attend sa fiche sur la boutique. « À l’étude » signifie que nous y travaillons sans pouvoir le promettre, car cela dépend de l’accord de l’autre entreprise. Les services de fitness se connectent via un compte {name} gratuit. Les Labs sont des expériences de Pro à activer dans Réglages › Labs. Les noms de produits sont des marques de leurs propriétaires.",
    endTitle: "Commencez gratuitement, sans compte",
    endBody: "Votre première séance est planifiée en moins d’une minute. Jamais de pub.",
    filterAll: "Toutes",
    searchPlaceholder: "Filtrer les fonctionnalités…",
    searchLabel: "Filtrer les fonctionnalités",
    clearFilter: "Effacer le filtre",
    showingCount: "{shown} sur {total}",
    noMatches: "Aucune fonctionnalité ne correspond à ce filtre.",
    suggestIt: "Proposez-la à la communauté",
    jumpTable: "Compatibilité",
    screenAlt: "Écran {title} dans {name}",
    heroShotAlt: "Écrans de séance, d’aujourd’hui et de récupération musculaire 3D dans {name}",
  },
  tiers: { free: "Gratuit", pro: "Pro", both: "Gratuit + Pro", lab: "Labs (Pro)" },
  where: { all: "Android, iPhone et Web", phones: "Applis Android et iPhone" },
  support: { yes: "Oui", no: "Non", soon: "Bientôt", investigating: "À l’étude", chrome: "Chrome", health: "Via Santé" },
  groups: {
    plan: {
      title: "Un plan qui s’adapte",
      intro:
        "La séance du jour est construite d’après votre salle, votre récupération et votre bloc d’entraînement, et chaque chiffre dit pourquoi.",
    },
    workout: { title: "La séance", intro: "Une touche valide une série comme prévu. Tout le reste attend votre repos." },
    progress: {
      title: "Progrès et coaching",
      intro: "D’abord quoi faire ensuite. Les chiffres apparaissent quand vous pouvez agir dessus.",
    },
    body: {
      title: "Corps et santé",
      intro: "Pesées, masse grasse et données de santé arrivent seules quand c’est possible, et deviennent des conseils.",
    },
    programs: {
      title: "Programmes, routines et exercices",
      intro: "Suivez un programme classique, créez vos routines ou laissez l’appli planifier. Le tout depuis une seule bibliothèque.",
    },
    gyms: { title: "Salles et matériel", intro: "Chaque plan part du matériel que vous avez vraiment." },
    friends: { title: "Amis et partage", intro: "Entraînez-vous avec des gens, pas pour un public. Amis est gratuit." },
    coaches: { title: "Pour les coachs", intro: "Être le client de quelqu’un est gratuit pour tous." },
    fun: { title: "Récompenses", intro: "Un peu de jeu qui ne gêne jamais une série." },
    phone: { title: "Sur votre téléphone et votre poignet", intro: "Liftsmith tire parti de ce que chaque téléphone fait de mieux." },
    data: { title: "Vos données", intro: "Fonctionne hors ligne, sans compte, et vos données restent à vous." },
    access: {
      title: "Apparence, confort et langues",
      intro: "Confortable pour tous, d’une main à la salle ou sur un grand écran à la maison.",
    },
    labs: {
      title: "Labs",
      intro: "Des expériences que les membres Pro activent dans Réglages › Labs. Elles peuvent changer ou disparaître.",
    },
  },
  features: {
    "today-swap-exclude": {
      name: "Remplacements avant la séance et exercices exclus",
      body: "Touchez n’importe quel exercice prévu dans Aujourd’hui avant de commencer pour voir sa démo 3D, le remplacer tout de suite ou exclure un exercice afin que le plan adaptatif et les suggestions ne le proposent plus jamais. Les nouvelles variantes estiment aussi leur charge de départ d’après les mouvements proches que vous avez déjà enregistrés.",
    },
    "gym-widgets": {
      name: "Des widgets pour le site de votre salle",
      body: "Les salles officielles affichent leur horaire des cours, leur équipement ou un badge Retrouvez-nous sur Liftsmith sur leur propre site avec une ligne de code. Ils se mettent à jour tout seuls, dans la langue et l’apparence choisies, et mènent à la page de la salle.",
      note: "Aucun script, cookie ni suivi sur le site de la salle.",
    },
    "gym-insights": {
      name: "Statistiques pour les propriétaires de salle",
      body: "Les propriétaires et le personnel des salles officielles voient combien de sportifs s'y sont entraînés ces quatre dernières semaines, les heures pleines et calmes, le matériel utilisé et les problèmes signalés, avec une prochaine étape.",
      note: "Des totaux et des parts seulement, d'après les sportifs qui comptent leurs visites, et seulement dès que cinq s'y sont entraînés.",
    },
    adaptive: {
      name: "Séances adaptatives quotidiennes",
      body: "Choisit des exercices que votre salle permet et pour lesquels vos muscles sont prêts, puis fixe chaque charge et chaque répétition d’après vos dernières séances.",
      proPart: "Sans Pro, vous avez une séance adaptative par semaine en plus de votre programme gratuit ; Pro planifie chaque jour.",
    },
    "mid-workout-adjust": {
      name: "Des séries qui s’adaptent en plein entraînement",
      body: "Les séries suivantes du même exercice — et le prochain — s’ajustent selon comment va cette séance : un cran plus léger après un gros raté ou un effort dur, une rep ou plus de charge quand il en restait, toujours avec un court pourquoi sous la cible. Pas de tap en plus pendant une série.",
    },
    "auto-supersets": {
      name: "Supersets automatiques",
      body: "Active les supersets et le plan adaptatif associe des exercices qui ne sollicitent pas les mêmes muscles, comme un développé et un rowing, avec un repos plus court après chaque tour, pour en faire plus dans ton temps. Les squats et soulevés de terre lourds restent seuls, et tu peux aussi couper les séries d'échauffement.",
    },
    "pick-weights": {
      name: "Apprend les exercices que vous aimez",
      body: "Les exercices populaires sont choisis le plus souvent. Mettez une étoile à un exercice et il revient bien plus ; remplacez-le et il revient moins, pendant quelques mois.",
    },
    splits: {
      name: "Splits adaptatifs",
      body: "Poussée, tirage, jambes ou haut et bas du corps, toujours ajustés à votre récupération chaque jour.",
    },
    readiness: {
      name: "La décision du jour",
      body: "À fond, comme prévu ou en douceur, selon votre récupération, les répétitions manquées et la difficulté de vos dernières séries. Vous pouvez toujours la changer.",
    },
    "health-readiness": {
      name: "Le sommeil et la VFC orientent la décision",
      body: "Le sommeil, la variabilité de la fréquence cardiaque, le pouls au repos et la fréquence respiratoire de l’appli santé de votre téléphone font monter ou baisser la décision du jour.",
    },
    blocks: {
      name: "Blocs d’entraînement et décharges",
      body: "Des blocs de quatre semaines avec un objectif de répétitions en réserve qui mènent à une semaine plus légère, pour progresser sans vous épuiser.",
    },
    why: {
      name: "Chaque recommandation dit pourquoi",
      body: "Chaque exercice, nombre de séries, objectif de répétitions et charge porte une courte raison, affichée à l’écran, jamais cachée derrière une touche.",
    },
    "short-on-time": {
      name: "Peu de temps",
      body: "Dites à la séance que vous avez moins de temps et elle retire ce qui compte le moins.",
      proPart: "Contourner un banc ou un rack occupé par quelqu’un d’autre est réservé à Pro.",
    },
    injury: {
      name: "Mode blessure",
      body: "Indiquez ce qui fait mal : l’appli écarte ce qui l’aggraverait, vous avertit des mouvements à risque et suit une douleur de 0 à 10 dans le temps.",
    },
    "rehab-done": {
      name: "La rééducation de votre kiné, faite",
      body: "Un programme de votre kiné attend sur Aujourd’hui pour être enregistré d’un geste et note la blessure qu’il concerne. Il suit le nombre de fois par semaine demandé, s’affiche les jours de repos et ne demande la douleur que pour cette blessure.",
      note: "Les rappels de rééducation et la notification de nouveau programme sont sur Android et iPhone.",
    },
    "rehab-self": {
      name: "Une rééducation douce sans kiné",
      body: "Vous avez noté une blessure et vous n’avez pas de kiné ? Blessures et une note du coach proposent une courte routine au poids du corps à faire chez vous. C’est un point de départ, pas un traitement.",
    },
    "rehab-end": {
      name: "Quand votre kiné reprend un programme",
      body: "Si votre kiné reprend un programme, Aujourd’hui vous demande de l’arrêter ou de le continuer de votre côté. L’arrêter retire la routine et ses rappels.",
    },
    cycle: { name: "Forme selon le cycle", body: "Si vous le souhaitez, notez votre cycle et la décision du jour en tient compte." },
    pregnancy: {
      name: "Mode grossesse et post-partum",
      body: "Indiquez que vous êtes enceinte ou que vous avez eu votre bébé et chaque séance s’adapte à la semaine : charges plus légères, aucune série à fond, rien sur le dos en fin de grossesse et une reprise progressive d’environ 16 semaines après l’accouchement.",
    },
    "goal-planner": {
      name: "Planificateur d’objectifs",
      body: "Choisissez un mouvement et une cible : l’appli calcule une date réaliste et le chemin pour y arriver.",
    },
    logger: {
      name: "Valider une série d’une touche",
      body: "La série suivante est toujours préremplie. Des boutons qui se répètent quand on les maintient changent la charge et les répétitions ; la saisie n’est qu’un recours.",
    },
    "rest-timer": {
      name: "Minuteur de repos sur l’écran verrouillé",
      body: "Il démarre seul après chaque série et décompte sur l’écran verrouillé avec la série suivante, les disques, le pouls et des boutons Valider la série et +30 s qui marchent appli fermée. Terminer laisse une courte carte Séance terminée avec votre temps, vos séries et le volume. Une vibration douce 10 secondes avant la fin vous laisse le temps de vous mettre en place, sur le téléphone et la montre.",
      note: "Android : une notification permanente, une Live Update sur Android 16 (barre découpée en un segment par exercice) et la Now Bar de Samsung. iPhone : une Live Activity sur l’écran verrouillé et dans la Dynamic Island, avec Valider la série sur place sous iOS 17+. Web : une notification pendant que la page est ouverte.",
    },
    plates: {
      name: "Calcul des disques",
      body: "Montre quels disques mettre de chaque côté, calculé avec les disques de votre salle, chaque taille dans sa couleur.",
    },
    bumperPlates: {
      name: "Disques bumper",
      body: "Indiquez que votre salle a des disques bumper : sur la barre, dans le schéma des disques et sur la figure 3D, ils ont tous la même taille aux couleurs olympiques, plus épais quand ils sont plus lourds.",
    },
    warmups: {
      name: "Séries d’échauffement",
      body: "Des séries de montée calculées pour chaque mouvement lourd, pour arriver prêt à votre charge de travail.",
    },
    demos: {
      name: "Démonstrations d’exercices en 3D",
      body: "Chaque exercice a une silhouette 3D qui montre le mouvement avec son matériel, avec les étapes de mise en place et des consignes.",
    },
    "form-mistakes": {
      name: "Erreurs fréquentes et leurs corrections",
      body: "Chaque exercice et chaque étirement liste ses deux ou trois erreurs techniques les plus fréquentes à côté de la silhouette 3D, chacune avec sa correction et pourquoi elle compte, et le minuteur de repos vous en montre une pour la prochaine série. Fonctionne hors ligne.",
    },
    "set-types": {
      name: "Séries dégressives et rest-pause",
      body: "Ajoutez une série dégressive ou une série rest-pause entre les séries.",
    },
    "timed-sets": {
      name: "Minuteur pour gainages, portés et cardio",
      body: "Les exercices chronométrés comme la planche, les portés, les suspensions et le cardio ont un minuteur de série, aussi sur l’écran verrouillé et les montres.",
    },
    "each-side": {
      name: "Par côté et par main",
      body: "Les exercices faits un côté à la fois l’indiquent, et la charge des haltères est affichée par main.",
    },
    swaps: {
      name: "Remplacer un exercice",
      body: "Remplacez n’importe quel exercice par un autre qui travaille les mêmes muscles avec le matériel de votre salle.",
    },
    "heart-rate": {
      name: "Fréquence cardiaque en direct",
      body: "Connectez une ceinture cardio Bluetooth ou votre montre et voyez votre pouls à chaque série et chaque repos.",
      note: "Web : Chrome uniquement.",
    },
    breathing: {
      name: "Respiration carrée",
      body: "Un guide de respiration dans Outils, avec respiration carrée, préréglages ou votre propre rythme.",
    },

    "voice-coach": {
      name: "Coach vocal",
      body: "Il parle pendant la séance, par exemple à la fin du repos, pour que vous n’ayez pas à regarder le téléphone.",
      note: "Android annonce la fin du repos écran verrouillé ; l’iPhone et le Web tant que l’appli est ouverte.",
    },
    "voice-amy": {
      name: "Voix Amy",
      body: "Une voix anglaise claire intégrée à l’app pour le coach vocal. Choisissez Amy ou la synthèse du téléphone dans Réglages › Entraînement ; Amy revient à la voix du téléphone si elle ne charge pas.",
    },
    stretching: {
      name: "Étirements",
      body: "61 étirements avec démonstrations en 3D : un échauffement facultatif avant, un retour au calme après, ou une routine d’étirements n’importe quel jour. Quelques secondes pour te mettre en position avant chaque étirement et chaque côté, et l’écran reste allumé.",
    },
    "workout-parts": {
      name: "Séances en plusieurs parties",
      body: "Une séance peut enchaîner un échauffement, la musculation et un retour au calme, avec Passer entre chaque partie. L’écran verrouillé et votre montre indiquent la partie en cours, l’historique montre chaque partie, et les jours d’étirements de 10 minutes ou plus gardent votre série. Les routines peuvent inclure leur propre échauffement et retour au calme, y compris dans les liens partagés et celles de votre coach. Les notes du coach lisent chaque partie : la douleur après la rééducation qui baisse ou monte, et une fréquence cardiaque qui reste haute pendant le retour au calme. La rééducation de votre kiné peut se faire à côté de la musculation dans la même séance les jours prévus, et le cardio peut suivre la musculation, avec la machine et les minutes choisies d’un toucher.",
    },
    "workout-length": {
      name: "La durée couvre toutes les parties",
      body: "Le curseur de durée sur Aujourd’hui fixe toute la séance. Un échauffement, du cardio, de la rééducation ou un retour au calme prend ses minutes sur la musculation, et une fine barre sous le curseur montre où va le temps. La musculation garde au moins 15 minutes : le cardio raccourcit d’abord, avec une ligne qui dit pourquoi. Un jour de cardio et d’étirements, désactive la musculation et le cardio prend son temps.",
    },
    notes: {
      name: "Notes du coach",
      body: "Signale une fatigue qui s’accumule, un mouvement qui stagne, un muscle qui manque de séries, un objectif de la semaine menacé ou une masse grasse qui grimpe, chaque fois avec une chose à faire, souvent en une touche.",
    },
    plateau: {
      name: "Détective des plateaux",
      body: "Quand un mouvement stagne, il donne la cause probable et un correctif de trois semaines en une touche, puis vous dit s’il a marché.",
    },
    "recovery-map": {
      name: "Carte de récupération",
      body: "Vos muscles s’illuminent sur une silhouette 3D selon leur récupération. Touchez-en un pour voir ce que cela veut dire pour aujourd’hui.",
    },
    "advanced-stats": {
      name: "Statistiques avancées",
      body: "Séries par muscle et par semaine face à l’objectif, courbes du maximum sur une répétition et la direction de chaque mouvement.",
    },
    bests: {
      name: "Records personnels et historique",
      body: "Chaque record, répétition max estimée, Forge Score et séance passée, sans limite d’historique.",
    },
    "forge-score": {
      name: "Forge Score",
      body: "Un chiffre de force relative à partir de vos max estimés (50 est typique pour votre taille). Squat, développé couché, soulevé de terre et développé militaire utilisent le sportif Liftsmith du milieu dans votre sexe et votre groupe de poids quand assez de personnes y sont. Une ligne Faites monter nomme le mouvement en retard, et vous pouvez partager le chiffre.",
    },

    "calendar-history": {
      name: "Calendrier des séances",
      body: "Un calendrier mensuel des séances passées dans Progrès, avec le nom de chaque jour.",
    },
    "edit-history": {
      name: "Modifier les séances passées et les refaire",
      body: "Corrigez une série, ajoutez une note, nommez une séance ou refaites-la, et chaque mouvement a sa page avec son historique. Supprimez-en une avec Annuler, et toutes les stats sont recalculées.",
    },
    "exercise-stats": {
      name: "Statistiques de chaque exercice",
      body: "Touchez n’importe quel exercice de la bibliothèque pour voir vos séries, le poids total soulevé, votre max estimé et votre position face aux personnes entraînées de votre poids, âge et sexe, d’après des normes de force publiées.",
      proPart:
        "Les statistiques avancées de Pro ajoutent les graphiques, d'une semaine à tout l'historique : touchez une séance pour voir son chiffre, records marqués.",
    },
    "log-past": {
      name: "Saisir une séance passée",
      body: "Téléphone oublié ? Saisissez la séance après coup : elle compte comme les autres.",
    },
    recap: { name: "Bilan du mois", body: "Un court retour sur votre mois, prêt à partager." },
    forged: {
      name: "Forged year story",
      body: "From 26 December through mid-January, your year in lifting unfolds page by page: workouts, volume, personal bests and how you trained. Share story cards or a link. Pick a New Year challenge (4, 8 or 12 workouts by 31 January) and earn the badge when you finish.",
    },
    anniversary: {
      name: "Votre anniversaire d’entraînement",
      body: "Chaque année, le jour de votre première séance, Aujourd’hui met le jour un à côté d’aujourd’hui : séances, séries, total soulevé et l’exercice qui a le plus progressé, avec une carte à partager. Elle reste une semaine.",
    },
    milestones: {
      name: "Les grandes étapes ont leur moment",
      body: "Votre première séance, la 10e, la 25e, la 50e et au-delà, un disque de plus par côté, une barre à votre poids de corps, et une décharge, un bloc ou un programme terminés : chacun est nommé sur le moment et à la fin de la séance, avec la suite. Le mode épuré garde les cartes et ne coupe que le mouvement.",
    },
    body: {
      name: "Pesées, masse grasse et photos",
      body: "Notez votre poids et votre masse grasse, ou laissez-les venir de votre balance via l’appli santé du téléphone, et gardez vos photos de progrès sur votre téléphone.",
    },
    "photo-compare": {
      name: "Des photos de progrès bien alignées",
      body: "L’appareil photo affiche votre dernière photo en contour pâle pour vous aligner, avec un retardateur pour reculer. Comparez deux dates au choix au curseur ou côte à côte, chacune avec votre poids ce jour-là. Les photos restent sur votre téléphone ; un fichier de sauvegarde peut les emporter sur un nouveau.",
    },
    measurements: {
      name: "Mensurations",
      body: "Neuf zones en centimètres ou en pouces. Un tour de taille qui augmente ou diminue devient une note du coach quand il n’y a pas de mesure de masse grasse.",
    },
    "body-figure": {
      name: "Une silhouette 3D à votre forme",
      body: "Activez-la et les silhouettes de Santé, de la carte de récupération et des démonstrations prennent votre gabarit d'après votre taille, poids, masse grasse et mensurations.",
    },
    "health-twin": {
      name: "Jumeau santé et âge physique",
      body: "Sommeil, VFC, pouls au repos, pas, fréquence respiratoire et VO₂ max au même endroit, avec votre tendance et un âge physique tiré de votre VO₂ max.",
      note: "Les données de santé viennent de Health Connect sur Android et d’Apple Santé sur iPhone. L’appli Web affiche les pesées, la masse grasse, l’IMC et les calories.",
    },
    "fitness-tests": {
      name: "Tests de forme",
      body: "Suspension à la barre, équilibre sur une jambe et lever de chaise en 30 secondes, chacun avec un minuteur, une plage habituelle et ce qui aide.",
    },
    food: {
      name: "Notes du coach d’après votre appli de nutrition",
      body: "Les calories, protéines, glucides et lipides notés dans une appli de nutrition arrivent dans Liftsmith via l’appli santé du téléphone et deviennent des notes comme « protéines insuffisantes trois jours de suite », jugées selon un seul ensemble d’objectifs pour votre but. Noter seulement ses protéines compte aussi. L’appli ne fait pas de suivi alimentaire.",
    },
    "measured-maintenance": {
      name: "Un maintien mesuré sur ce que vous mangez",
      body: "Deux semaines de repas et de pesées mesurent vos vraies calories quotidiennes, qui servent ensuite à Macros, à la DEJ et à vos notes sur l’alimentation. Une carte Alimentation dans Corps montre votre semaine face à vos objectifs.",
      note: "Les moins de 18 ans ne reçoivent que des conseils sur les protéines : pas d’objectif de perte de gras ni de notes sur les calories.",
    },
    "your-stats": {
      name: "Vos données",
      body: "Un seul endroit pour le sexe, l’âge et la taille, lu par tous les outils, rempli depuis Apple Santé sur iPhone.",
    },
    "fixed-programs": {
      name: "Programmes classiques",
      body: "5×5 classique, 3×5 débutant, 5×5 avec bras, 5×5 progressif, progression par paliers, vagues de maximum d’entraînement, figures au poids du corps et corps entier aux haltères. Le programme gratuit s’adapte à votre salle.",
    },
    routines: {
      name: "Vos propres routines",
      body: "Créez des routines depuis le catalogue d’exercices, sans limite de nombre, et partagez-les par lien.",
    },
    "workout-generator": {
      name: "Générateur d’entraînement gratuit sur le site",
      body: "Choisissez votre matériel, vos minutes et ce que vous voulez travailler, et le même moteur écrit une séance avec séries, répétitions, repos et la raison de chaque exercice. Chaque séance a son propre lien à partager, et Commencer dans l’application l’ouvre comme routine.",
      note: "Commencer dans l’application ouvre l’application Android ; sur iPhone et ordinateur, elle ouvre l’application web.",
    },
    "earn-week-back": {
      name: "Rattrapez la semaine",
      body: "Objectif hebdomadaire manqué ? Votre série ne repart pas forcément à zéro : une séance de plus que votre objectif la semaine suivante rattrape la semaine manquée. La semaine rattrapée garde la série sans jamais l’allonger, cela fonctionne une fois toutes les quatre semaines, et Aujourd’hui indique combien de séances il faut tant qu’il reste du temps.",
    },
    "fresh-start": {
      name: "Nouveaux départs après une pause",
      body: "De retour après 10 jours ou plus ? Les notes du coach te disent qu'on repart de zéro, et ta première semaine est plus douce d'elle-même : une série de moins par exercice, chaque série à 2 répétitions ou plus de l'échec, et des charges qui remontent en trois séances. Après un mois sous ton objectif hebdomadaire, le 1er propose la même semaine douce en un geste.",
    },
    "usual-time": {
      name: "Des rappels à votre heure habituelle",
      body: "Les rappels arrivent 30 minutes avant votre heure de début habituelle, apprise de vos vraies séances des huit dernières semaines, jour par jour. Une heure que vous planifiez ou bloquez passe avant, et un interrupteur dans Réglages › Rappels revient à l'heure choisie.",
    },
    "just-one-lift": {
      name: "Juste 1 exercice et coups de pouce d'habitude",
      body: "Les jours de fatigue, démarre par 1 exercice principal (~10 min) pour garder le rythme et déroule la suite en un geste une fois échauffé. Bloque ta prochaine séance sur le résumé et reçois des rappels pour tes étoiles de maîtrise proches et tes pics de fraîcheur. Quand ta semaine ou ta série est en jeu, le rappel lui-même a un bouton Juste 1 exercice.",
    },
    "plan-my-week": {
      name: "Planifie ta semaine",
      body: "Choisis les jours où tu t'entraîneras cette semaine, une heure pour chacun et la salle, en quelques touches. Ces jours-là, ton rappel arrive à l'heure choisie et te répète ton propre plan, et Aujourd'hui montre la semaine avec ce qui est fait.",
      note: "Rappels push sur Android et iPhone ; sur le web, l'e-mail du lundi reprend le plan.",
    },
    "routine-library": {
      name: "Bibliothèque de routines",
      body: "Cherchez les routines publiées par d'autres selon l'objectif, des mots et ce que votre salle propose, enregistrez-en une d'un geste et notez-la avec des étoiles. Les modèles officiels d'un jour apparaissent sous Par Liftsmith. Publiez la vôtre depuis son éditeur, avec ou sans votre nom, et elle a sa propre page sur le site. Seuls les exercices et les séries sont partagés, jamais vos charges ni vos notes.",
      note: "Publier demande un compte et 18 ans. Tout le monde peut parcourir.",
    },
    "official-plans": {
      name: "Bibliothèque de programmes officiels",
      body: "Environ deux cents séances et programmes de plusieurs semaines Liftsmith, chacun avec une courte description et des tags — y compris des jours selon l’équipement (trap bar, appartement discret, sessions courtes). Filtrez par fessiers, pectoraux, bras et plus, aimez vos favoris (ils restent en haut) et enregistrez une journée. Classés selon votre expérience, objectif et préférences — les enregistrements aident Populaires et Pour vous. Environ trente starters gratuits ; le reste est Pro. Dès qu'un plan a quelques enregistrements, le compte peut s'afficher sur la carte et la page publique.",
      proPart: "Pro débloque tout le catalogue au-delà des programmes gratuits.",
      note: "Les programmes fixes classiques avec leur propre progression restent gratuits sous Programmes classiques.",
    },
    "thirty-day": {
      name: "Défis de 30 jours",
      body: "Douze défis de 30 jours, des squats, pompes et gainage aux tractions et burpees, chacun sur trois niveaux : un mouvement par jour, un peu plus chaque jour, avec un jour de repos tous les quatre jours. Aujourd’hui affiche le chiffre du jour avec un bouton Fait, et un jour manqué vous attend. Chaque défi a sa page sur le site avec un calendrier à imprimer.",
    },
    "printable-plans": {
      name: "Programmes d'entraînement à imprimer",
      body: "Imprimez n'importe quel programme ou routine sur une page : chaque séance avec ses séries, répétitions et repos, des cases pour noter quatre séances à la main et un code QR qui l'ouvre dans l'app. Chaque page de programme du site a un PDF gratuit en dix langues, et Imprimer la routine dans l'app ajoute les charges prévues pour la prochaine fois.",
      note: "Sur le téléphone, la fenêtre d'impression peut aussi l'enregistrer en PDF.",
    },
    library: {
      name: "1 000 exercices",
      body: "Force, poids du corps, machines, élastiques, kettlebells et cardio, avec recherche, filtres par muscle et un filtre pour cette salle. Le cardio enregistre la durée et la distance.",
    },
    remix: { name: "Liens de séance", body: "Envoyez une séance à un ami sous forme de lien qu’il peut faire lui-même." },
    gyms: {
      name: "Vos salles et leur matériel",
      body: "Configurez chaque salle une fois : barres, disques, haltères et kettlebells tels qu’ils sont, machines et leurs réglages.",
    },
    "gym-location": { name: "Salle selon le lieu", body: "Choisit la bonne salle quand vous arrivez." },
    "gym-share": {
      name: "Partager le matériel d’une salle",
      body: "Envoyez le matériel de votre salle par lien, pour qu’un partenaire d’entraînement démarre avec le même équipement.",
    },
    "gym-finder": {
      name: "Recherche de salles et pages de salle",
      body: "Trouvez des salles près de chez vous sur une grande carte, chaque salle sur une fiche translucide par-dessus, les officielles d’abord, chacune avec sa page : matériel, horaires, carte et membres. Les gérants peuvent revendiquer leur salle et ajouter un logo et des photos. Une salle manque ? Ajoutez-la. Les gérants voient combien de sportifs l’ont ajoutée ou ont scanné l’affiche, et quoi faire ensuite. Les salles officielles peuvent animer un club avec un classement hebdomadaire. Une erreur sur une page ? Signalez-la et notre équipe la corrige.",
    },
    "gym-amenities": {
      name: "Services et tarifs sur les pages des salles",
      body: "Les propriétaires indiquent ce qu’il y a en plus de l’équipement (douches, stationnement, accès 24 h/24, espace femmes et plus) et le prix d’un accès à la journée, à la semaine ou de l’abonnement.",
    },
    "gym-news": {
      name: "Annonces de votre salle",
      body: "Les salles officielles publient horaires des fêtes, nouvel équipement ou changements de cours sur leur page, et les membres de leur club reçoivent une notification.",
    },
    "gym-problems": {
      name: "Signalez un équipement en panne",
      body: "Dites à votre salle qu’une machine est en panne ou manque. Tous ceux qui s’y entraînent ont un plan qui s’en passe, et le propriétaire le voit avec un bouton Réparé.",
    },
    "gym-trainers": {
      name: "Coachs sur les pages des salles",
      body: "Les coachs s’affichent dans les salles où ils entraînent leurs clients, avec une ligne sur eux et un bouton pour s’entraîner avec eux. Dans une salle officielle, le propriétaire les approuve d’abord.",
    },
    "gym-staff": {
      name: "Comptes d’équipe pour les salles",
      body: "Le propriétaire d’une salle officielle invite gérants et personnel d’accueil avec un lien à usage unique. Chacun utilise son propre compte pour tenir à jour la page, les annonces et les problèmes signalés.",
    },
    "gym-classes": {
      name: "Horaires des cours sur les pages des salles",
      body: "Les salles officielles publient les cours qu'elles donnent chaque semaine, avec l'instructeur et la salle, et indiquent les jours sans cours. Les membres voient la semaine sur la page de la salle dans l'appli et sur le web, et ajoutent le prochain cours à leur agenda d'un toucher.",
    },
    "gym-chains": {
      name: "Toutes les adresses d'une chaîne",
      body: "Les salles d'une chaîne affichent son logo et mènent à une page avec toutes ses adresses, dans l'app les plus proches d'abord. Sur le web, chaque chaîne a sa propre page.",
      note: "Nous reconnaissons une chaîne à la marque indiquée sur la carte ou à un nom partagé par des salles de plusieurs villes. Les salles revendiquées gardent leur propre logo.",
    },
    "gym-open-now": {
      name: "Ouvert maintenant dans la recherche de salles",
      body: "Les salles proches indiquent si elles sont ouvertes et quand elles ferment ou rouvrent, et un toucher sur Ouvert maintenant ne montre que celles où vous pouvez entrer tout de suite.",
      note: "Calculé à partir des horaires de chaque salle et de votre propre heure, pour les salles près de vous.",
    },
    "gym-starter": {
      name: "Programmes de départ des salles",
      body: "Les salles officielles proposent un programme aux nouveaux membres sur leur page dans l’app et sur le web, enregistré d’un toucher. Liftsmith fixe les charges de chacun.",
    },
    "buy-next": {
      name: "Quoi acheter ensuite",
      body: "Pour les salles à la maison : l’équipement qui ouvrirait le plus d’exercices.",
    },
    feed: {
      name: "Fil des amis",
      body: "Suivez des gens et voyez leurs séances, avec j’aime, commentaires, réponses et @mentions, et choisissez qui voit chacune des vôtres.",
    },
    cheers: {
      name: "En séance maintenant et encouragements",
      body: "Voyez qui s’entraîne en ce moment et envoyez un encouragement qui flotte sur son écran de séance.",
    },
    "invite-friends": {
      name: "Invite tes amis, gagne Pro",
      body: "Partage ton lien d’invitation depuis Amis, à la fin d’une séance ou sur n’importe quelle carte. Un ami qui s’inscrit avec te suit en retour, et dès qu’il a terminé trois séances, vous recevez tous les deux un mois de Pro. Tes invitations montre où en est chaque ami.",
      note: "Jusqu’à 12 mois par an. Les moins de 18 ans peuvent inviter des amis, mais la récompense ne leur est pas proposée.",
    },
    "check-in": {
      name: "Check-in à la salle",
      body: "Un geste sur Aujourd'hui prévient les amis que vous choisissez que vous êtes à la salle. Ils reçoivent une notification, et un message dans l'app jusqu'à ce qu'ils le ferment. Ils peuvent répondre d’un geste (J’arrive, Fonce !, La prochaine fois), et vous le recevez.",
      note: "Pour les 18 ans et plus. Les notifications sont sur Android et iPhone ; l'app web affiche le message quand elle est ouverte.",
    },
    challenges: {
      name: "Défis, clubs et classements",
      body: "Défiez un ami, rejoignez un club ou l’équipe de votre salle avec un classement hebdomadaire, et relevez le défi du mois avec tout le monde.",
    },
    "club-chat": {
      name: "Discussion du club et séances en groupe",
      body: "Discute avec ton club entre les séances, propose une heure et un lieu pour vous entraîner ensemble et vois qui vient. Chaque participant reçoit un rappel une heure avant, et publier ta séance après coup t’indique comme entraîné, avec les amis qui étaient là identifiés.",
      note: "Pour les 18 ans et plus. Les notifications sont sur Android et iPhone ; l’app web affiche les nouveaux messages tant que la discussion est ouverte.",
    },
    "chat-gifs": {
      name: "GIF dans le chat",
      body: "Cherchez sur Giphy et envoyez un GIF dans le chat coach ou le chat du club. Toute personne du fil peut en envoyer un ; seuls les GIF classés G ou PG apparaissent.",
      note: "Le chat du club est réservé aux 18 ans et plus. Le chat coach fonctionne pour les coachs et clients liés, y compris les équipes scolaires.",
    },
    "coach-voice-messages": {
      name: "Messages vocaux dans le chat coach",
      body: "Maintenez le micro à côté d'Envoyer pour enregistrer un court message vocal pour votre coach ou client, jusqu'à une minute. Relâchez pour envoyer ; touchez lecture dans le fil pour écouter. Le chat du club et d'équipe restent du texte pour l'instant.",
      proPart: "Être client est gratuit ; coacher des clients est Pro.",
      note: "Il faut le micro. Les clips vocaux restent entre vous et ce coach ou client lié.",
    },

    "campus-clubs": {
      name: "Pro pour qui anime un club actif",
      body: "Animez un club où 5 membres ou plus, vous compris, terminent chacun une séance dans les 14 derniers jours, et Pro est gratuit pour vous tant que c’est le cas.",
      note: "Rejoindre le club de quelqu’un d’autre ne compte pas, et deux clubs ne s’additionnent pas.",
    },
    profiles: { name: "Profils publics", body: "Une page publique facultative avec vos meilleures charges et vos séances." },
    "tagline-gym": {
      name: "Devise et salle habituelle",
      body: "Ajoutez une courte phrase sous votre nom et choisissez votre salle habituelle dans la recherche de salles, pour que vos amis sachent où vous vous entraînez. Elle s’affiche pour ceux qui voient vos entraînements, et sur votre page publique.",
      note: "La salle habituelle est réservée aux 18 ans et plus.",
    },
    safety: {
      name: "Bloquer, masquer et signaler",
      body: "Bloquez ou masquez qui vous voulez, et signalez une publication, un commentaire ou un profil en touchant un motif. Notre équipe vérifie chaque signalement et peut avertir, suspendre ou bannir.",
    },
    share: {
      name: "Cartes et liens de partage",
      body: "Partagez une séance, un nouveau record ou une étape en image, ou en lien public avec aperçu. Un nouveau record s’illumine en doré et se partage dès l’écran de repos.",
    },
    "screenshot-share": {
      name: "Des cartes quand vous faites une capture d’écran",
      body: "Faites une capture d’écran et une feuille de cartes d’entraînement s’ouvre : votre dernier mois, trois mois, six mois, l’année ou depuis le début, en totaux, en répartition de vos séries ou en meilleures charges. Faites-les défiler, masquez les poids avec l’œil et partagez avec votre lien d’invitation imprimé sur la carte. Les mêmes cartes sont dans Partager mon entraînement, sur Progrès. Chaque lien que vous partagez porte désormais votre invitation, dans un lien qui le dit.",
      note: "Les captures l’ouvrent sur Android 14 et plus et sur iPhone, et on peut la désactiver. Ailleurs, ouvrez-la depuis Progrès. Les moins de 18 ans partagent sans lien d’invitation.",
    },
    "share-stats": {
      name: "Partagez un record ou un max",
      body: "Un petit bouton de partage se trouve à côté de vos max estimés, de votre série la plus lourde, de chaque record par nombre de répétitions et de vos records récents. Un toucher crée une carte avec ce chiffre, le logo Liftsmith et le site, au style de l’app, prête à publier ou à enregistrer.",
    },
    coaching: {
      name: "Coacher des clients",
      body: "Associez des clients, voyez leurs résultats et attribuez-leur des routines, sur le téléphone ou sur grand écran.",
    },
    "coach-chat": {
      name: "Messages, alertes et données corporelles",
      body: "Écrivez à chaque client, recevez une notification quand il s'entraîne ou n'a pas fait de séance depuis une semaine, et voyez ses pesées, mensurations et une silhouette 3D à sa forme s'il choisit de les partager.",
      note: "Les notifications sont sur Android et iPhone. L'app web affiche les nouveaux messages quand elle est ouverte.",
    },
    physio: {
      name: "Pour les kinés et la rééducation",
      body: "Assignez des programmes de rééducation doux avec un nombre de fois par semaine, voyez à quelle fréquence vos clients les suivent, et voyez la douleur et les blessures qu'ils choisissent de partager, exercice par exercice, avec une notification quand la douleur est forte.",
      note: "Liftsmith montre ce que vos clients notent. Il ne pose aucun diagnostic et ne traite rien.",
    },
    "rehab-phases": {
      name: "Protocoles de rééducation par phases, guidés par la douleur",
      body: "Chaque programme de rééducation a trois phases, de calmer la zone à la pleine utilisation. Une règle de douleur simple lit les notes après chaque exercice et le lendemain, dit quand un client est prêt pour la phase suivante ou doit revenir d’une phase, et le kinésithérapeute l’envoie d’un geste.",
      note: "Les clients le suivent gratuitement. Liftsmith montre ce que vos clients enregistrent. Il ne pose aucun diagnostic et ne traite rien.",
    },
    "rehab-shape": {
      name: "Façonner une routine de rééducation",
      body: "Les kinés fixent les répétitions ou les secondes de chaque exercice d’une routine de rééducation, et ajoutent une courte consigne, dans l’éditeur de routines. Les clients la suivent telle qu’elle est écrite.",
      note: "Les clients le suivent gratuitement. Liftsmith montre ce que vos clients enregistrent. Il ne pose aucun diagnostic et ne traite rien.",
    },
    "coach-nutrition": {
      name: "Objectifs nutritionnels pour les clients",
      body: "Fixez les calories, protéines, glucides et lipides quotidiens de chaque client, avec d’autres calories les jours de repos si vous voulez, remplis avec ses propres données en un geste. Ses notes du coach comparent sa semaine à ces objectifs, et vous voyez comment il mange quand il le partage.",
    },
    "school-teams": {
      name: "Gratuit pour les équipes d’école secondaire",
      body: "Les entraîneurs d’école secondaire qui confirment un courriel scolaire ont Pro gratuitement, tout comme les athlètes de 13 à 18 ans de leurs équipes, avec un tableau d’équipe chaque semaine. La masse grasse et les profils publics restent désactivés pour les moins de 18 ans.",
    },
    "my-team": {
      name: "Mon équipe pour les athlètes scolaires",
      body: "Un athlète d’une équipe scolaire ouvre Coaching sur la maison de son équipe : l’équipe et son coach, les programmes attribués avec Suivre, une discussion d’équipe avec le coach, une discussion avec le coach et la semaine de l’équipe. Un coach peut ajouter à une équipe les athlètes venus par son invitation ; chacun indique son âge et accepte d’abord.",
    },
    "team-session": {
      name: "Séances d'équipe sur une tablette",
      body: "Un coach de lycée mène une séance pour toute l'équipe depuis une tablette : chaque athlète touche son prénom et note ses séries, la charge reprenant là où il en était, et le tableau montre qui n'a pas commencé. À la fin, les séries de chacun sont enregistrées dans son propre compte. Fonctionne sans réseau.",
    },
    "coach-checkins": {
      name: "Formulaires de bilan et questionnaires",
      body: "Envoyez à vos clients un bilan hebdomadaire, un questionnaire d'accueil ou votre propre formulaire, une fois ou chaque semaine. Ils répondent en quelques touches, et une note basse ou une réponse en retard remonte en haut de leur rapport.",
    },
    "coach-checkin-trends": {
      name: "Bilans de progrès avec poids, photos et tendances",
      body: "Ajoutez des questions de poids et de photo à n'importe quel formulaire, et envoyez-le chaque semaine, toutes les 2 ou toutes les 4 semaines. Le poids part de la dernière pesée du client, les photos ne vont qu'à vous, et la tendance de chaque réponse s'affiche dans son rapport. On ne demande jamais de photo aux moins de 18 ans.",
    },
    "coach-form-videos": {
      name: "Vidéos de technique avec notes dans la vidéo",
      body: "Vos clients filment une série dans l'app et vous l'envoient. Regardez-la au ralenti, épinglez des notes aux moments précis, et ils répondent sur les mêmes notes. Seuls vous deux la voyez ; les moins de 18 ans ne peuvent pas en envoyer.",
      note: "Envoyer une vidéo est gratuit pour les clients. Android, iPhone et web.",
    },
    "coach-roles": {
      name: "Pour les coachs personnels et les entraîneurs",
      body: "Indiquez si vous êtes coach personnel, entraîneur sportif ou kiné. Vos clients voient le bon mot, et seuls les outils de ce rôle s'affichent — la messagerie reste pour tout le monde.",
    },
    "coach-booking": {
      name: "Réservation et planning des séances",
      body: "Ouvrez vos créneaux libres, une fois ou chaque semaine, et vos clients réservent dans l'app, ou réservez-les vous-même. Votre planning est un calendrier mensuel : touchez un jour pour voir qui a réservé et ce qui reste libre. Chacun reçoit une notification, une séance du lendemain s'affiche dans Aujourd'hui et passe dans leur calendrier en une touche.",
    },
    "coach-payments": {
      name: "Paiements des clients avec Stripe",
      body: "Connectez votre propre compte Stripe et fixez le prix de chaque client, à la séance ou au mois. Ils paient sur la page sécurisée de Stripe, l'argent vous arrive directement, et un paiement mensuel raté remonte en haut de leur rapport.",
    },
    "coach-sharing": {
      name: "Les clients choisissent ce que voit leur coach",
      body: "L'entraînement est toujours partagé. Fréquence cardiaque, notes de séance, forme et récupération, données corporelles, douleurs et blessures, et cycle sont chacun un interrupteur que le client active pour chaque coach, à l'acceptation ou plus tard. Les photos et les salles ne sortent jamais.",
      proPart: "Être client est gratuit ; coacher des clients est Pro.",
    },
    "coach-chat-dock": {
      name: "Dock de chat, statuts et autocollants",
      body: "Sur ordinateur, le chat avec le coach se range dans un dock en bas à droite, comme une messagerie : toutes les personnes à qui écrire, jusqu'à deux fenêtres qui se replient, un son et un compteur dans l'onglet quand un message arrive. Chaque côté choisit un statut (en ligne, avec un client, à l'entraînement, absent, ne pas déranger, en vacances ou apparaître hors ligne), voit quand l'autre écrit et quand il a vu votre message, et envoie emojis et autocollants de salle, sur le téléphone aussi.",
      proPart: "Être client est gratuit ; coacher des clients est Pro.",
    },
    "coach-programs": {
      name: "Programmes de coachs",
      body: "Les coachs et entraîneurs personnels font de leurs routines un programme, avec un niveau, un objectif et un nombre de semaines, gratuit ou payant, et partagent son lien. Vous enregistrez ses jours dans vos routines d'un toucher, et votre propre progression choisit les charges. Les programmes payants paient le coach par son propre compte Stripe. Une vue semaine place chaque routine sur ses jours avec des repos, une vue mois montre son déroulement et Organiser automatiquement répartit les routines pour vous.",
      note: "Les programmes payants s'achètent sur le site ; les apps Android et iPhone montrent les programmes gratuits et ceux que vous avez.",
      proPart: "Obtenir des programmes est gratuit ; en créer fait partie du coaching, qui est Pro.",
    },
    "program-phases": {
      name: "Phases de programme et répétitions du coach",
      body: "Le programme d'un coach peut se dérouler en phases, chacune répétant sa propre semaine : Construction, une semaine de Décharge avec moins de séries et des charges plus légères, et un Pic avec moins de séries pour arriver frais. Ajoutez une décharge en un toucher, voyez chaque phase sur le mois, et fixez les répétitions d'un exercice (par exemple 8 à 12) ou laissez-les sur Auto pour que l'historique de chacun les choisisse. Les pratiquants voient leur phase et leur semaine sous le plan d'Aujourd'hui.",
      proPart: "Suivre un programme est gratuit ; en créer un fait partie du coaching, qui est Pro.",
    },
    "client-program-copy": {
      name: "Ajustez un programme pour un client",
      body: "Modifiez un jour du programme d'un coach pour un seul client, par exemple un exercice remplacé à cause d'une blessure. Le jour est marqué comme modifié pour cette personne et un toucher remet le jour du programme. Les modifications du programme atteignent toujours tout le monde et chaque jour non modifié, et l'app de chacun les récupère seule.",
      proPart: "Être client est gratuit ; coacher des clients est Pro.",
    },
    "coach-program-today": {
      name: "De ton coach, sur Aujourd'hui",
      body: "Qui suit le programme d'un coach le voit sur Aujourd'hui : de qui il vient, le jour d'aujourd'hui, la semaine et la phase, et la suite avec son jour. Un athlète d'une équipe scolaire voit aussi le mois dans Mon équipe, avec les jours faits, manqués et à venir.",
    },
    "program-in-order": {
      name: "Des programmes qui se suivent dans l'ordre",
      body: "Un coach peut faire suivre les jours d'un programme dans l'ordre : chaque personne fait le jour suivant dès qu'elle s'entraîne, au lieu de jours fixes, et la semaine reste un rythme suggéré. Aujourd'hui indique la suite.",
      proPart: "Être client est gratuit ; coacher des clients est Pro.",
    },
    "coach-pages": {
      name: "Une page pour chaque côté",
      body: "Les clients ne voient que leur coach : ils lui écrivent en un geste, répondent aux bilans, réservent des séances et choisissent ce qu'ils partagent. Les coachs ont une page par tâche, avec clients, messages, agenda, bilans et paiements en onglets, sur le web comme sur téléphone.",
      proPart: "Être client est gratuit ; coacher des clients est Pro.",
    },
    "coach-calendar": {
      name: "Calendrier des entraînements",
      body: "Planifiez les entraînements et les jours de repos sur un calendrier mensuel. Les athlètes voient leur programme dans Aujourd’hui. Invitez des coachs adjoints à modifier un calendrier et consultez l’activité de vos athlètes.",
    },
    "coach-assign-program": {
      name: "Assigner un programme de saison aux clients ou à une équipe",
      body: "Les coachs assignent un programme de plusieurs jours (Upper/Lower, Push/Pull/Legs ou le leur) comme plan fixe par jour de la semaine pendant N semaines. Les athlètes le suivent une fois ; Aujourd’hui montre l’entraînement du jour. Un calendrier montre qui a fait chaque jour et qui pas encore — prénoms seulement pour les équipes scolaires, jamais de poids.",
      proPart: "Suivre un programme est gratuit ; l’assigner fait partie du coaching, qui est Pro.",
    },
    "trainer-directory": {
      name: "Dans l'annuaire des coachs",
      body: "Inscrivez-vous comme coach sportif, coach ou kiné dans votre salle et vous apparaissez sur la page de la salle et dans l'annuaire des coachs de sa ville sur le site, avec votre présentation et un lien pour que de nouveaux clients s'entraînent avec vous. Seuls les adultes y figurent.",
    },
    "coach-reviews": {
      name: "Notes et avis de vrais clients",
      body: "Les clients notent leur coach, coach personnel ou kiné avec des étoiles et un court avis après quatre semaines ou deux séances ensemble. La note s’affiche dès trois avis, avec le nombre de ses clients qui se sont entraînés ces deux dernières semaines, sur son invitation et dans l’annuaire des coachs. Le coach répond une fois à chaque avis, et tout le monde peut signaler un avis. Seuls les adultes peuvent en laisser un.",
      proPart: "Laisser un avis est gratuit ; coacher des clients est Pro.",
    },
    "program-pages": {
      name: "Les programmes des coachs sur le site, avec des notes",
      body: "Chaque programme publié par un coach a sa propre page sur le site, avec son niveau, son objectif, ses semaines et ses jours, et les exercices des programmes gratuits, pour qu'on le trouve dans les moteurs de recherche. Les personnes qui ont un programme depuis deux semaines le notent avec des étoiles et un court avis ; les notes s'affichent dès trois avis, et le coach répond une fois à chacun.",
      proPart: "Noter un programme est gratuit ; en créer fait partie du coaching, qui est Pro.",
    },
    "coach-plans": {
      name: "Des forfaits coach qui grandissent avec votre clientèle",
      body: "Pro couvre jusqu'à 3 clients. Coach offre de la place pour 25 et Coach Plus n'a pas de limite fixe, avec tous les outils de coaching dans chaque forfait. Vos clients s'entraînent toujours gratuitement, et avec Coach et Coach Plus, Liftsmith ne prend rien sur ce qu'ils vous paient. Avec Pro, il garde 2 %.",
    },
    awards: {
      name: "Succès, niveaux et séries de jours",
      body: "Badges par paliers, 50 niveaux avec récompenses, quêtes hebdomadaires, gels de série et ligues honnêtes.",
    },
    seasons: {
      name: "Saisons d'entraînement",
      body: "Des saisons de dix semaines avec un parcours de 20 paliers, gravi en vous entraînant vers votre propre objectif hebdomadaire : deux jours par semaine avancent aussi vite que cinq, et les jours en plus ne rapportent rien. Les paliers donnent des badges, un avatar, une couleur d'accent et un thème avec son icône propres à la saison, à vous pour toujours. Défis de saison, butin rare sur les nouveaux records, étoiles de prestige, semaine de rattrapage après un raté, finale à points doubles et bilan à partager. Six saisons sont prévues à la suite jusqu'à fin 2027 (Braise, Tempête, Floraison, Solstice, Érable et Obsidienne), chacune avec son style et ses trois défis.",
      proPart: "Tous les paliers et leurs récompenses sont gratuits ; Pro ajoute une récompense bonus sur trois paliers.",
      note: "Les icônes de saison sont sur Android et iPhone ; le web reçoit le thème. Les saisons peuvent être désactivées dans les Réglages.",
    },
    "lift-mastery": {
      name: "Maîtrise des exercices et déblocages",
      body: "Chaque exercice gagne jusqu'à quatre étoiles de maîtrise grâce aux séries enregistrées : 25, 100, 300 et 1 000. La page de l'exercice et l'écran d'entraînement montrent vos étoiles et les séries qui restent avant la suivante. Les étoiles et les séries de chaque famille de muscles débloquent des couleurs pour la figurine 3D et des titres pour votre profil Amis qui nomment votre exercice. Les records personnels et les clubs de disques débloquent des cadres pour vos cartes à partager.",
    },
    "lifter-skins": {
      name: "Apparences du mannequin",
      body: "Changez le style du mannequin 3D dans Réglages › Apparence. Alternez entre Cyan classique et Peau hybride dès le premier jour et débloquez onze autres apparences hologrammes et hybrides grâce aux badges.",
    },
    locker: {
      name: "Thèmes, couleurs et icônes d’appli",
      body: "Gagnez des thèmes et des couleurs d’accent et, sur les téléphones, une icône d’appli aux couleurs de votre thème.",
      note: "Les icônes d’appli gagnées existent sur Android et iPhone seulement.",
    },
    watch: {
      name: "Applis pour montres",
      body: "La séance sur Wear OS et Apple Watch : la série ou le décompte du repos, le pouls de la montre, Valider la série et +30 s, et une vibration à la fin du repos.",
    },
    "watch-today": {
      name: "La séance du jour sur ta montre",
      body: "Une tuile et une complication de cadran sur Wear OS, une complication sur Apple Watch et un aperçu sur Garmin affichent le choix du jour, sa durée et ta forme, comme « Pousser · 45 min · Forme 82 ». Sur Wear OS, Démarrer sur le téléphone l'ouvre sur ton téléphone. Sur Wear OS, une complication de progression d’objectif peut aussi afficher votre objectif hebdomadaire.",
      note: "L'Apple Watch ne peut pas ouvrir l'app de l'iPhone, donc sa complication ouvre l'app de la montre.",
    },
    "watch-celebrate": {
      name: "Fêter au poignet",
      body: "Un nouveau record personnel s’affiche quelques secondes sur votre montre Wear OS, Apple Watch ou Garmin après la série, avec une vibration au poignet. À la fin, Séance terminée résume séries, durée et records avant que la montre revienne au repos. Rien de plus à toucher pendant une série.",
      note: "Wear OS, Apple Watch et Garmin.",
    },
    "watch-adjust": {
      name: "Modifier et noter une série sur la montre",
      body: "Tournez la couronne ou la lunette, ou appuyez sur − et +, pour changer la charge et les répétitions depuis le poignet, par les mêmes paliers que sur le téléphone : vos disques, vos haltères ou la pile de la machine. Après la dernière série d’un exercice, la montre demande comment c’était, et votre réponse fixe la charge suivante.",
      note: "Wear OS, Apple Watch et Garmin (boutons UP et DOWN).",
    },
    "machine-taken": {
      name: "Machine occupée",
      body: "Quelqu'un sur la machine ? Une touche sur ta montre ou dans Modifier le plan met le meilleur exercice de ta salle qui n'en a pas besoin, avec sa charge et pourquoi.",
      note: "Wear OS, Apple Watch et Garmin (le bouton UP), et Modifier le plan sur le téléphone et le web.",
    },
    "watch-alone": {
      name: "Séances sur la montre, sans téléphone",
      body: "Le plan du jour t'accompagne sur ta montre. Touche Démarrer sur la montre, note chaque série avec sa charge et ses répétitions au poignet, et la séance est enregistrée, records compris, quand ton téléphone est de nouveau près.",
      note: "Wear OS, Apple Watch et Garmin.",
    },
    "watch-timer": {
      name: "Minuteurs de gainage sur la montre",
      body: "Sur une planche, une chaise contre le mur ou une suspension, Lancer le minuteur à ton poignet compte le maintien avec des vibrations à 3, 2, 1 et à mi-parcours, et ton téléphone lance le même minuteur. Arrête plus tôt et les secondes tenues sont notées.",
      note: "Wear OS, Apple Watch et Garmin (START), même sans téléphone.",
    },
    widgets: {
      name: "Widgets d’écran d’accueil",
      body: "Trois widgets : Aujourd’hui (la décision du jour, votre objectif de la semaine, une note du coach et Démarrer ou Valider la série), Cette semaine (jours entraînés, votre série et ce qui la garde) et Récupération (les muscles prêts à travailler et quand les autres le seront).",
      note: "Les widgets suivent le clair et le sombre sur Android ; l’app web a des raccourcis sur son icône d’accueil à la place.",
    },
    shortcuts: {
      name: "Réglages rapides, Siri et raccourcis",
      body: "Démarre une séance ou enregistre une série depuis les Réglages rapides sur Android, le Centre de contrôle et Siri sur iPhone, ou un appui long sur l’icône sur les deux. Spotlight sur iPhone et le menu de l’icône sur Android trouvent aussi tes routines et exercices récents.",
    },
    calendar: {
      name: "Calendrier",
      body: "Place vos jours d’entraînement dans votre calendrier et peut raccourcir une séance pour qu’elle tienne avant votre prochaine réunion.",
      note: "L’appli Web télécharge un fichier .ics à la place.",
    },
    reminders: {
      name: "Rappels",
      body: "De petits rappels les jours d’entraînement, en notifications sur les téléphones et par e-mail.",
    },
    emails: {
      name: "Des e-mails qui vous font avancer",
      body: "Huit conseils pour bien démarrer avec de vrais écrans, un bilan de la semaine et du mois, vos nouveaux records, les amis qui se sont entraînés un coup de pouce pour revenir après une pause, puis un conseil par semaine sur une fonction que vous n'avez peut-être pas encore découverte. Chaque type a son propre interrupteur.",
      note: "Activés avec un compte, désactivés pour les moins de 18 ans sauf s'ils les activent. Chaque e-mail a un désabonnement en un clic.",
    },
    cloud: {
      name: "Connexions aux services de fitness",
      body: "Oura envoie sommeil, VFC, pouls au repos et pas, via un compte gratuit. Nous étudions Strava, Garmin Connect, WHOOP, Withings, Polar et Concept2.",
    },
    "ai-assistant": {
      name: "Connecter un assistant IA",
      body: "Connectez Claude ou un autre assistant IA à votre compte et posez-lui des questions sur votre entraînement : comment a évolué votre développé couché ce mois-ci, la séance du jour et pourquoi, quels muscles manquent de séries cette semaine, vos exercices perso, vos salles et vos progrès. Il peut seulement lire, ne modifie jamais rien, et reçoit les mêmes chiffres que l’appli. Vous choisissez s’il voit aussi la masse grasse et les mensurations, la récupération, les blessures, ou les totaux alimentaires d’une app, et vous le déconnectez quand vous voulez dans Réglages › Apps connectées.",
      note: "Vous ajoutez Liftsmith dans votre assistant et l’autorisez sur le site de Liftsmith. Nécessite un compte ; pas pour les moins de 18 ans.",
    },
    "liftsmith-coach": {
      name: "Coach Liftsmith",
      body: "Un coach IA dans l’appli qui connaît votre entraînement. Demandez-lui pourquoi la séance du jour est ainsi, comment un exercice s’est passé le mois dernier, que faire d’un genou douloureux ou comment caser une séance courte. Il peut consulter les séries d’un exercice, planifier votre semaine, noter une blessure, enregistrer une routine, noter un poids, mettre à jour vos stats, lancer votre séance, changer le choix du jour ou, pendant une séance, changer un exercice et faire tenir le reste dans le temps qu’il vous reste. Il peut aussi changer de salle, suivre une blessure, modifier une routine, enregistrer une routine de la bibliothèque et, entre les séries, noter la sensation d’un exercice. Entre les séries, Demander à Coach Liftsmith ouvre le chat. Chaque changement affiche une carte que vous confirmez d’abord, sauf si vous choisissez de les appliquer tout de suite.",
      proPart:
        "Sans Pro, vous avez 5 messages après votre première séance ; Pro donne 20 crédits par mois, et le Coach AI Pass en ajoute 150.",
      note: "Nécessite un compte et une connexion ; pas pour les moins de 18 ans. Il s’en tient à l’entraînement, la santé, les conseils nutritionnels et l’exercice, et ne touche jamais aux paiements, aux messages ni à votre cycle.",
    },
    "health-save": {
      name: "Séances enregistrées dans votre appli santé",
      body: "Chaque séance terminée est enregistrée dans Health Connect ou Apple Santé comme séance de musculation, avec les calories et le pouls.",
    },
    "outside-workouts": {
      name: "Les séances d'autres apps comptent",
      body: "Une fois activé, les courses, sorties vélo, sports et cours que d'autres apps enregistrent dans votre appli santé comptent dans votre carte de récupération et le plan de demain. Un long match hier laisse les jambes en récupération, et le plan en tient compte.",
    },
    offline: {
      name: "Fonctionne hors ligne",
      body: "Tout tourne sur votre appareil et se synchronise en arrière-plan : pas de réseau au sous-sol de la salle, pas de souci.",
    },
    sync: {
      name: "Comptes et synchronisation",
      body: "Une connexion facultative avec Google, Apple ou un code par e-mail garde votre téléphone, votre tablette et l’appli Web à jour.",
    },
    backup: {
      name: "Sauvegarde et export",
      body: "Enregistrez un fichier de sauvegarde ou exportez vos séances en tableur quand vous voulez.",
    },
    import: {
      name: "Importer depuis une autre appli",
      body: "Récupérez votre historique depuis Strong, Hevy, Fitbod, StrongLifts, JEFIT ou FitNotes grâce à leur fichier d’export, cardio compris.",
    },
    importExtras: {
      name: "Routines et mesures corporelles d’une autre appli",
      body: "Un import transforme en routines les séances répétées sous le même nom, et récupère le poids, la masse grasse et les mensurations de Hevy, FitNotes ou d’une appli de balance.",
    },
    "strength-standards": {
      name: "Niveaux de force de vrais pratiquants",
      body: "Le site montre ce que les pratiquants soulèvent vraiment au squat, au développé couché, au soulevé de terre et au développé militaire, par sexe et poids de corps, recalculé chaque jour avec ceux qui comptent. Seuls les groupes de 30 personnes ou plus sont affichés, en centiles, jamais les chiffres de quelqu'un. Un interrupteur dans Réglages › Vos données et confidentialité décide si vous comptez ; les moins de 18 ans ne comptent jamais.",
    },
    community: {
      name: "Communauté : idées, bugs et feuille de route",
      body: "Proposez ce que Liftsmith devrait faire ensuite, votez pour les idées qui vous plaisent, signalez des bugs avec une capture que seule l'équipe voit, et commentez ou mentionnez quelqu'un avec @. Chacune montre où elle en est, d'en cours d'examen à livrée, et vous êtes prévenu quand une idée pour laquelle vous avez voté sort. La feuille de route et le journal des modifications sont aussi sur le site.",
    },
    whatsNew: {
      name: "Les nouveautés dans l’app",
      body: "Les Réglages affichent votre version avec un bouton Nouveautés : ce qui est nouveau, mieux ou corrigé, en mots simples. Après une mise à jour, Aujourd’hui le signale une fois, et ne liste que ce que vous pouvez déjà utiliser.",
    },
    "icon-badge": {
      name: "Un nombre sur l'icône de l'app",
      body: "L'icône de l'app montre combien de messages, j'aime, commentaires et demandes d'abonnement vous attendent. Dans l'app, des nombres rouges sur Amis et sur votre coach disent où ils sont, et le nombre disparaît une fois vus. Un interrupteur dans Réglages › Rappels l'éteint.",
      note: "Android et iPhone. L'app web l'affiche si elle est installée depuis Chrome, Edge ou Safari.",
    },
    languages: {
      name: "Dix langues",
      body: "Anglais, espagnol, français, allemand, italien, japonais, portugais du Brésil, coréen, polonais et turc, selon la langue de votre téléphone ou de votre navigateur, ou celle que vous choisissez sur l’écran d’accueil et dans les réglages.",
    },
    "settings-search": {
      name: "Rechercher dans les réglages",
      body: "Tapez un mot en haut des Réglages et chaque réglage correspondant s'affiche avec son emplacement. Touchez-le et il s'ouvre, ce réglage bien en vue.",
    },
    appearance: {
      name: "Sombre, clair ou comme votre téléphone",
      body: "Un thème sombre par défaut, un thème clair, ou celui de votre téléphone.",
    },
    a11y: {
      name: "Accessibilité",
      body: "Texte agrandi jusqu’à 150 %, couleurs adaptées au daltonisme, plus de contraste, lecteur d’écran et usage complet au clavier, vérifiés selon WCAG 2.2 AA.",
    },
    "one-hand": {
      name: "Commandes à une main",
      body: "Placez les boutons de charge et de répétitions à côté de Valider la série, sous votre pouce gauche ou droit.",
    },
    "big-numbers": {
      name: "Grands chiffres",
      body: "Pendant une série, le poids et les répétitions sont bien plus grands et Valider la série est plus haut, et la musique et la suite attendent le repos. Lisible à bout de bras, en pleine série.",
    },
    lean: {
      name: "Mode sobre, sons et vibrations",
      body: "Coupez les animations et les confettis, les sons ou les vibrations, chacun avec un interrupteur.",
    },
    "keep-it-simple": {
      name: "Garder simple",
      body: "Un interrupteur dans Réglages › Apparence masque XP, quêtes, ligue, caisses, saisons et étoiles de maîtrise sur Aujourd’hui, Terminé et l’écran d’entraînement. L’entraînement continue de les gagner en arrière-plan, et Récompenses reste dans la barre. Le mode sobre ne coupe que confettis et mouvement ; les saisons dépendent de cet interrupteur principal.",
    },
    "lite-demos": {
      name: "Économie de batterie pour les figures 3D",
      body: "Affichez les démonstrations d'exercices et la carte de récupération avec une résolution et une fréquence d'images plus basses, pour les téléphones anciens et plus d'autonomie.",
    },
    desktop: {
      name: "Affichage ordinateur",
      body: "Sur ordinateur, l’appli Web a une barre latérale, des pages larges, des raccourcis clavier pendant la séance (L valide la série) et un éditeur de routines large.",
      note: "Appli Web dans une fenêtre large avec une souris ; téléphones et tablettes gardent l’affichage téléphone.",
    },
    "desk-keys": {
      name: "Recherche clavier et minuteur flottant",
      body: "Sur l’appli Web bureau, Ctrl ou ⌘K ouvre n’importe quel écran ou réglage, ? liste les raccourcis, et G puis une lettre va à un onglet. Pendant le repos, Minuteur flottant ouvre une petite fenêtre toujours au-dessus avec le compte à rebours, Passer le repos et +30 s quand le navigateur le permet. L’onglet montre aussi le compte à rebours à côté des messages du coach.",
      note: "Appli Web dans une fenêtre large avec souris. Le minuteur flottant nécessite Chrome ou Edge.",
    },
    "web-install": {
      name: "Une installation Web plus riche",
      body: "Installez Liftsmith depuis le navigateur : icône d’accueil, fiche d’installation avec de vraies captures, et une fenêtre déjà ouverte qui revient au premier plan. Les notifications d’entraînement utilisent un badge monochrome, et une visite hors ligne d’une page du site montre une petite page hors ligne plutôt que l’appli.",
      note: "Appli Web et installation sur l’écran d’accueil. Les téléphones ont déjà leurs propres icônes et écrans de démarrage.",
    },

    "lab-rep-count": {
      name: "Comptage des répétitions par caméra",
      body: "Posez votre téléphone et la caméra compte vos répétitions, avec le squelette dessiné sur l’image. Rien ne quitte votre téléphone.",
    },
    "lab-bar-speed": {
      name: "Vitesse de barre par caméra",
      body: "Montre la vitesse de la barre et quand elle a assez ralenti pour arrêter la série.",
    },
    "lab-form": {
      name: "Contrôle de la technique par caméra",
      body: "Repère les squats au-dessus de la parallèle, les répétitions écourtées et le penchement d’un côté, et donne un conseil entre les séries.",
    },
    "lab-speed-max": {
      name: "Le max du jour d’après l’échauffement",
      body: "Utilise la vitesse de barre de vos séries d’échauffement pour suggérer une première charge de travail un peu plus lourde ou plus légère.",
    },
    "lab-bar-path": {
      name: "Replay de la trajectoire de barre",
      body: "Rejoue une répétition de squat, de soulevé de terre ou de développé militaire avec la trajectoire de la barre, et une consigne si elle a dévié.",
    },
    "lab-motion": {
      name: "Comptage par les capteurs du téléphone",
      body: "Compte les répétitions avec les capteurs de mouvement du téléphone quand il bouge avec vous.",
      note: "Téléphones et tablettes avec capteurs de mouvement.",
    },
    "lab-watch-reps": {
      name: "Comptage des répétitions par la montre",
      body: "Votre montre Wear OS ou Apple Watch compte les répétitions depuis votre poignet.",
    },
    "lab-hands-free": {
      name: "Séries mains libres",
      body: "Pendant qu’un compteur de répétitions compte, la série se valide seule quelques secondes après votre dernière répétition.",
    },
    "lab-watch-auto": {
      name: "Séries mains libres avec la montre",
      body: "Lance ta série suivante et ta montre arrête le repos, compte les répétitions et enregistre la série toute seule, avec une vibration à chaque étape.",
      note: "Wear OS et Apple Watch, avec le comptage des répétitions par la montre activé.",
    },
    "lab-watch-speed": {
      name: "Vitesse au poignet",
      body: "Ta montre mesure la vitesse de chaque répétition et vibre quand la série a assez ralenti pour l'arrêter. Les vitesses de l'échauffement ajustent ta première charge de travail, sans caméra.",
      note: "Wear OS et Apple Watch, avec le comptage des répétitions par la montre activé.",
    },
    "lab-voice": {
      name: "Valider une série à la voix",
      body: "Dites « 100 pour 8 » ou « trop facile » pour valider une série. Reconnu sur votre appareil ; aucun son n’en sort.",
      note: "Web : Chrome 139 ou plus récent.",
    },
    "lab-volume": {
      name: "Le bouton de volume valide une série",
      body: "Appuyez sur volume + du téléphone ou de vos écouteurs pour valider la série.",
    },
    "lab-tempo": {
      name: "Coach de tempo",
      body: "Sur les mouvements avec tempo ou pause, compte la descente, le maintien et la montée de chaque répétition par le son et la vibration.",
    },
    "lab-hr-rest": {
      name: "Repos guidé par le pouls",
      body: "Termine le repos plus tôt une fois votre pouls redescendu, jamais sous 60 % du repos prévu.",
    },
    "lab-machines": {
      name: "Machines de salle Bluetooth",
      body: "Vélos, rameurs, tapis de course et vélos elliptiques remplissent la durée, la distance et la puissance d’une série de cardio.",
      note: "Web : Chrome uniquement.",
    },
    "lab-scale": {
      name: "Balance connectée Bluetooth",
      body: "Montez sur une balance compatible et la pesée se remplit avec votre poids et votre masse grasse, à vérifier puis enregistrer.",
      note: "Web : Chrome uniquement.",
    },
    "lab-sonos": {
      name: "Sonos",
      body: "Pilotez une enceinte Sonos depuis la séance, avec un volume pour les séries et un autre pour le repos.",
    },
    "now-playing": {
      name: "Commandes de musique",
      body: "Lisez, mettez en pause et passez votre musique depuis Aujourd’hui et pendant la séance, avec le morceau et l’app qui le joue. Vous pouvez le désactiver dans les Réglages.",
      note: "iPhone : Apple Music seulement, car Apple ne permet pas aux apps de contrôler d’autres apps de musique.",
    },
  },
  connectionGroups: {
    health: "Applis santé",
    watches: "Montres et fréquence cardiaque",
    bluetooth: "Matériel Bluetooth (Labs)",
    services: "Services de fitness (compte gratuit requis)",
    music: "Musique et enceintes",
    ai: "Assistants IA",
    other: "Calendriers et autres applis",
  },
  connections: {
    "health-connect": {
      does: "Pesées, masse grasse, sommeil, VFC, pouls, pas et alimentation en entrée ; séances terminées en sortie; et, si vous l'activez, les séances d'autres apps en entrée",
    },
    "apple-health": {
      name: "Apple Santé",
      does: "Pesées, masse grasse, sommeil, VFC, pouls, pas, alimentation, taille, âge et sexe en entrée ; séances terminées en sortie; et, si vous l'activez, les séances d'autres apps en entrée",
    },
    "samsung-health": { does: "Ses données, une fois partagées avec Health Connect" },
    "health-devices": {
      name: "Fitbit, Garmin Connect, balances connectées, Hume Body Pod",
      does: "Tout ce qu’ils écrivent dans l’appli santé de votre téléphone",
    },
    "wear-os": {
      name: "Montres Wear OS",
      does: "La séance au poignet, le pouls, Valider la série et +30 s, moments de record perso et Séance terminée",
    },
    "apple-watch": { does: "La séance au poignet, le pouls, Valider la série et +30 s, moments de record perso et Séance terminée" },
    garmin: {
      name: "Montres Garmin (Connect IQ)",
      does: "La séance au poignet avec l’appli montre Liftsmith, y compris les moments de fête",
    },
    "hr-strap": {
      name: "Ceintures cardio Bluetooth",
      does: "Pouls en direct pendant les séries et le repos (toute ceinture ou brassard qui partage la fréquence cardiaque Bluetooth standard)",
    },
    scale: {
      name: "Balances connectées Bluetooth",
      does: "Poids et masse grasse sur la pesée (balances qui partagent le service standard Weight Scale ou Body Composition)",
      link: "Balances compatibles",
    },
    machines: {
      name: "Machines de salle Bluetooth",
      does: "Durée, distance et puissance des vélos, rameurs, tapis et elliptiques qui partagent le service standard Fitness Machine",
    },
    oura: { does: "Sommeil, VFC, pouls au repos et pas en entrée" },
    strava: { does: "Chaque séance terminée publiée sur Strava" },
    "garmin-connect": {
      does: "Sommeil, VFC, pouls au repos, pas et pesées de la balance Index importés, et courses, sorties à vélo et séances de rameur comme séances de cardio",
    },
    whoop: { does: "Sommeil, récupération, VFC et pouls au repos en entrée" },
    withings: { does: "Pesées, masse grasse, sommeil et pas en entrée" },
    polar: { does: "Nightly Recharge, VFC et sommeil en entrée" },
    concept2: { does: "Sessions RowErg, SkiErg et BikeErg importées comme séances de cardio" },
    "music-apps": {
      name: "Spotify, YouTube Music et autres apps de musique",
      does: "Lire, mettre en pause et passer depuis Aujourd’hui et la séance, avec le titre du morceau",
    },
    "apple-music": { does: "Lire, mettre en pause et passer depuis Aujourd’hui et la séance, avec le titre du morceau" },
    sonos: { does: "Lecture, pause, morceau suivant et volume depuis la séance ; la musique suit les séries et le repos" },
    calendar: {
      name: "Calendrier du téléphone (Google, iCloud, Outlook)",
      does: "Jours d’entraînement dans votre calendrier, et séances ajustées autour de vos créneaux occupés",
    },
    ics: { name: "N’importe quel calendrier (fichier .ics)", does: "Jours d’entraînement en fichier de calendrier" },
    import: { does: "Votre historique de séances importé depuis leur fichier d’export", link: "Comment changer d’appli" },
    claude: {
      name: "Claude (web, ordinateur et mobile)",
      does: "Lit votre entraînement pour répondre à vos questions ; en lecture seule, et vous choisissez ce qu’il voit",
    },
  },
};
