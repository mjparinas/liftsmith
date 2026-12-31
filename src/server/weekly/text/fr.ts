// The weekly tips emails in French (vous, like the Getting started emails). Same ids, lines and number of points as en.ts.
import type { Common, Words } from "./en";

export const common: Common = {
  kicker: "Conseil de la semaine · {n}",
  dykLabel: "Le saviez-vous ?",
  cta: "Ouvrir dans {brand}",
  ctaPro: "Voir ce qu'ajoute Pro",
  proFree: "Ceci fait partie de Pro : {monthly} par mois ou {annual} par an, sans publicité, jamais.",
  proHave: "Ceci fait partie de votre Pro.",
  proTrial: "Ceci fait partie de l'essai Pro en cours.",
  lab: "Les Labs sont des expériences : elles peuvent changer, et vos retours les façonnent.",
  why: "Vous recevez ce message car les conseils de la semaine sont activés pour votre compte. Vous pouvez les couper à part dans Réglages › Rappels.",
};

export const emails: Record<string, Words> = {
  "gym-setup": {
    title: "Configurez votre salle telle qu'elle est",
    intro:
      "Chaque charge choisie par le plan est une charge que vous pouvez monter, à condition que l'app connaisse votre matériel. Cinq minutes ici et chaque séance colle à votre salle.",
    points: [
      "Ajoutez vos barres, disques, haltères et kettlebells tels qu'ils sont, disques atypiques et haltères fixes compris.",
      "Sous Disques, ajoutez les disques de changement que vous avez — microdisques de 1,25 lb (ou 1,25 kg) pour des sauts de 2,5 au lieu de 5 — ou toute taille inhabituelle par paire.",
      "Ajoutez les machines et leurs réglages : hauteur de siège et numéro de goupille sont mémorisés.",
      "Vous vous entraînez à plusieurs endroits ? Configurez chaque salle ; sur les téléphones, la bonne est choisie à votre arrivée.",
      "Partagez la configuration d'une salle par un lien, pour qu'un partenaire démarre avec le même matériel.",
    ],
    dyk: "Les salles à domicile en livres commencent avec une paire de 1,25 lb ; les salles commerciales en livres restent à 2,5 lb, comme la plupart des salles.",
  },
  import: {
    title: "Emportez tout votre historique",
    intro:
      "Des années d'entraînement dans une autre app n'ont pas à y rester. Séances, routines et mesures arrivent depuis un fichier d'export.",
    points: [
      "Fonctionne avec le fichier d'export des apps de musculation les plus populaires, cardio compris.",
      "Les séances répétées sous le même nom deviennent des routines à lancer dès aujourd'hui.",
      "Le poids, le taux de masse grasse et les mensurations suivent aussi.",
      "Vos records, vos maximums estimés et les charges de départ du plan utilisent l'historique importé tout de suite.",
    ],
    dyk: "Réglages › Vos données et confidentialité exporte aussi chaque série de travail en tableur quand vous voulez.",
  },
  "coach-clients": {
    title: "Coachez vos clients dans Liftsmith",
    intro: "Vos clients s'entraînent déjà avec l'app. Vous pouvez maintenant voir leur entraînement et le planifier avec eux.",
    points: [
      "Liez vos clients par un lien d'invitation ; ce sont eux qui choisissent ce que vous voyez.",
      "Voyez chaque séance, chaque record et chaque séance manquée, sur téléphone ou grand écran.",
      "Assignez routines et programmes ; leurs charges viennent toujours de leur propre historique.",
      "Pro couvre jusqu'à 3 clients, et être client est toujours gratuit.",
    ],
    dyk: "Indiquez dans Coaching › Configuration si vous êtes coach sportif ou entraîneur, et vos clients voient le bon mot.",
  },
  likes: {
    title: "Apprenez au plan ce que vous aimez",
    intro:
      "Le plan adaptatif apprend de vous. Mettez une étoile à ce que vous aimez, remplacez le reste, et il change les exercices qu'il choisit.",
    points: [
      "Une étoile fait revenir un exercice bien plus souvent quand il convient à la journée.",
      "Un remplacement le fait revenir moins souvent, et l'effet s'estompe en quelques mois.",
      "« Pas disponible ici » l'écarte dans cette salle seulement, sans compter contre lui.",
      "Préférences d'entraînement › Choisis moins souvent remet n'importe lequel en jeu.",
    ],
    dyk: "Vos favoris sont listés sur le même écran, avec un bouton pour en ajouter un par muscle.",
  },
  "todays-call": {
    title: "Le choix du jour : pousser, comme prévu ou en douceur",
    intro:
      "Certains jours vous pouvez en faire plus, d'autres non. Le choix du jour lit votre récupération et vos dernières séries, dit à quel point forcer, et pourquoi.",
    points: [
      "Il vient de la récupération, des répétitions manquées et de la difficulté de vos dernières séries. Touchez-le pour le changer à tout moment.",
      "Dites-lui que vous êtes courbaturé, fatigué ou malade, et la séance s'allège.",
      "Le suivi du cycle, facultatif, permet au choix d'en tenir compte.",
      "Pro : sommeil, VFC, fréquence cardiaque au repos et fréquence respiratoire de l'app santé de votre téléphone ou d'Oura font monter ou baisser le choix.",
    ],
    dyk: "L'échelle d'effort peut être en répétitions en réserve ou en RPE (Préférences d'entraînement). Le plan fonctionne pareil.",
  },
  "gym-page": {
    title: "Faites travailler la page de votre salle pour vous",
    intro: "Des pratiquants trouvent déjà votre salle dans l'app et sur le site. Appropriez-vous sa page.",
    points: [
      "Ajoutez votre logo, des photos, les horaires et le matériel.",
      "Indiquez services et tarifs : entrée à la journée, à la semaine et abonnement.",
      "Publiez des annonces ; les membres de votre club reçoivent une notification.",
      "Imprimez l'affiche et voyez combien de personnes l'ont scannée et ont ajouté votre salle.",
    ],
    dyk: "Les signalements de matériel en panne vous arrivent avec un bouton Réparé, et les plans contournent la machine d'ici là.",
  },
  "short-on-time": {
    title: "Peu de temps ? La séance s'adapte",
    intro: "Trente minutes, ça compte. Faites glisser la durée et le plan garde l'essentiel.",
    points: [
      "Le curseur de durée règle toute la séance ; échauffement, cardio ou retour au calme prennent leurs minutes sur la musculation.",
      "« Peu de temps » pendant la séance raccourcit ce qui reste sans perdre les exercices principaux.",
      "Votre agenda peut raccourcir une séance pour finir avant votre prochain rendez-vous.",
      "Pro : banc ou rack occupé ? Le plan s'adapte sur-le-champ.",
      "Peu d'énergie ? Lance « Juste 1 exercice » (~10 min) et déroule la suite en un geste une fois échauffé. Le rappel a le même bouton quand ta semaine est en jeu.",
    ],
    dyk: "La durée par défaut peut être « Dernière utilisée », pour que le curseur reste où vous l'avez laissé.",
  },
  adaptive: {
    title: "Comment sont construites les séances adaptatives",
    intro: "Aucun jour ne ressemble à un autre, et vos séances non plus. Voici ce qui entre dans chacune.",
    points: [
      "Votre matériel d'abord, puis les blessures, la récupération et les séries qu'il reste à chaque muscle cette semaine.",
      "Charges et répétitions viennent de vos dernières séances, arrondies à ce que vous pouvez monter.",
      "La variété des exercices (Réglages › Entraînement) règle la fréquence à laquelle ils changent.",
      "Sans Pro, vous avez une séance adaptative par semaine à côté de votre programme ; Pro planifie chaque jour.",
      "Les jours pecs se relaient entre le développé plat et l'incliné quand votre salle a les deux, et l'incliné compte comme du travail de pecs pour que le travail d'épaules vienne d'un développé épaules.",
    ],
    dyk: "Les priorités musculaires (Préférences d'entraînement) donnent plus de séries par semaine à un muscle jusqu'à ce que vous les coupiez.",
  },
  "friends-feed": {
    title: "C'est mieux entre amis",
    intro: "Suivez les personnes avec qui vous vous entraînez et voyez leurs séances en direct.",
    points: [
      "J'aime, commentaires, réponses et @mentions sur chaque séance.",
      "Choisissez qui voit chacune de vos séances.",
      "Trouvez des amis par nom ou identifiant, ou envoyez votre lien d'invitation.",
      "C'est facultatif : vous n'avez jamais à publier quoi que ce soit.",
    ],
    dyk: "La séance d'un ami peut être envoyée en lien remix et refaite par vous, avec vos propres charges.",
  },
  "dyk-workout": {
    title: "Le saviez-vous ? L'écran de séance",
    intro: "De petits interrupteurs qui changent la sensation d'une séance, tous dans Réglages › Pendant la séance.",
    points: [
      "Gardez l'écran allumé pendant la séance, pour ne pas déverrouiller entre les séries.",
      "Coupez le minuteur de repos automatique si vous préférez le lancer vous-même.",
      "Le mode fantôme vous fait affronter votre dernière séance de chaque exercice, avec ses charges, répétitions et repos sur le minuteur.",
      "Une vibration douce 10 secondes avant la fin du repos, sur le téléphone et la montre, a son propre interrupteur.",
      "Pendant le repos, il n’y a pas de Valider la série. Passez le repos quand vous êtes prêt, puis validez la suivante.",
    ],
    dyk: "Les commandes à une main placent les boutons de charge et de répétitions à côté d'Enregistrer la série, sous votre pouce gauche ou droit.",
  },
  "physio-rehab": {
    title: "Une rééducation vraiment faite",
    intro: "Les exercices à la maison marchent quand ils sont faits. Liftsmith met les vôtres sur l'écran Aujourd'hui de vos patients.",
    points: [
      "Assignez des programmes de rééducation doux, avec le nombre de fois par semaine voulu.",
      "Vos patients les enregistrent d'un geste, reçoivent un rappel les jours prévus et peuvent les faire à côté de leur musculation.",
      "Voyez à quel point chacun s'y tient.",
      "Voyez les notes de douleur et les blessures qu'ils choisissent de partager, exercice par exercice, avec une alerte quand la douleur est forte.",
    ],
    dyk: "La douleur n'est demandée que pour la blessure visée par votre programme.",
  },
  "classic-programs": {
    title: "Les programmes classiques, intégrés",
    intro: "Vous préférez un programme éprouvé à un plan adaptatif ? Les classiques sont gratuits et s'adaptent à votre salle.",
    points: [
      "5×5 classique, 3×5 débutant, 5×5 avec bras et 5×5 progressif.",
      "Les charges montent seules quand vous réussissez vos répétitions, et redescendent quand vous stagnez.",
      "Disques, échauffement et minuteur de repos fonctionnent comme dans les séances adaptatives.",
      "Changez de programme quand vous voulez dans Réglages › Entraînement ; votre historique reste.",
    ],
    dyk: "S'il manque à votre salle un matériel requis par un programme, l'app utilise un remplaçant et dit ce qu'il remplace.",
  },
  "warm-up": {
    title: "Échauffement et retour au calme sans y penser",
    intro: "Bien s'échauffer, c'est des séries de travail plus lourdes et plus sûres. L'app le planifie pour vous.",
    points: [
      "Les séries de montée sont calculées pour chaque exercice lourd.",
      "61 étirements avec démos en 3D : un échauffement avant, un retour au calme après, ou une routine d'étirements n'importe quel jour.",
      "Une séance peut enchaîner échauffement, musculation et retour au calme, avec Passer entre les parties.",
      "Les jours d'étirements de 10 minutes ou plus gardent votre série.",
    ],
    dyk: "Outils › Échauffement donne les séries d'échauffement pour n'importe quelle charge, pour les exercices hors plan.",
  },
  "school-teams": {
    title: "Pro gratuit pour votre équipe scolaire",
    intro: "Pro est gratuit pour les entraîneurs de lycée et pour leurs athlètes de 13 à 18 ans.",
    points: [
      "Confirmez une adresse e-mail de l'établissement pour l'activer.",
      "Invitez vos athlètes ; chacun a Pro gratuitement tant qu'il fait partie de l'équipe.",
      "Un classement hebdomadaire de l'équipe aide chacun à rester assidu.",
      "Réglages adaptés aux ados : masse grasse et profils publics désactivés pour les moins de 18 ans, et aucun e-mail promotionnel.",
    ],
    dyk: "Vous entraînez l'équipe avec les mêmes outils que n'importe quel coach, sans frais.",
  },
  "health-apps": {
    title: "L'app santé de votre téléphone, connectée",
    intro: "Health Connect sur Android et Santé d'Apple sur iPhone relient Liftsmith au reste de votre forme, dans les deux sens.",
    points: [
      "Les pesées et la masse grasse de toute balance qui écrit dans votre app santé arrivent toutes seules.",
      "Sommeil, VFC, fréquence cardiaque au repos, pas et VO₂ max s'affichent dans Corps › Santé.",
      "Chaque séance terminée y est enregistrée comme séance de force, avec calories et fréquence cardiaque.",
      "C'est gratuit, et vous pouvez le couper à tout moment dans les réglages du téléphone.",
    ],
    dyk: "Sur iPhone, le sexe, l'âge et la taille peuvent venir de Santé : vous n'avez jamais à les saisir.",
  },
  library: {
    title: "1 000 exercices, chacun avec une démo en 3D",
    intro: "Vous ne savez pas comment faire ? Chaque exercice vous montre.",
    points: [
      "Une figure 3D fait le mouvement avec son propre matériel, avec la mise en place et les consignes.",
      "Recherche, filtres par muscle et filtre « cette salle » trouvent le bon très vite.",
      "Les exercices unilatéraux le précisent, et la charge des haltères est par main.",
      "Force, poids du corps, machines, élastiques, kettlebells et cardio.",
    ],
    dyk: "Cinq touches rapides sur n'importe quelle figure 3D déclenchent quelque chose d'amusant.",
  },
  "coach-chat": {
    title: "Messages, alertes et bilans",
    intro: "Restez proche de chaque client sans autre app.",
    points: [
      "Écrivez à chaque client, avec son entraînement à côté de la conversation.",
      "Recevez une alerte quand un client s'entraîne, ou quand il ne donne plus signe de vie pendant une semaine.",
      "Envoyez des bilans hebdomadaires, un questionnaire d'accueil ou votre propre formulaire ; une note basse ou une réponse en retard passe en tête.",
      "Voyez pesées, mensurations et une figure 3D à leur silhouette quand ils partagent leurs données corporelles.",
    ],
    dyk: "Vos clients peuvent changer ce qu'ils partagent à tout moment.",
  },
  "calculators-lifting": {
    title: "Des calculateurs pour la musculation",
    intro: "Les calculs de la musculation, faits pour vous et remplis avec ce que l'app sait déjà.",
    points: [
      "Maximum sur une répétition à partir de n'importe quelle série, et les charges pour d'autres nombres de répétitions.",
      "Calculateur de disques avec les disques de votre salle, et les charges les plus proches quand ce n'est pas exact.",
      "Calculateur d'échauffement pour n'importe quelle charge de travail.",
      "Niveau de force : comment vos charges se situent pour votre poids et votre âge.",
    ],
    dyk: "Outils est accessible depuis Progrès et depuis Réglages.",
  },
  blocks: {
    title: "Blocs d'entraînement et semaines de décharge",
    intro: "Le progrès vient par vagues. Les blocs planifient les semaines dures et la semaine plus légère qui vous permet de continuer.",
    points: [
      "Des blocs de semaines de progression avec un objectif de répétitions en réserve qui évolue de semaine en semaine.",
      "Une semaine de décharge plus légère avant l'épuisement.",
      "Quand la fatigue s'accumule, une note du coach propose une décharge en un geste.",
      "Changez le nombre de semaines de progression, ou commencez un nouveau bloc aujourd'hui.",
    ],
    dyk: "« Commencer un nouveau bloc aujourd'hui » est dans Réglages › Entraînement.",
  },
  "training-now": {
    title: "En train de s'entraîner, encouragements et check-ins",
    intro: "Un petit coup de pouce d'un ami change beaucoup de choses.",
    points: [
      "Voyez qui s'entraîne en ce moment.",
      "Envoyez un encouragement ; il flotte sur son écran de séance.",
      "Faites un check-in à la salle d'un geste sur Aujourd'hui, pour que les amis choisis sachent que vous y êtes.",
      "Chaque notification a son propre interrupteur.",
    ],
    dyk: "Le mode fantôme (Réglages › Pendant la séance) vous fait plutôt affronter votre propre dernière séance.",
  },
  "dyk-plan": {
    title: "Le saviez-vous ? Ajustez le plan",
    intro: "Le plan a des réglages par défaut raisonnables, et chacun peut devenir le vôtre. Tout est dans Préférences d'entraînement.",
    points: [
      "Le repos entre les séries, séparément pour les gros exercices et les plus petits.",
      "Plages de répétitions et séries par exercice, ou pour un seul exercice.",
      "Échelle d'effort : répétitions en réserve ou RPE de 1 à 10.",
      "La semaine commence le dimanche ou le lundi, pour les séries, quêtes, récaps et statistiques hebdomadaires.",
      "Durée de séance par défaut, ou le curseur reste où vous l'avez laissé.",
    ],
    dyk: "Les changements sur un exercice s'appliquent dès votre prochaine séance.",
  },
  "gym-staff": {
    title: "Équipe, programmes de départ et club",
    intro: "Partagez la gestion de la page de votre salle et donnez une longueur d'avance aux nouveaux membres.",
    points: [
      "Invitez gérants et accueil avec un lien à usage unique ; chacun utilise son propre compte.",
      "Proposez un programme de départ aux nouveaux membres ; ils l'enregistrent d'un geste, avec leurs propres charges.",
      "Animez un club avec un classement hebdomadaire.",
      "Validez les coachs qui s'inscrivent dans votre salle.",
    ],
    dyk: "La page de votre salle est aussi sur le site, pour que les personnes qui cherchent une salle à proximité la trouvent.",
  },
  injury: {
    title: "S'entraîner avec une blessure",
    intro: "Quelque chose fait mal ? Continuez sans aggraver les choses.",
    points: [
      "Dites à l'app ce qui fait mal, et le plan écarte ce qui l'aggraverait.",
      "Les exercices à risque affichent un avertissement avant de commencer.",
      "Une note de douleur de 0 à 10, suivie dans le temps, vous montre l'amélioration.",
      "Vous voyez un kiné ? Sa rééducation peut se faire à côté de votre musculation.",
    ],
    dyk: "Marquez une zone comme guérie et le plan réintègre ces exercices.",
  },
  body: {
    title: "Pesées, masse grasse, mensurations et photos",
    intro: "Votre corps change, pas seulement vos charges. Suivez-le en quelques touches.",
    points: [
      "Poids et masse grasse avec − et +, sans saisie, ou directement depuis votre balance via l'app santé du téléphone.",
      "Neuf mensurations au mètre ruban, en centimètres ou en pouces.",
      "Les photos de progrès s'alignent sur la précédente, et deux dates au choix se comparent au curseur ou côte à côte. Elles restent sur votre téléphone.",
      "Labs (Pro) : une balance connectée Bluetooth remplit la pesée pour que vous la vérifiiez.",
    ],
    dyk: "Un tour de taille qui baisse ou augmente devient une note du coach quand vous ne suivez pas la masse grasse.",
  },
  "coach-business": {
    title: "Réservations et paiements",
    intro: "Gérez le côté business là où se trouve déjà l'entraînement.",
    points: [
      "Ouvrez vos créneaux libres, une fois ou chaque semaine ; vos clients les réservent dans l'app.",
      "Une séance dans les 24 heures apparaît sur leur Aujourd'hui et s'ajoute à leur agenda d'un geste.",
      "Connectez votre propre compte Stripe et fixez un prix par séance ou par mois ; l'argent vous arrive directement.",
      "Avec Coach et Coach Plus, Liftsmith ne prend rien sur ce que vos clients vous paient (2 % avec Pro), et un paiement échoué s'affiche dans leur rapport.",
    ],
    dyk: "Vous pouvez aussi réserver vous-même une séance pour un client depuis le planning.",
  },
  "gym-finder": {
    title: "Trouvez une salle près de chez vous",
    intro: "En voyage, en déménagement ou en quête d'une nouvelle salle ? Le localisateur montre ce qu'il y a autour.",
    points: [
      "Les salles sur une grande carte, chacune sur une fiche translucide par-dessus, les officielles en premier.",
      "Chacune a sa page : matériel, horaires, carte et nombre de pratiquants qui s'y entraînent.",
      "Il en manque une ? Ajoutez-la.",
      "Ajoutez une salle aux vôtres et le plan s'adapte à son matériel.",
    ],
    dyk: "Votre salle habituelle peut apparaître sur votre profil Amis.",
  },
  "heart-rate": {
    title: "La fréquence cardiaque à chaque série",
    intro: "Voyez à quel point vous travaillez et comment vous récupérez entre les séries.",
    points: [
      "Connectez n'importe quelle ceinture cardio Bluetooth, ou votre montre.",
      "La fréquence cardiaque s'affiche pendant la séance, sur le minuteur de repos et sur l'écran verrouillé.",
      "Elle est enregistrée avec la séance dans l'app santé de votre téléphone.",
      "Outils › Zones cardiaques calcule vos zones.",
    ],
    dyk: "Labs (Pro) propose un minuteur qui termine le repos plus tôt quand votre fréquence cardiaque est redescendue.",
  },
  plateau: {
    title: "Le détective des plateaux",
    intro: "Une charge qui ne bouge plus a une raison. Le détective la trouve.",
    points: [
      "Il donne la cause probable, d'après vos propres séries.",
      "Il propose un correctif de trois semaines en un geste.",
      "Il vous dit que le correctif est en cours, puis s'il a marché.",
      "Plusieurs exercices qui stagnent en même temps, c'est de la fatigue : il propose alors une décharge.",
    ],
    dyk: "« Compris » masque une note du coach jusqu'à ce que quelque chose change.",
  },
  routines: {
    title: "Créez vos routines et partagez-les",
    intro: "Une routine que vous adorez ? Créez-la une fois et partagez-la avec qui vous voulez.",
    points: [
      "Créez-la depuis le catalogue d'exercices, sans limite de routines.",
      "Partagez-la par un lien que tout le monde peut ouvrir, dans l'app ou sur le Web.",
      "Les routines peuvent avoir leur propre échauffement et retour au calme.",
      "Les charges viennent toujours de l'historique de chacun.",
    ],
    dyk: "Sur ordinateur, l'éditeur de routines s'ouvre en grand, avec des lignes que l'on peut glisser.",
  },
  "dyk-battery": {
    title: "Le saviez-vous ? Économisez la batterie sur n'importe quel téléphone",
    intro: "Un téléphone ancien, ou une longue journée loin d'un chargeur ? Quelques interrupteurs aident.",
    points: [
      "L'économiseur de batterie pour les figures 3D affiche les démos et la carte de récupération avec une résolution et une fluidité réduites.",
      "Le mode sobre coupe les animations, les éclats et les confettis.",
      "Rien ne tourne en arrière-plan quand vous ne vous entraînez pas.",
      "Tout fonctionne hors ligne : une salle en sous-sol sans réseau ne vide pas la batterie.",
      "Les sons et les vibrations ont chacun leur interrupteur.",
    ],
    dyk: "L'économiseur de batterie est dans Réglages › Apparence.",
  },
  "coach-nutrition": {
    title: "Des objectifs nutritionnels pour vos clients",
    intro: "Fixez les chiffres une fois ; l'app les vérifie chaque jour.",
    points: [
      "Calories, protéines, glucides et lipides par jour pour chaque client, avec un chiffre pour les jours de repos si vous voulez.",
      "Remplis d'un geste à partir des données du client.",
      "Ses notes du coach comparent sa semaine d'alimentation à vos objectifs.",
      "Voyez comment il mange quand il le partage depuis son app de nutrition.",
    ],
    dyk: "Vos clients ne saisissent jamais leurs repas dans Liftsmith ; l'app lit ce que leur app de nutrition a déjà.",
  },
  watches: {
    title: "Votre séance au poignet",
    intro: "Laissez le téléphone dans le sac. Votre montre mène la séance.",
    points: [
      "Les apps Wear OS et Apple Watch affichent la série ou le compte à rebours du repos.",
      "La fréquence cardiaque vient du capteur de la montre.",
      "Enregistrer la série et +30 s depuis le poignet, avec une vibration à la fin du repos. Machine occupée ? Une touche met le meilleur exercice pour ta salle, avec sa charge.",
      "Change la charge et les répétitions avec la couronne ou − et +, et dis comment s'est passé un exercice.",
      "Une app pour montres Garmin arrive bientôt.",
    ],
    dyk: "L'écran verrouillé affiche aussi le compte à rebours, la série suivante et ses disques.",
  },
  challenges: {
    title: "Défis, clubs et classements",
    intro: "Un peu de compétition amicale aide à revenir.",
    points: [
      "Défiez un ami sur une semaine de séances ou de séries.",
      "Rejoignez un club ou le groupe d'une salle avec un classement hebdomadaire.",
      "Relevez le défi du mois avec tout le monde.",
      "Les ligues vous opposent à des pratiquants de votre niveau, pour rester équitable.",
    ],
    dyk: "Les séries comptent en semaines, et un gel de série sauve une semaine où vous n'avez pas pu venir.",
  },
  "labs-camera": {
    title: "Labs : laissez la caméra compter vos répétitions",
    intro:
      "Les Labs sont des expériences qui pourraient devenir des fonctions. Pour commencer : compter les répétitions sans toucher au téléphone.",
    points: [
      "Posez votre téléphone et la caméra compte vos répétitions, avec le squelette dessiné sur l'image.",
      "Séries mains libres : la série s'enregistre seule quelques secondes après votre dernière répétition.",
      "Rien de la caméra ne quitte votre téléphone.",
      "Activez chaque expérience dans Réglages › Labs.",
    ],
    dyk: "Réglages › Envoyer un avis arrive directement à l'équipe, avec ce qu'il nous faut pour corriger un bogue.",
  },
  "calculators-body": {
    title: "Des calculateurs pour l'alimentation et le corps",
    intro: "Manger selon votre objectif commence par vos chiffres.",
    points: [
      "Dépense quotidienne : vos calories du jour à partir de votre poids, de vos données et de vos vrais jours d'entraînement.",
      "Macros : protéines, glucides et lipides pour votre objectif.",
      "Masse grasse et FFMI à partir de vos mensurations.",
      "Un minuteur d'intervalles pour le cardio et le conditionnement.",
    ],
    dyk: "Le niveau d'activité de la dépense quotidienne vient de votre entraînement réel, pas d'une estimation.",
  },
  "coach-directory": {
    title: "Faites-vous trouver par de nouveaux clients",
    intro: "De nouveaux clients regardent déjà la page de votre salle.",
    points: [
      "Inscrivez-vous dans les salles où vous entraînez des clients, avec une ligne sur vous.",
      "Vous apparaissez sur la page de cette salle et dans l'annuaire des coachs de sa ville sur le site.",
      "Un bouton permet à de nouveaux clients de commencer avec vous.",
      "Dans une salle officielle, le gérant valide d'abord les coachs ; seuls les adultes sont listés.",
    ],
    dyk: "Votre fiche dans l'annuaire est une page publique que l'on peut trouver en cherchant.",
  },
  food: {
    title: "Des notes du coach depuis votre app de nutrition",
    intro: "Pas de saisie des repas dans Liftsmith, et vous n'en avez pas besoin : votre app de nutrition a déjà les chiffres.",
    points: [
      "Calories, protéines, glucides et lipides nous arrivent via l'app santé de votre téléphone.",
      "Des notes comme « protéines insuffisantes trois jours de suite », selon des objectifs adaptés au vôtre.",
      "Deux semaines de repas et de pesées mesurent vos vraies calories d'entretien.",
      "Saisir seulement les protéines suffit.",
    ],
    dyk: "Les mêmes objectifs alimentent Outils › Macros, donc les chiffres concordent toujours.",
  },
  "why-pro": {
    title: "Ce qu'ajoute Pro",
    intro: "Pro est pour ceux qui veulent que l'app les coache chaque jour. Voici tout ce qu'il ajoute, et ce qui reste gratuit.",
    points: [
      "Plans adaptatifs quotidiens et programmes divisés, blocs d'entraînement, carte de récupération et statistiques avancées.",
      "Le sommeil et la VFC qui orientent le choix du jour, le détective des plateaux et le planificateur d'objectifs.",
      "Les Labs, les connexions cloud et le coaching jusqu'à 3 clients.",
      "Gratuit, vous gardez le journal, tous les programmes, Health Connect et Santé d'Apple, les notes du coach et chaque explication.",
    ],
    dyk: "Invitez un ami et vous recevez tous les deux un mois de Pro une fois qu'il a terminé trois séances.",
  },
  history: {
    title: "Votre historique, corrigé et réutilisé",
    intro: "L'historique n'est pas qu'un registre. Corrigez-le, complétez-le et refaites-le.",
    points: [
      "Un calendrier mensuel des séances passées, chaque jour nommé.",
      "Modifiez une série, ajoutez une note ou nommez une séance.",
      "Téléphone oublié ? Enregistrez une séance passée et elle compte.",
      "Refaites n'importe quelle séance avec les charges du jour.",
      "Supprimé une séance par erreur ? Annuler la ramène, et toutes les stats suivent.",
    ],
    dyk: "Chaque exercice a sa propre page avec tout son historique.",
  },
  "dyk-yours": {
    title: "Le saviez-vous ? Une app à votre façon",
    intro: "De petites choses qui rendent l'app vraiment vôtre.",
    points: [
      "Choisissez une autre langue que celle du téléphone : il y en a dix.",
      "Kilos ou livres pour chaque salle, et disques bumper si elle en a : tous les grands disques ont alors la même taille.",
      "La citation du jour sur Aujourd'hui peut être désactivée.",
      "Refaites la configuration depuis Réglages si votre objectif, votre niveau ou votre salle a changé.",
      "La variété des exercices règle la fréquence à laquelle le plan change d'exercices.",
    ],
    dyk: "Sombre, clair ou comme le téléphone se règle dans Réglages › Apparence.",
  },
  cardio: {
    title: "Le cardio, dans la séance",
    intro: "Musculation et cardio en une seule séance, sans jongler entre les apps.",
    points: [
      "Le cardio peut suivre la musculation, avec la machine et les minutes choisies d'un geste.",
      "Les séries de cardio enregistrent le temps et la distance, et le travail chronométré a un minuteur.",
      "Pour une journée cardio et étirements, désactivez la musculation.",
      "Labs (Pro) : vélos, rameurs et tapis Bluetooth remplissent le temps, la distance et la puissance.",
    ],
    dyk: "Gainages, portés et suspensions ont un minuteur qui tourne sur l'écran verrouillé et sur votre montre.",
  },
  "more-programs": {
    title: "Plus de programmes : vagues, niveaux et poids du corps",
    intro: "Au-delà des programmes débutants, il y a plus encore.",
    points: [
      "Vagues sur maximum d'entraînement : la vague classique de quatre semaines avec une série maximale chaque jour.",
      "Progression par niveaux : travail lourd, moyen et léger pour chaque exercice.",
      "Compétences au poids du corps : des progressions de votre première pompe à des mouvements plus durs.",
      "Corps entier aux haltères pour les salles à domicile.",
    ],
    dyk: "Les charges d'un programme viennent de votre historique : changer ne vous fait pas repartir de la barre à vide.",
  },
  "gym-pages": {
    title: "Ce que disent les pages des salles",
    intro: "Avant d'y aller, sachez ce qu'il y a.",
    points: [
      "Services : douches, parking, accès 24 h/24, espace femmes et plus.",
      "Tarifs à la journée, à la semaine et abonnement.",
      "Annonces de la salle : horaires des fêtes, nouveau matériel.",
      "Signalez un matériel en panne, et le plan de tout le monde le contourne jusqu'à sa réparation.",
      "Une erreur sur la page d’une salle, ou elle a fermé ou apparaît deux fois ? Signalez-le depuis la page et notre équipe corrige.",
    ],
    dyk: "Les membres du club d'une salle officielle reçoivent une notification quand la salle publie des nouvelles.",
  },
  "coach-plans": {
    title: "Des offres coach pour une clientèle qui grandit",
    intro: "Plus de clients ne doit pas vouloir dire moins d'outils.",
    points: [
      "Pro couvre jusqu'à 3 clients.",
      "Coach couvre 25 clients, pour $19.99 par mois ou $199.99 par an.",
      "Coach Plus n'a pas de limite fixe, pour $39.99 par mois ou $399.99 par an.",
      "Tous les outils de coaching dans chaque offre, vos clients s'entraînent gratuitement et avec Coach et Coach Plus, Liftsmith ne prend rien sur ce qu'ils vous paient (2 % avec Pro).",
    ],
    dyk: "Dépasser votre limite ne délie jamais un client.",
  },
  stats: {
    title: "Des statistiques qui disent quoi faire",
    intro: "Les chiffres ne comptent que s'ils changent ce que vous faites ensuite.",
    points: [
      "Chaque exercice montre vos séries, le total soulevé et le maximum estimé.",
      "Comparez-vous à des pratiquants entraînés de votre poids, âge et sexe.",
      "Pro : graphiques d'une semaine à tout l'historique (touchez une séance pour voir son chiffre, records marqués), séries hebdomadaires par muscle face à l'objectif et tendances du maximum sur une répétition.",
      "Les standards de force du site viennent de vrais pratiquants qui choisissent d'y contribuer.",
    ],
    dyk: "« Compter mes charges » dans Réglages › Vos données et confidentialité décide si les vôtres aident à bâtir ces standards.",
  },
  "labs-coach": {
    title: "Labs : la caméra comme coach",
    intro: "Une fois le comptage par caméra activé, elle peut faire plus.",
    points: [
      "Vitesse de barre : à quelle vitesse la barre monte, et quand elle a assez ralenti pour s'arrêter.",
      "Contrôle technique : squats au-dessus de la parallèle, répétitions écourtées et inclinaison d'un côté.",
      "Relecture de la trajectoire : une répétition avec le trajet de la barre dessiné et une consigne.",
      "Le maximum du jour à partir de l'échauffement : un ajustement de votre première charge de travail.",
      "Vitesse au poignet : pas de caméra ? Ta montre mesure la vitesse de chaque répétition, vibre quand il est temps d'arrêter et nourrit le max du jour.",
    ],
    dyk: "Une expérience qui en demande une autre n'apparaît que lorsque celle-ci est activée.",
  },
  "health-twin": {
    title: "Votre jumeau santé et votre âge de forme",
    intro: "La force n'est qu'une partie de la forme. Voici le reste.",
    points: [
      "Sommeil, VFC, fréquence cardiaque au repos, pas et fréquence respiratoire au même endroit, avec votre tendance.",
      "Un âge de forme calculé à partir de votre VO₂ max.",
      "Tests de forme : suspension à la barre, équilibre sur une jambe et levers de chaise en 30 secondes, chacun avec minuteur et plage habituelle.",
      "Ce qui aide, et un objectif pour chacun.",
    ],
    dyk: "Le « i » à côté de chaque test explique ce qu'il mesure.",
  },
  "outside-app": {
    title: "Liftsmith en dehors de l'app",
    intro: "Commencez plus vite, sans rien ouvrir.",
    points: [
      "Widget d'écran d'accueil : le choix du jour, votre objectif de la semaine, une note du coach et Démarrer ou Enregistrer la série.",
      "Une vignette dans les réglages rapides d'Android ; le centre de contrôle et Siri sur iPhone.",
      "Vos jours d'entraînement dans votre agenda.",
      "Des rappels discrets les jours d'entraînement, 30 minutes avant votre heure habituelle.",
      "Un nombre sur l'icône de l'app pour les messages, j'aime et demandes d'abonnement en attente.",
    ],
    dyk: "Enregistrer la série et +30 s sur l'écran verrouillé fonctionnent même app fermée.",
  },
  "dyk-privacy": {
    title: "Le saviez-vous ? Vos réglages de confidentialité",
    intro: "C'est vous qui décidez de ce qui quitte votre téléphone.",
    points: [
      "Statistiques d'utilisation : usage anonyme de l'app, un interrupteur.",
      "Compter mes charges : si vos charges aident à bâtir les standards de force publics. Vos chiffres ne sont jamais affichés.",
      "Qui voit chaque séance dans Amis, réglé séance par séance.",
      "Votre coach ne voit que ce que vous activez, type par type.",
      "Les photos de progrès ne quittent jamais votre téléphone.",
    ],
    dyk: "Effacer cet appareil, dans Réglages › Vos données et confidentialité, supprime tout ce qui y est stocké.",
  },
  invite: {
    title: "Invitez des amis, et Pro pour vous deux",
    intro: "S'entraîner ensemble vaut mieux que seul, et ça vous offre Pro à tous les deux.",
    points: [
      "Un seul lien d'invitation, depuis Amis, la fin d'une séance ou n'importe quelle carte à partager.",
      "Un ami qui s'inscrit avec ce lien vous suit en retour.",
      "Après sa troisième séance, vous recevez tous les deux un mois de Pro.",
      "Vos invitations montre où en est chaque ami.",
    ],
    dyk: "Les cartes à partager ont un interrupteur « Ajouter mon lien d'invitation ».",
  },
  splits: {
    title: "Programmes divisés adaptatifs",
    intro: "Vous aimez les programmes divisés ? Gardez le vôtre, et laissez quand même le plan s'adapter.",
    points: [
      "Poussée, tirage, jambes, ou haut et bas du corps.",
      "Chaque jour s'ajuste toujours à votre récupération et à vos séries de la semaine.",
      "Les exercices varient au sein de la division.",
      "Changez dans Réglages › Entraînement.",
    ],
    dyk: "Le nombre de jours par semaine et les jours d'entraînement sont dans Réglages › Entraînement › Planning.",
  },
  "set-types": {
    title: "Séries dégressives, rest-pause et plus",
    intro: "Pour les jours où vous voulez aller au-delà des séries prévues.",
    points: [
      "Ajoutez une série dégressive ou une série rest-pause entre deux séries.",
      "Réglez repos, répétitions et séries pour un seul exercice.",
      "Les gainages chronométrés ont un minuteur.",
      "Les haltères par main et les exercices de chaque côté sont clairement indiqués.",
    ],
    dyk: "« Repos, répétitions et séries pour un exercice » est dans Préférences d'entraînement.",
  },
  "find-coach": {
    title: "S'entraîner avec un coach, gratuitement",
    intro: "Vous travaillez avec un coach ou un préparateur ? Être son client dans Liftsmith ne coûte rien.",
    points: [
      "Votre coach assigne des routines ; vous les faites avec le journal de l'app.",
      "Écrivez-lui d'un geste, répondez à ses bilans et réservez des séances.",
      "Vous choisissez ce qu'il voit : chaque type de données a son propre interrupteur.",
      "Trouvez des coachs dans votre salle, sur sa page et dans l'annuaire des coachs.",
    ],
    dyk: "Les photos et les salles ne sont jamais transmises à un coach.",
  },
  "labs-hands-off": {
    title: "Labs : enregistrer des séries sans toucher l'écran",
    intro: "Mains pleines de magnésie, gants, téléphone à l'autre bout de la salle. Enregistrez quand même.",
    points: [
      "Voix : dites « 100 pour 8 » ou « trop facile », reconnu sur votre téléphone.",
      "Le bouton de volume du téléphone ou des écouteurs enregistre la série.",
      "Votre montre, ou les capteurs de mouvement du téléphone, peuvent compter les répétitions.",
      "Séries mains libres avec la montre : lance ta série suivante et la montre arrête le repos, la compte et l'enregistre seule.",
      "Le coach de tempo compte la descente, la pause et la montée de chaque répétition.",
    ],
    dyk: "Pour l'enregistrement vocal, aucun son ne quitte jamais votre téléphone.",
  },
  rest: {
    title: "Faites compter le repos",
    intro: "Le repos fait partie de la séance. Profitez-en.",
    points: [
      "Respiration carrée sur l'écran de repos, avec des modèles ou votre propre rythme.",
      "Le coach vocal parle, pour que vous ne regardiez pas le téléphone.",
      "Commandes de musique sur Aujourd'hui et pendant la séance.",
      "Le mode fantôme affiche les séries de votre dernière séance sur le minuteur de repos.",
    ],
    dyk: "Le jeu de calcul des disques peut remplir l'écran de repos (Réglages › Pendant la séance › Entre les séries).",
  },
  "goal-planner": {
    title: "Le planificateur d'objectifs",
    intro: "Envie d'un meilleur développé couché ? Sachez quand, et comment.",
    points: [
      "Choisissez un exercice et un objectif.",
      "Obtenez une date réaliste d'après votre propre progression.",
      "Voyez le chemin, étape par étape.",
      "Il vous suit au fil du temps.",
    ],
    dyk: "Un exercice en hausse de 5 % en six semaines devient une note du coach « ce qui marche ».",
  },
  "dyk-fun": {
    title: "Le saviez-vous ? Le côté ludique",
    intro: "Tout n'a pas à être sérieux.",
    points: [
      "Cinq touches rapides sur n'importe quelle figure 3D.",
      "Sept touches rapides sur le logo en bas des Réglages affichent votre total de toujours dans d'autres unités.",
      "Quelques charges cachent une blague, à vous de les trouver.",
      "Thèmes, couleurs d'accent et icônes d'app gagnés vous attendent dans le casier des Trophées.",
    ],
    dyk: "Les quêtes de la semaine dans Trophées rapportent de l'XP en plus.",
  },
  profile: {
    title: "Votre profil, vos règles",
    intro: "Montrez ce que vous voulez et gardez le reste privé.",
    points: [
      "Une page publique facultative avec vos meilleures charges et séances.",
      "Une phrase d'accroche, et votre salle habituelle choisie dans le localisateur.",
      "Bloquer, masquer et signaler en un geste ; chaque signalement est examiné.",
      "Choisissez qui voit chaque séance.",
    ],
    dyk: "Les moins de 18 ans n'ont jamais de page publique.",
  },
  "labs-gear": {
    title: "Labs : le matériel connecté",
    intro: "Les gadgets de la salle, qui travaillent ensemble.",
    points: [
      "Sonos : lecture, pause et morceau suivant, avec un volume pour les séries et un autre pour le repos.",
      "Les machines Bluetooth de la salle remplissent les séries de cardio.",
      "Une balance connectée Bluetooth remplit une pesée.",
      "Le minuteur de repos cardiaque termine le repos quand vous avez récupéré.",
    ],
    dyk: "Certaines expériences n'apparaissent que dans les apps Android et iPhone, car elles ont besoin du matériel du téléphone.",
  },
  celebrate: {
    title: "Célébrez le travail",
    intro: "S'entraîner, c'est dur. Marquez les victoires.",
    points: [
      "Un récap mensuel, prêt à partager.",
      "Votre anniversaire d'entraînement met le premier jour à côté d'aujourd'hui.",
      "Des cartes à partager pour les séances, les records et les étapes.",
      "Un nouveau record brille en or et peut être partagé depuis l'écran de repos.",
    ],
    dyk: "Les liens partagés affichent un aperçu dans les messageries et les réseaux sociaux.",
  },
  "make-it-yours": {
    title: "Faites-en la vôtre",
    intro: "Votre app, votre style.",
    points: [
      "Sombre, clair ou comme le téléphone.",
      "Gagnez des thèmes et des couleurs d'accent grâce à vos succès.",
      "Sur les téléphones, une icône d'app aux couleurs de votre thème.",
      "Choisissez une apparence pour le mannequin 3D : Cyan classique, Peau hybride et onze autres à débloquer avec vos badges.",
      "Dix langues, différentes de celle du téléphone si vous voulez.",
    ],
    dyk: "Avec l'apparence claire, un thème ne change que la couleur d'accent.",
  },
  accessibility: {
    title: "Confortable pour tout le monde",
    intro: "Chaque pratiquant doit pouvoir l'utiliser facilement.",
    points: [
      "Texte jusqu'à 150 %, ou comme le téléphone.",
      "Couleurs adaptées au daltonisme et contraste renforcé.",
      "Commandes à une main sous votre pouce.",
      "Grands chiffres pendant la série, lisibles à bout de bras.",
    ],
    dyk: "Le mode sobre coupe animations et confettis d'un seul interrupteur.",
  },
  desktop: {
    title: "Liftsmith sur votre ordinateur",
    intro: "Planifiez, analysez et créez sur grand écran.",
    points: [
      "Ouvrez l'app Web pour avoir une barre latérale, des pages larges et des fenêtres.",
      "Raccourcis clavier pendant la séance (L enregistre la série).",
      "Un éditeur de routines large, en glisser-déposer.",
      "Tout se synchronise avec votre téléphone une fois connecté.",
    ],
    dyk: "Enregistrez une séance passée sur le Web et retrouvez-la sur votre téléphone.",
  },
  "your-data": {
    title: "Vos données, sous votre contrôle",
    intro: "Où vivent vos données, et ce que vous pouvez en faire.",
    points: [
      "L'app fonctionne hors ligne et se synchronise en arrière-plan.",
      "Enregistrez un fichier de sauvegarde ou exportez un tableur quand vous voulez.",
      "Des interrupteurs pour les statistiques d'utilisation et les standards de force.",
      "Effacez cet appareil, ou déconnectez-vous pour le vider.",
    ],
    dyk: "La sauvegarde cloud du téléphone ne copie jamais les données de Liftsmith ; votre compte et vos fichiers de sauvegarde, si.",
  },
  "dyk-help": {
    title: "Le saviez-vous ? L'aide est à un geste",
    intro: "Quand quelque chose est flou ou ne marche pas, voici où regarder.",
    points: [
      "Le « i » à côté de chaque terme d'entraînement l'explique simplement.",
      "Pourquoi ? sous un objectif montre la règle qui l'a fixé.",
      "Envoyez un avis ou signalez un bogue depuis Réglages ; il arrive à l'équipe avec ce qu'il faut pour le corriger.",
      "La page Fonctionnalités du site liste tout ce que fait l'app, et les nouveautés.",
      "Un réglage introuvable ? Tapez un mot dans la recherche en haut des Réglages et vous y êtes.",
    ],
    dyk: "Sur les apps téléphone, Réglages › Version peut chercher des mises à jour et en installer une quand elle est prête.",
  },
  "body-3d": {
    title: "Votre corps en 3D",
    intro: "Les figures de l'app peuvent vous ressembler.",
    points: [
      "Façonner la figure comme moi la construit à partir de votre taille, poids, masse grasse et mensurations.",
      "Elle indique ce qui manque, avec un bouton pour l'ajouter.",
      "Pro : la carte de récupération s'illumine sur cette figure.",
      "L'économiseur de batterie dessine les figures plus légèrement sur les téléphones anciens.",
    ],
    dyk: "Façonner la figure comme moi se trouve dans Corps › Santé.",
  },
  travel: {
    title: "S'entraîner en déplacement",
    intro: "Voyages, vacances et visites en famille n'ont pas à casser votre série.",
    points: [
      "Ajoutez un hôtel ou la salle d'un ami depuis le localisateur, ou créez une mini-salle en une minute : une paire d'haltères suffit.",
      "Sur les téléphones, la bonne salle est choisie à votre arrivée, et le plan s'adapte à ce qu'il y a.",
      "Pas de salle du tout ? Le poids du corps et le corps entier aux haltères voyagent bien, et 20 minutes comptent quand même.",
      "Un gel de série couvre la semaine où vous ne pouvez vraiment pas vous entraîner.",
      "De retour après une pause ? Aujourd'hui te dit qu'on repart de zéro, et ta première semaine est plus douce d'elle-même : une série de moins, 2+ répétitions en réserve et des charges qui remontent.",
    ],
    dyk: "Les jours d'étirements de 10 minutes ou plus gardent aussi votre série.",
  },
  anniversary: {
    title: "Votre anniversaire d'entraînement",
    intro: "Chaque année, le jour de votre première séance, l'app regarde en arrière avec vous.",
    points: [
      "Aujourd'hui met le premier jour à côté d'aujourd'hui : séances, séries et total soulevé.",
      "Elle nomme l'exercice qui a le plus progressé.",
      "Une carte à partager l'accompagne.",
      "Elle reste une semaine, pour que vous ne la manquiez pas.",
    ],
    dyk: "Sept touches rapides sur le logo en bas des Réglages affichent votre total de toujours en éléphants.",
  },
  "whats-new": {
    title: "Les nouveautés de Liftsmith",
    intro: "L'app évolue sans cesse. Voici comment suivre, et comment l'orienter.",
    points: [
      "La page Fonctionnalités du site liste chaque fonction, les plus récentes en tête.",
      "Réglages › Aide affiche votre version, et Nouveautés, juste à côté, liste ce qui est nouveau, mieux ou corrigé.",
      "Chaque nouvelle fonction a son propre e-mail de conseil : vous en entendez parler une fois, ici.",
      "Les Labs accueillent les nouvelles idées en premier.",
      "Envoyez un avis depuis Réglages pour nous dire quoi créer ensuite.",
    ],
    dyk: "Les mises à jour arrivent toutes seules ; l'app vous prévient quand l'une est prête.",
  },
  "coach-dock": {
    title: "Le chat avec vos clients devient une messagerie",
    intro:
      "Sur ordinateur, tous les chats se rangent dans un dock en bas à droite : vos clients sont à un clic, sur n'importe quelle page.",
    points: [
      "Jusqu'à deux fenêtres de chat à côté de la liste, chacune se replie sur son nom.",
      "Un son et un compteur dans l'onglet du navigateur quand un client écrit.",
      "Choisissez un statut : avec un client, à l'entraînement, absent, ne pas déranger, en vacances ou apparaître hors ligne ; en ligne s'affiche tout seul.",
      "Voyez quand un client écrit et quand il a vu votre message, et envoyez emojis et autocollants de salle.",
    ],
    dyk: "En Ne pas déranger ou en vacances, les notifications du chat attendent votre retour.",
  },
  "coach-reviews": {
    title: "Les avis de vos clients",
    intro: "Les clients qui se sont entraînés avec vous peuvent maintenant vous noter, et les nouveaux clients le voient.",
    points: [
      "Un client peut laisser des étoiles et un court avis après quatre semaines ou deux séances avec vous.",
      "Votre note s'affiche sur votre invitation et dans l'annuaire des coachs dès trois avis.",
      "À côté : combien de vos clients se sont entraînés ces deux dernières semaines.",
      "Répondez une fois à chaque avis depuis Coaching › Réglages, et signalez ceux qui enfreignent les règles.",
    ],
    dyk: "Seuls les adultes peuvent laisser un avis, et un client mécontent ne peut pas couler un nouveau coach : rien ne s'affiche avant trois avis.",
  },
  widgets: {
    title: "Deux nouveaux widgets d’écran d’accueil",
    intro:
      "À côté du widget Aujourd’hui, deux autres répondent d’un coup d’œil : suis-je dans les temps cette semaine, et qu’est-ce qui est prêt à travailler ?",
    points: [
      "Cette semaine : les jours entraînés, ceux prévus, votre série et combien de jours encore pour la garder.",
      "Récupération : les zones du corps prêtes à travailler et quand les autres le seront.",
      "Récupération se met à jour toute seule pendant que les muscles récupèrent, même appli fermée, sans vider la batterie.",
      "Chacun a Commencer, la séance du jour est donc à un toucher.",
    ],
    dyk: "Touchez le widget Récupération pour ouvrir la carte de récupération dans l’appli.",
  },
  "coach-programs": {
    title: "Partagez et vendez vos programmes",
    intro: "Faites des programmes que vous donnez encore et encore quelque chose que tout le monde peut suivre, gratuit ou payant.",
    points: [
      "Dans Coaching › Programmes, placez vos routines sur les jours d'une semaine avec des repos entre elles (Organiser automatiquement le fait pour vous), vérifiez le mois, puis ajoutez un nom, un niveau, un objectif et le nombre de semaines.",
      "Laissez le prix vide pour un programme gratuit, ou fixez-en un une fois les paiements Stripe activés. Les programmes payants s'achètent sur le site, et l'argent va sur votre compte Stripe.",
      "Partagez son lien partout. Ceux qui l'ont le gardent, même après l'avoir retiré de la liste.",
      "Chaque programme publié a sa propre page sur le site, et les personnes qui l'ont depuis deux semaines peuvent le noter.",
      "Faites-le en phases : des semaines de Construction, une semaine de Décharge avec moins de séries, plus légères (ajoutée en un toucher), et un Pic, et fixez les répétitions d'un exercice (par exemple 8 à 12) ou laissez-les sur Auto.",
    ],
    dyk: "Un programme ne contient pas de charges : la progression de chaque sportif les choisit, alors un même programme convient aux débutants comme aux confirmés. Activez Faire les jours dans l'ordre et chacun fera le jour suivant dès qu'il s'entraîne.",
  },
  "screenshot-share": {
    title: "Une capture d’écran, une carte à partager",
    intro:
      "Faites une capture d’écran de Liftsmith et une feuille de cartes d’entraînement s’ouvre, prête à partager avec votre lien d’invitation.",
    points: [
      "Choisissez le dernier mois, trois mois, six mois, l’année ou depuis le début.",
      "Faites défiler les totaux, la répartition de vos séries et vos meilleures charges.",
      "Touchez l’œil pour masquer tous les poids.",
      "Pas aujourd’hui ? Glissez-la vers le bas, ou désactivez-la dans Réglages › Vos données et confidentialité.",
      "Sans capture : Partager mon entraînement, sur Progrès, ouvre les mêmes cartes.",
    ],
    dyk: "Chaque lien que vous partagez, des routines aux salles, porte désormais votre invitation, dans un lien qui dit invite.",
  },
  "form-cues": {
    title: "Erreurs fréquentes et leurs corrections",
    intro:
      "Chaque exercice et chaque étirement liste désormais ses deux ou trois erreurs techniques les plus fréquentes, juste à côté de la silhouette 3D.",
    points: [
      "Chacune dit à quoi elle ressemble, quoi faire à la place et pourquoi c'est important.",
      "Vous les trouverez dans Comment le faire pendant la séance, sur la page de chaque exercice et sur chaque étirement.",
      "Entre les séries, le minuteur de repos en montre une pour la prochaine série, différente à chaque fois.",
      "Elles font partie de l'app : elles fonctionnent sans réseau, dans toutes les langues.",
    ],
    dyk: "Vous préférez ne pas les voir pendant le repos ? Désactivez Points techniques pendant le repos dans Réglages › Séance.",
  },
  "auto-supersets": {
    title: "Des supersets, faits pour toi",
    intro: "Tes séances adaptatives peuvent maintenant regrouper les exercices en supersets pour toi, avec un seul interrupteur.",
    points: [
      "Active Regrouper les exercices en supersets dans Réglages › Entraînement › Séances adaptatives.",
      "Les exercices qui ne sollicitent pas les mêmes muscles s'enchaînent, comme un développé et un rowing, donc chacun récupère pendant l'autre.",
      "Le repos après chaque tour est plus court, et le temps gagné ajoute de l'entraînement dans la durée que tu choisis.",
      "Les squats et soulevés de terre lourds restent seuls, et tu peux séparer une paire dans Aujourd'hui.",
    ],
    dyk: "La même section a un interrupteur Séries d'échauffement, pour les jours où tu préfères t'échauffer à ta façon.",
  },
  "club-chat": {
    title: "Ton club, entre les séances",
    intro:
      "Les clubs ont maintenant une discussion et des séances en groupe, pour que les gens avec qui tu t’entraînes puissent parler et se retrouver.",
    points: [
      "Ouvre Amis › Clubs, choisis un club et touche Discussion pour écrire à tout le monde.",
      "Propose une séance en groupe avec un nom, un jour et une heure, et les membres touchent Je viens.",
      "Chaque participant reçoit un rappel une heure avant.",
      "Publie ta séance après coup : tu apparais comme entraîné, et les amis qui étaient là sont identifiés.",
    ],
    dyk: "Me prévenir, dans la discussion de chaque club, coupe ses notifications, et une discussion en envoie au plus une par heure.",
  },
  community: {
    title: "Votez pour ce qu'on construit ensuite",
    intro: "Liftsmith a maintenant sa communauté : proposez des idées, votez pour celles que vous voulez et signalez des bugs.",
    points: [
      "Ouvrez Réglages › Aide › Communauté.",
      "Touchez la flèche à côté d'une idée pour voter. Les plus demandées montent en tête.",
      "Signalez un bug avec une capture que seuls vous et l'équipe voyez.",
      "Chaque publication montre où elle en est, d'En cours d'examen à Livrée, et vous êtes prévenu quand une idée pour laquelle vous avez voté sort.",
    ],
    dyk: "La feuille de route et le journal des modifications sont aussi sur le site, à getliftsmith.com/community.",
  },
  "coach-checkin-trends": {
    title: "Bilans avec poids, photos et tendances",
    intro: "Vos formulaires de bilan peuvent maintenant demander le poids et des photos, et montrer comment évolue chaque réponse.",
    points: [
      "Ajoutez une question Poids : elle part de la dernière pesée du client et enregistre la nouvelle dans son suivi.",
      "Ajoutez jusqu'à trois questions Photo, de face et de profil par exemple. Vous seul les voyez.",
      "Envoyez un formulaire chaque semaine, toutes les 2 semaines ou toutes les 4 semaines.",
      "Le rapport de chaque client montre la tendance de chaque note, nombre et poids, et signale une note qui baisse.",
    ],
    dyk: "Partez du nouveau modèle Bilan de progrès dans Coaching › Bilans. On ne demande jamais de photo aux moins de 18 ans.",
  },
  "coach-form-videos": {
    title: "Vidéos de technique avec notes dans la vidéo",
    intro: "Vos clients peuvent maintenant filmer une série dans l'app et vous l'envoyer, et vous répondez directement sur la vidéo.",
    points: [
      "Ils touchent Envoyer une vidéo de technique dans Coaching, choisissent l'exercice et disent quoi vérifier. L'app leur laisse cinq secondes pour se placer et filme jusqu'à une minute.",
      "Vous recevez une notification. Passez la vidéo à demi ou quart de vitesse, mettez en pause là où c'est important et ajoutez une note épinglée à cette seconde.",
      "Ils touchent une note pour aller à ce moment et peuvent répondre avec leur propre note.",
      "Les vidéos restent privées entre vous deux et sont supprimées si l'un de vous met fin au coaching.",
    ],
    dyk: "Les clients de moins de 18 ans ne peuvent pas envoyer de vidéos de technique. L'envoi est gratuit pour les clients.",
  },
  seasons: {
    title: "Les saisons d'entraînement commencent lundi",
    intro: "La saison 1, Braise, commence lundi : dix semaines, un parcours de 20 paliers et des récompenses à gagner seulement cet hiver.",
    points: [
      "Vous progressez en atteignant votre propre objectif hebdomadaire. Les jours en plus ne rapportent rien : deux jours par semaine avancent aussi vite que cinq.",
      "Les paliers donnent des badges, un avatar, une couleur d'accent et le thème Braise avec son icône, propres à la saison et à vous pour toujours.",
      "Une semaine manquée ? La suivante où vous atteignez l'objectif double le bonus. La dernière semaine compte double.",
      "Chaque nouveau record a 1 chance sur 6 de faire tomber les disques rares de la saison.",
      "Après Braise viennent Tempête, Floraison, Solstice, Érable et Obsidienne, à la suite tout au long de 2027, chacune avec son style et ses défis.",
    ],
    dyk: "Vous préférez ne pas voir les saisons ? Désactivez Saisons d'entraînement dans Réglages › Apparence. Votre entraînement compte toujours.",
  },
  "gym-classes": {
    title: "Mettez l'horaire de vos cours sur la page de votre salle",
    intro: "Vos membres voient les cours de la semaine sur la page de votre salle, dans l'appli et sur le site.",
    points: [
      "Ajoutez chaque cours une fois : type, jours, heure de début et durée. Presque rien à taper.",
      "Ajoutez l'instructeur, la salle et une courte note, par exemple comment réserver.",
      "Fermé un jour férié ? Touchez la date et le cours s'affiche comme annulé ce jour-là.",
      "Les membres ajoutent le prochain cours à leur agenda d'un toucher.",
    ],
    dyk: "Les heures sont celles de votre salle : 18 h reste 18 h pour tout le monde. Les réservations restent chez vous.",
  },
  "physio-protocols": {
    title: "La rééducation par phases, guidée par la douleur",
    intro:
      "Chaque programme de rééducation a maintenant trois phases, de calmer la zone à la pleine utilisation, et une règle de douleur simple qui dit quand avancer.",
    points: [
      "Choisissez la phase de départ en l’assignant : Calmer et bouger, Gagner en force ou Retour à la pleine utilisation.",
      "Après six séances avec une douleur de 2 ou moins après les trois dernières, et pas de poussée le lendemain, le rapport du client indique qu’il est prêt pour la phase suivante.",
      "Une douleur de 5 ou plus après deux des trois dernières, ou une poussée le lendemain, indique de revenir d’une phase.",
      "Envoyez la phase suivante d’un geste. Elle remplace l’ancienne sur son téléphone, donc son historique continue.",
      "Vos clients notent la zone le lendemain de la rééducation, ce qui vous en dit souvent le plus.",
    ],
    dyk: "Activez Le laisser changer de phase seul et son appli proposera la phase suivante quand la règle le dit. Vous voyez toujours chaque changement.",
  },
  "gym-open-now": {
    title: "Trouvez une salle ouverte tout de suite",
    intro: "La recherche de salles proches indique maintenant celles qui sont ouvertes, et quand elles ferment ou rouvrent.",
    points: [
      "Ouvert affiche l'heure de fermeture, et Ferme bientôt passe à l'ambre la dernière heure.",
      "Les salles fermées disent quand elles ouvrent : plus tard, demain ou quel jour.",
      "Touchez Ouvert maintenant au-dessus de la liste pour masquer les salles fermées, sur la carte aussi.",
      "C'est calculé sur votre propre heure, pour les salles près de vous.",
    ],
    dyk: "Des horaires faux ? Signalez un problème sur sa page, ou revendiquez-la et corrigez-les.",
  },
  "outside-workouts": {
    title: "Tes courses et tes matchs comptent dans ta récupération",
    intro:
      "Active Compter les séances d'autres apps, et les séances de l'appli santé de ton téléphone ajustent ta carte de récupération et le plan de demain.",
    points: [
      "Courses, vélo, sports et cours arrivent à chaque ouverture de l'app.",
      "Chacun fatigue les muscles qu'il sollicite, d'autant plus qu'il a duré.",
      "Le plan de demain ménage les jambes fatiguées après une longue course ou un match.",
      "Ils ne comptent jamais comme des séances Liftsmith, et rien ne compte deux fois.",
    ],
    dyk: "C'est dans Réglages › Apps connectées, et la liste sous la carte de récupération dans Corps montre ce qui est compté.",
  },
  "routine-library": {
    title: "Trouvez une routine créée par quelqu'un d'autre",
    intro: "La nouvelle bibliothèque de routines rassemble celles que d'autres ont publiées, prêtes à enregistrer d'un geste.",
    points: [
      "Cherchez par mots, choisissez un objectif ou activez Adaptées à ma salle pour ne voir que celles que votre salle permet.",
      "Enregistrez-en une et elle rejoint vos routines, prête à lancer ou à modifier.",
      "Notez-la avec des étoiles une fois enregistrée. Les étoiles s'affichent à partir de trois notes.",
      "Publiez la vôtre depuis son éditeur, avec ou sans votre nom. Seuls les exercices et les séries sont partagés, jamais les charges ni les notes.",
    ],
    dyk: "Chaque routine publiée a sa propre page sur le site, à partager avec qui vous voulez.",
  },
  "team-session": {
    title: "Toute la séance de l'équipe sur une tablette",
    intro: "Les séances d'équipe mettent un entraînement pour toute votre équipe sur une seule tablette.",
    points: [
      "Lancez-en une depuis la carte de votre équipe dans Coaching et choisissez une routine.",
      "Chaque athlète touche son prénom et note ses séries, la charge reprenant là où il en était.",
      "Le tableau montre qui n'a pas encore noté de série, jamais une charge.",
      "À la fin, les séries de chacun sont enregistrées dans son propre compte.",
    ],
    dyk: "Pas de réseau dans la salle ? Les séries attendent sur la tablette et partent dès son retour.",
  },
  "gym-chains": {
    title: "Toutes les adresses de votre chaîne",
    intro: "Les salles d'une chaîne affichent maintenant son logo et un lien vers toutes ses adresses.",
    points: [
      "Sur la page d'une salle de chaîne, touchez Voir les adresses sous son nom.",
      "La liste commence par les salles les plus proches de votre dernière recherche.",
      "Touchez une adresse pour voir ses horaires et l'ajouter avec son équipement d'un toucher.",
      "Sur le web, chaque chaîne a sa propre page avec toutes ses adresses.",
    ],
    dyk: "Vous allez dans deux salles ? Ajoutez les deux et Liftsmith prévoit chaque séance avec l'équipement de celle où vous êtes.",
  },
  pregnancy: {
    title: "S’entraîner pendant la grossesse et après l’accouchement",
    intro: "Le mode grossesse et post-partum adapte chaque séance à la semaine, comme le mode blessure.",
    points: [
      "Activez-le dans Réglages › Corps et unités : choisissez enceinte ou j’ai eu mon bébé, puis les semaines avec le sélecteur.",
      "Les charges baissent au fil des semaines et chaque série s’arrête loin de l’échec.",
      "En fin de grossesse, rien sur le dos ni sur le ventre, pas de sauts ni de crunchs.",
      "Après l’accouchement, une reprise progressive d’environ 16 semaines, deux de plus après une césarienne.",
    ],
    dyk: "C’est gratuit, ça reste sur votre téléphone et chaque changement dit pourquoi sur Aujourd’hui.",
  },
  "gym-insights": {
    title: "Voyez comment les membres utilisent votre salle",
    intro: "La page de votre salle dans l'app montre comment on s'y entraîne, avec une prochaine étape.",
    points: [
      "Combien de sportifs s'y sont entraînés ces quatre dernières semaines, comparé aux quatre d'avant.",
      "Les heures pleines, avec le jour et l'heure les plus chargés, et votre heure la plus calme en semaine à annoncer aux membres.",
      "Le matériel le plus utilisé, et celui que personne n'a touché.",
      "Les problèmes de matériel ouverts passent en premier, car les programmes évitent ce matériel jusqu'à ce que vous touchiez Réparé.",
    ],
    dyk: "Ce sont des totaux seulement, d'après les sportifs qui comptent leurs visites, et ça démarre dès que cinq s'y sont entraînés. Vous ne voyez jamais qui.",
  },
  "rehab-self": {
    title: "Une routine douce quand quelque chose fait mal",
    intro:
      "Vous avez noté une blessure et vous n’avez pas de kiné ? Une courte routine au poids du corps vous attend, dans Blessures et dans une note du coach.",
    points: [
      "Elle s’affiche pour une blessure déjà notée, dès que rien d’autre ne couvre cette zone.",
      "Ouvrez-la depuis Blessures, ou depuis la note sur Aujourd’hui, et ajoutez-la d’un geste.",
      "C’est au poids du corps, assez court pour la maison, et elle peut accompagner votre entraînement.",
      "Elle ne dit jamais ce qui ne va pas ni ce qui va le régler. C’est un point de départ, pas un traitement.",
    ],
    dyk: "Un programme d’un kiné pour la même zone la remplace, donc on ne vous le demande pas deux fois.",
  },
  "rehab-shape": {
    title: "Réglez les répétitions, les secondes et une consigne",
    intro:
      "Une routine de rééducation peut maintenant porter exactement ce que vous voulez pour chaque exercice : les répétitions ou les secondes, et une courte consigne.",
    points: [
      "Dans l’éditeur de routines, augmentez les répétitions ou les secondes de chaque exercice. Laissez vide et l’appli choisit les répétitions.",
      "Les maintiens commencent en secondes, donc un exercice minuté reste en temps, pas en répétitions.",
      "Ajoutez une courte consigne sous l’exercice, la seule chose que vous voulez qu’ils retiennent.",
      "Les clients la suivent telle qu’elle est écrite. Un téléphone plus ancien ouvre encore la routine et laisse simplement la consigne de côté.",
    ],
    dyk: "Les questions sur la douleur, les fois par semaine et les trois phases fonctionnent comme avant.",
  },
  "campus-clubs": {
    title: "Pro pour un club qui continue de s’entraîner",
    intro: "Animez un club où les gens s’entraînent vraiment, et Pro est gratuit pour vous tant qu’ils tiennent le rythme.",
    points: [
      "Cinq membres ou plus, vous compris, terminent chacun une séance dans les 14 derniers jours.",
      "Un seul club doit y arriver. Deux clubs plus calmes ne s’additionnent pas.",
      "Un club que vous avez seulement rejoint ne compte pas. C’est vous qui devez l’avoir créé.",
      "Ça reste tant que le club s’entraîne, et ça s’arrête quand cette quinzaine se tait.",
    ],
    dyk: "Le club le dit sur sa page, et l’écran Pro dit que ça vient avec votre compte.",
  },
  "voice-amy": {
    title: "Amy annonce vos séries",
    intro: "Le coach vocal peut maintenant utiliser Amy, une voix anglaise claire intégrée à l’app, ou garder la synthèse du téléphone.",
    points: [
      "Activez le coach vocal dans Réglages › Entraînement, puis choisissez Voix du téléphone ou Amy.",
      "Amy est Pro et en anglais seulement. Elle reste hors ligne une fois l’app installée.",
      "Si Amy ne charge pas, les indications repassent automatiquement sur la voix du téléphone.",
      "La voix du téléphone peut choisir parmi celles listées par l’appareil, dans chaque langue de l’app.",
    ],
    dyk: "Le coach gratuit et les annonces de repos sur l’écran verrouillé utilisent encore la synthèse système quand il le faut.",
  },
  "coach-assign-program": {
    title: "Assignez un programme de saison à tout le groupe",
    intro:
      "Mettez Upper/Lower ou Push/Pull/Legs sur vos clients ou votre équipe scolaire pour N semaines — ils suivent une fois, Aujourd’hui lance le bon jour, et un calendrier montre qui a soulevé.",
    points: [
      "Dans Coaching › Programmes, partez d’Upper/Lower ou Push/Pull/Legs, réglez les jours, puis Assignation… clients ou équipe.",
      "Les athlètes reçoivent une notif et Suivre ce programme une fois. Leur progression choisit les charges.",
      "Un jour prévu, Aujourd’hui montre cet entraînement. Les jours sans séance restent au repos.",
      "Le calendrier du programme montre Fait et Pas encore. Les équipes scolaires : prénoms seulement, jamais de poids.",
      "Planifiez les entraînements et les jours de repos sur un calendrier mensuel. Les athlètes voient leur programme dans Aujourd’hui.",
    ],
    dyk: "Vous pouvez aussi assigner depuis la fiche d’équipe scolaire ou le rapport d’un client. Vous pouvez aussi modifier un jour pour un client depuis son rapport, et les modifications du programme atteignent toujours les autres jours.",
  },
  "my-team": {
    title: "Vos athlètes ont un tableau de bord Mon équipe",
    intro:
      "Les athlètes de votre équipe scolaire ouvrent maintenant Mon équipe : leur équipe, vous comme entraîneur, les programmes assignés, le chat d'équipe et une discussion avec vous, sur un seul écran.",
    points: [
      "Ajoutez depuis la carte de l'équipe les athlètes que vous entraînez déjà. Ils reçoivent une invitation et rejoignent d'un toucher.",
      "Les athlètes ne voient plus Programmes, Athlètes ni Configuration. Mon équipe ne montre que l'essentiel.",
      "Le chat d'équipe réunit toute l'équipe et vous. Vous pouvez supprimer n'importe quel message, et les athlètes apparaissent par leur prénom.",
      "Les programmes assignés sont sur Mon équipe avec Suivre, et le tableau de la semaine montre qui s'est entraîné.",
      "Les athlètes qui suivent un programme le voient sur Aujourd'hui avec la suite, et leur mois est dans Mon équipe.",
    ],
    dyk: "Les liens d'équipe fonctionnent maintenant même si l'athlète se connecte après les avoir ouverts, donc personne ne manque à la liste.",
  },
  "watch-today": {
    title: "La séance du jour sur votre cadran",
    intro: "Votre montre affiche maintenant ce qui vous attend aujourd’hui sans rien ouvrir : la séance, sa durée et votre forme.",
    points: [
      "Sur Wear OS, ajoutez la tuile Séance du jour ou une complication. Démarrer sur le téléphone ouvre la séance sur votre téléphone.",
      "Sur l’Apple Watch, ajoutez la complication Liftsmith. Un appui ouvre l’app de la montre avec le choix du jour.",
      "Sur Garmin, l’aperçu Liftsmith affiche la même ligne une fois l’app ouverte sur la montre.",
      "C’est le même choix et la même raison qu’Aujourd’hui sur votre téléphone, mis à jour quand votre programme change.",
    ],
    dyk: "Un programme d’hier ne s’affiche jamais comme celui du jour : après minuit, la montre attend le nouveau programme de votre téléphone.",
  },
  "watch-alone": {
    title: "Laissez votre téléphone au casier",
    intro:
      "Le plan du jour vous accompagne maintenant sur votre montre : entraînez-vous avec le poignet seul et tout est enregistré plus tard.",
    points: [
      "Quand aucune séance ne tourne sur votre téléphone, la montre affiche celle du jour avec Démarrer sur la montre (START sur Garmin).",
      "Noter la série, +30 s, la vibration de fin de repos et le choix de la charge et des répétitions fonctionnent au poignet, avec la fréquence cardiaque de la montre.",
      "Terminez quand vous avez fini. La montre garde la séance jusqu’à ce que votre téléphone soit de nouveau près, app ouverte ou non.",
      "Votre téléphone l’enregistre alors comme si vous l’aviez notée dessus : chaque série, vos records, les prochaines charges et Santé.",
      "Planches, chaises contre le mur et suspensions ont Lancer le minuteur au poignet, avec des vibrations à 3, 2, 1 et à mi-parcours, et la série se note toute seule quand le temps est écoulé.",
    ],
    dyk: "La planification reste sur le téléphone : Machine occupée et Modifier le plan attendent son retour.",
  },
  "gym-widgets": {
    title: "Votre salle sur votre propre site",
    intro:
      "L’horaire des cours, l’équipement et un badge Retrouvez-nous sur Liftsmith peuvent maintenant figurer sur votre site, toujours à jour.",
    points: [
      "Ouvrez votre salle dans l’app, touchez Gérer la page de la salle et trouvez Widgets pour votre site.",
      "Choisissez l’horaire, l’équipement ou le badge, une apparence claire ou sombre et l’une des dix langues, et voyez le rendu.",
      "Copiez le code et collez-le dans un bloc HTML ou d’intégration de votre site. Squarespace, Wix et WordPress en ont un.",
      "Changez un cours ou votre équipement dans l’app et le widget de votre site change aussi.",
    ],
    dyk: "Les widgets n’ont ni script, ni cookie, ni suivi, et chacun mène à la page de votre salle pour que les nouveaux membres l’ajoutent en un geste.",
  },
  "share-stats": {
    title: "Partagez les chiffres dont vous êtes le plus fier",
    intro: "Chaque max estimé, série la plus lourde et record personnel a maintenant un petit bouton de partage à côté.",
    points: [
      "Il est à côté de vos max et de vos nouveaux records dans Progrès, et sur la page de chaque exercice.",
      "Sur la page d’un exercice, chaque ligne du tableau des records en a un aussi, de votre série la plus lourde à votre meilleur sur 15 répétitions.",
      "Un toucher crée une carte avec ce chiffre, le logo Liftsmith et le site, au style de l’app.",
      "Publiez-la, envoyez-la ou enregistrez-la. Vous pouvez masquer les poids, et votre nom n’apparaît que si vous l’ajoutez.",
    ],
    dyk: "Votre lien d’invitation peut figurer sur la carte : un ami qui s’inscrit avec lui vous suit en retour.",
  },
  "workout-generator": {
    title: "Envoyez une séance à un ami, même sans l’application",
    intro: "Notre site a maintenant un générateur d’entraînement gratuit qui utilise le même moteur que votre écran Aujourd’hui.",
    points: [
      "Sur getliftsmith.com/tools/workout-generator, choisissez le matériel, les minutes et ce que vous voulez travailler : corps entier, un split ou une zone.",
      "Il écrit les séries, les répétitions, le repos et l’échauffement, et dit pourquoi chaque exercice est là.",
      "Chaque séance a son propre lien. Partagez-le avec un ami : le même lien donne toujours la même séance.",
      "Commencer dans l’application l’ouvre comme routine, prête à enregistrer ou à lancer, avec vos propres charges au fil des séries.",
    ],
    dyk: "Aujourd’hui fait cela pour vous chaque jour, en sachant aussi ce que vous avez soulevé la dernière fois et quels muscles récupèrent encore.",
  },
  "thirty-day": {
    title: "Un mouvement par jour pendant 30 jours",
    intro: "Douze défis de 30 jours sont arrivés, des squats et pompes au gainage et aux tractions, chacun sur trois niveaux.",
    points: [
      "Choisissez-en un dans Outils › Défis de 30 jours, puis Débutant, Intermédiaire ou Avancé.",
      "Aujourd’hui affiche le chiffre du jour avec un bouton Fait. Vous avez fait plus ou moins ? Changez-le d’abord avec − et +.",
      "Un jour sur quatre est un jour de repos, et un jour manqué vous attend : pas besoin de recommencer.",
      "Chaque défi a sa page sur notre site avec un calendrier à imprimer pour le frigo.",
    ],
    dyk: "Les jours de défi ne sont pas des séances : ils ne changent jamais votre programme, votre série ni votre objectif de la semaine.",
  },
  "printable-plans": {
    title: "Imprimez une séance sur une page",
    intro: "Chaque programme ou routine s'imprime maintenant sur une page, avec des cases à remplir et un code QR qui ramène à l'app.",
    points: [
      "Ouvrez une de vos routines et touchez Imprimer la routine. La feuille donne chaque exercice avec ses séries, répétitions et repos, et la charge prévue pour la prochaine fois.",
      "Notez ce que vous soulevez dans les quatre colonnes de séance, une par entraînement.",
      "Chaque page de programme du site a un PDF gratuit à télécharger, en dix langues.",
      "Le code QR de votre feuille ajoute la même routine à qui le scanne. Vos charges et vos notes restent chez vous.",
    ],
    dyk: "Sur le téléphone, la fenêtre d'impression peut aussi enregistrer la feuille en PDF, pratique pour l'envoyer à un ami.",
  },
  "lift-mastery": {
    title: "Des étoiles pour chaque exercice auquel vous revenez",
    intro:
      "Chaque exercice gagne désormais jusqu'à quatre étoiles de maîtrise grâce aux séries enregistrées, et elles débloquent du nouveau.",
    points: [
      "La première étoile arrive à 25 séries d'un exercice, puis à 100, 300 et 1 000. Chaque série de travail compte une fois.",
      "La page de l'exercice montre vos étoiles et les séries qui restent avant la suivante, et l'écran d'entraînement les affiche à côté du nom de l'exercice.",
      "Les étoiles et les séries de chaque famille de muscles débloquent des couleurs pour la figurine 3D.",
      "Les titres qui nomment votre exercice s'affichent sous votre nom sur votre profil Amis. Les records et les clubs de disques débloquent des cadres pour vos cartes.",
    ],
    dyk: "Rien de tout cela ne vient d'un coffre : chaque couleur, cadre et titre a un chemin sûr, les séries que vous enregistrez.",
  },
  "plan-my-week": {
    title: "Planifie ta semaine et entends-la en retour",
    intro: "Choisis les jours de cette semaine, une heure pour chacun et la salle, et tes rappels te répètent ton propre plan.",
    points: [
      "Sur Aujourd'hui, touche Planifier ma semaine. Il part de tes jours d'entraînement, ou du plan de la semaine dernière dès que tu en as un.",
      "Touche un jour pour l'ajouter, puis déplace son heure avec − et + par pas de 15 minutes. Avec plusieurs salles, choisis où.",
      "Un jour prévu, ton rappel arrive à l'heure choisie : « Ton plan : 07:30 à Iron Works », avec la semaine telle que tu l'as écrite.",
      "Aujourd'hui montre la semaine avec ce qui est fait, et Modifier rouvre le plan. Les plans de cette semaine et de la suivante sont gardés.",
    ],
    dyk: "Une semaine plus légère, c'est bien. Le plan ne fait que répéter ce que tu as choisi, et tu peux le modifier quand tu veux.",
  },
  "earn-week-back": {
    title: "Une semaine manquée ? Rattrapez-la",
    intro: "Une semaine sous votre objectif ne met plus forcément fin à votre série. Une séance de plus la semaine suivante la sauve.",
    points: [
      "Objectif hebdomadaire manqué ? La semaine suivante, entraînez-vous un jour de plus que votre objectif. La semaine manquée est rattrapée.",
      "La semaine rattrapée garde votre série sans l’allonger, pour un compte honnête.",
      "Aujourd’hui et Trophées indiquent combien de séances il faut, et le disent aussi quand ça ne rentre plus.",
      "Un gel passe toujours en premier, et vous pouvez rattraper une semaine une fois toutes les quatre semaines.",
    ],
    dyk: "Quand l’objectif de la semaine devient hors de portée, Aujourd’hui vous dit que la semaine prochaine peut encore la rattraper.",
  },
  "chat-gifs": {
    title: "Envoyez un GIF dans le chat",
    intro: "Le chat coach et le chat du club ont maintenant un tiroir de GIF via Giphy, pour réagir sans taper.",
    points: [
      "Dans le chat coach, ouvrez le bouton sourire et touchez GIF à côté d'Emoji et Autocollants.",
      "Dans le Chat d'un club, touchez le bouton image à côté de la zone de message.",
      "Cherchez ou choisissez un GIF tendance ; un toucher l'envoie. Seuls les GIF classés G ou PG apparaissent.",
      "Toute personne du fil peut en envoyer un — coachs, clients et membres du club.",
    ],
    dyk: "Les GIF sont stockés comme un message structuré, pas comme un lien, donc le filtre sans liens du chat du club tient toujours.",
  },

  "coach-voice-messages": {
    title: "Envoyez un message vocal à votre coach",
    intro: "Le chat coach a maintenant un micro à côté d'Envoyer : maintenez pour enregistrer, relâchez pour envoyer, jusqu'à une minute.",
    points: [
      "Ouvrez le chat avec votre coach ou un client et maintenez le bouton micro.",
      "Relâchez pour envoyer ; touchez Annuler pendant l'enregistrement pour l'abandonner.",
      "Touchez lecture sur une bulle vocale pour écouter. Les clips restent entre vous deux.",
      "Le chat du club et d'équipe restent du texte pour l'instant.",
    ],
    dyk: "Les clips vocaux utilisent le même stockage privé que les vidéos de forme, jamais un lien public.",
  },

  "keep-it-simple": {
    title: "Moins de jeu à l’écran ? Garder simple",
    intro: "Vous pouvez masquer XP, quêtes, ligue, caisses et saisons sur Aujourd’hui et Terminé sans perdre ce que vous avez gagné.",
    points: [
      "Activez Garder simple dans Réglages › Apparence.",
      "Aujourd’hui et Terminé montrent votre objectif de la semaine et la série ; la couche jeu attend dans l’onglet Récompenses.",
      "Votre entraînement continue de gagner XP, badges, caisses et points de saison en arrière-plan.",
      "Le mode sobre ne coupe que confettis et mouvement. Les saisons dépendent de Garder simple.",
    ],
    dyk: "Amis reste un choix à part : quittez Amis ou mettez quelqu’un en sourdine pour moins de compétition sociale.",
  },
  "mid-workout-adjust": {
    title: "Les séries suivantes apprennent des précédentes",
    intro:
      "Dans le même entraînement, les séries suivantes d’un exercice s’adaptent à comment se sont passées celles que tu viens d’enregistrer.",
    points: [
      "Rate de deux reps ou plus et le reste de cet exercice baisse d’un cran, avec les reps prévues de retour sur la carte.",
      "Écrase une série de deux ou plus au poids prévu et la suivante garde ce poids avec une rep de plus.",
      "Un court pourquoi reste sous la cible, pour voir pourquoi le poids ou les reps ont bougé.",
      "Enregistrer la série reste un tap. Rien de nouveau pendant une série — les prochains chiffres sont prêts à la fin du repos.",
    ],
    dyk: "Si tu as déjà changé le poids toi-même et touché les reps, ce poids reste. Un gros raté allège quand même les séries suivantes.",
  },
  "forge-score": {
    title: "Votre Forge Score, un chiffre à citer",
    intro: "Progrès met en avant le Forge Score : votre force pour votre taille, à partir des mêmes max estimés que le reste de l’app.",
    points: [
      "Le Forge Score va de 0 à 100. Cinquante, c’est un intermédiaire typique de votre poids.",
      "Sous le chiffre, Faites monter nomme le mouvement qui freine le score. Touchez pour l’ouvrir.",
      "Partagez le chiffre avec le petit bouton à côté de la bande, avec votre invitation sur la carte.",
      "Les barres par muscle et les jumeaux de force restent gratuits, et le score utilise votre dernière pesée comme DOTS.",
      "Squat, développé couché, soulevé de terre et développé militaire utilisent le sportif Liftsmith du milieu dans votre sexe et votre groupe de poids quand assez de personnes y sont. Un groupe trop petit, hors ligne, et les autres mouvements restent sur des standards typiques.",
    ],
    dyk: "L’ajustement selon l’âge du Forge Score est sur la même carte : activez-le une fois votre année de naissance dans Vos infos.",
  },
  "official-plans": {
    title: "Deux cents programmes, classés pour vous",
    intro:
      "Parcourez des séances et programmes de plusieurs semaines chez Liftsmith — aussi trap bar, appartement discret et sessions courtes. Aimez ceux que vous voulez — ils restent en haut.",
    points: [
      "Ouvrez Réglages › Programme › Parcourir les programmes, ou Programmes › Plans Liftsmith.",
      "La vitrine gratuite inclut un full body trap bar, une séance d’appartement silencieux et un full body de vingt minutes ; Pro débloque rack seul, coin landmine et plus.",
      "Filtrez par séance ou programme, jours par semaine et tags, plus Adapté à ma salle — Pour vous et Populaires boostent les plans que d’autres ont enregistrés.",
      "Enregistrez une journée dans vos routines et utilisez-la n’importe quel jour depuis Aujourd’hui — sans quitter un programme fixe à progression intégrée.",
      "Les pages publiques affichent le nombre d’enregistrements dès qu’il y en a quelques-uns, et les modèles d’un jour apparaissent aussi sous Par Liftsmith dans Parcourir les routines.",
    ],
    dyk: "Le 5×5 classique et les vagues de max d’entraînement sont des programmes fixes avec leurs propres règles. Les plans officiels sont des modèles qui utilisent votre progression.",
  },
  "lifetime-pro": {
    title: "Pro pour la durée du service",
    intro:
      "Sur le site Liftsmith, vous pouvez acheter le Pro personnel une fois. Il dure tant que nous proposons Pro, et vos séances restent exportables sur le forfait gratuit.",
    points: [
      "Ouvrez Liftsmith Pro sur le web et choisissez À vie. C’est le Pro personnel seulement — pas un forfait Coach.",
      "Vous payez une fois. Rien ne se renouvelle. Annulez tout abonnement mensuel ou annuel ouvert après l’achat pour ne pas payer deux fois.",
      "Nous le formulons comme Pro pour la durée du service, pas une propriété éternelle : si le service ferme, le journal gratuit et l’export restent à vous.",
      "Les achats à vie sur Play et l’App Store arriveront plus tard ; en attendant, achetez sur le site en étant connecté.",
    ],
    dyk: "À vie n’inclut pas Coach ni Coach Plus. Ceux-ci restent des abonnements mensuels ou annuels.",
  },
  "native-phone-polish": {
    title: "Ton téléphone, un peu plus à toi",
    intro: "Quelques touches natives pour que Liftsmith soit chez lui sur Android et iPhone.",
    points: [
      "Records, passages de niveau, fin de séance et ouverture de caisse ont chacun leur vibration de célébration.",
      "Sur iPhone, Spotlight trouve tes routines et exercices récents ; sur Android ils sont dans le menu d’appui long.",
      "Les widgets suivent le clair et le sombre, et la tuile des Réglages rapides affiche Commencer ou Enregistrer la série.",
      "Appui long sur l’icône iPhone pour Commencer, Enregistrer la série et +30 s — comme sur Android.",
    ],
    dyk: "Le splash Android est la marque sur fond marine, et un balayage retour depuis Aujourd’hui laisse entrevoir l’accueil.",
  },
  "ai-assistant": {
    title: "Interrogez votre assistant IA sur votre entraînement",
    intro:
      "Connectez votre propre assistant IA à votre compte Liftsmith : il pourra répondre à vos questions sur vos séances avec les mêmes chiffres que l’appli.",
    points: [
      "Demandez comment un exercice a évolué ce mois-ci, quelle est la séance du jour et pourquoi, ou quels muscles manquent de séries cette semaine.",
      "Il peut seulement lire. Rien de ce qu’il fait ne modifie vos séances, votre plan ou vos réglages.",
      "Vous choisissez ce qu’il voit : votre entraînement par défaut, avec vos exercices perso, vos salles et vos progrès. La masse grasse, la récupération, les blessures, ou les totaux alimentaires d’une app, seulement si vous activez chacun. Le suivi du cycle, les photos et les messages ne sont jamais partagés.",
      "Ajoutez Liftsmith dans votre assistant, connectez-vous et touchez Autoriser. Réglages › Apps connectées liste chaque assistant avec sa dernière lecture, et Déconnecter y met fin.",
    ],
    dyk: "Votre assistant peut aussi vous expliquer plus en détail une note du coach ou une semaine de décharge, avec vos propres chiffres.",
  },
  "liftsmith-coach": {
    title: "Voici Coach Liftsmith",
    intro:
      "Coach Liftsmith est un coach à qui vous pouvez écrire dans l’appli. Il connaît votre entraînement et peut modifier votre plan, mais seulement avec votre accord.",
    points: [
      "Demandez pourquoi la séance du jour est ainsi, comment un exercice s’est passé le mois dernier ou comment faire tenir une séance en 30 minutes. Entre les séries, vous pouvez demander depuis l’écran de repos.",
      "Il peut planifier votre semaine, enregistrer une routine ou une routine de la bibliothèque, noter une blessure, changer de salle, modifier une routine, lancer une décharge ou démarrer votre séance. Chaque changement apparaît sous forme de carte à approuver d’abord.",
      "Demandez-lui de noter un poids ou de mettre à jour votre objectif, votre expérience, votre taille, votre âge, votre sexe ou vos unités — même carte de confirmation que pour le reste.",
      "Il s’en tient à vous, votre entraînement, la récupération et les conseils nutritionnels. Pour le reste, c’est un non poli.",
      "Pro comprend 20 messages par mois, et votre première séance terminée en débloque 5 gratuits pour l’essayer.",
    ],
    dyk: "Réglages › Coach Liftsmith vous laisse choisir si les changements demandent d’abord, s’appliquent avec Annuler ou ne sont jamais faits.",
  },
  "done-today-widget": {
    title: "Fini pour aujourd’hui sur tes widgets",
    intro:
      "Tu as fini ta séance du jour ? Les widgets de l’écran d’accueil arrêtent de proposer la même séance et affichent Fini pour aujourd’hui, avec le moment de la suivante.",
    points: [
      "Le widget affiche Fini pour aujourd’hui, avec ton prochain jour d’entraînement et les muscles que tes exercices du jour auront remis d’ici là.",
      "Son bouton ouvre l’appli sur la suite.",
      "La tuile des Réglages rapides affiche Fini aujourd’hui, et le contrôle iPhone et les cadrans de montre disent Fini aussi.",
      "Il suit la même règle que la carte de séance terminée d’Aujourd’hui : widgets et appli ne se contredisent jamais.",
    ],
    dyk: "Touche S’entraîner encore sur Aujourd’hui et les widgets proposent à nouveau le programme.",
  },
  "checkin-replies": {
    title: "Répondre au check-in d’un ami à la salle, d’une touche",
    intro:
      "Si tu as 18 ans ou plus et qu’un ami fait un check-in à la salle, réponds d’une touche depuis l’appli. Il le reçoit tout de suite.",
    points: [
      "Son check-in s’affiche en haut de l’appli avec trois réponses : J’arrive, Fonce ! ou La prochaine fois.",
      "Les réponses sont des phrases toutes faites, rien à taper.",
      "Ton ami le reçoit en notification et en ligne dans son onglet Activité.",
      "Une fois ta réponse envoyée, l’avis indique laquelle, jusqu’à ce que tu le fermes avec la croix.",
    ],
    dyk: "Les check-ins ne partent jamais vers les moins de 18 ans et n’en viennent jamais.",
  },
  "lock-screen-live": {
    title: "Votre séance reste sur l’écran verrouillé",
    intro:
      "La carte live Android et la Live Activity iPhone finissent mieux : Séance terminée reste un instant, Valider la série peut agir sans ouvrir l’app, et la barre montre chaque exercice.",
    points: [
      "Après Terminer, la carte d’écran verrouillé montre Séance terminée avec le temps, les séries, le volume et les nouveaux records pendant quelques minutes, puis disparaît. Jeter la retire toujours tout de suite.",
      "Sur iPhone (iOS 17+), Valider la série et +30 s de la Live Activity agissent sur place — ils n’ouvrent plus l’app. App fermée, le tap est gardé et enregistré à votre retour.",
      "Sur Android 16 la barre est découpée en un segment par exercice, et la Live Activity iPhone aussi, pour voir où vous en êtes sur chaque mouvement téléphone verrouillé.",
      "Les mêmes boutons Valider la série et +30 s marchent toujours appli fermée, et le décompte de repos reste sur l’écran verrouillé.",
    ],
    dyk: "Les mises à jour de pouls seules de la Live Activity sont espacées pour qu’iOS ne perde pas le reste de l’état de séance.",
  },
  "watch-celebrate": {
    title: "Records perso et Séance terminée au poignet",
    intro:
      "Vos applis Wear OS, Apple Watch et Garmin célèbrent maintenant les charges qui comptent, sans toucher en plus pendant une série.",
    points: [
      "Enregistrez un nouveau record perso : votre montre l’affiche quelques secondes avec une vibration, puis le repos continue normalement.",
      "À la fin, Séance terminée résume séries, minutes et records avant que la montre revienne au repos.",
      "Sur Wear OS, une activité en cours sur le cadran montre la série ou le compte à rebours du repos, et une complication peut afficher l’objectif hebdomadaire.",
      "Apple Watch ajoute Double tap pour Valider la série ou +30 s, Toujours activé garde la série lisible poignet baissé, et les textes suivent votre langue.",
      "Garmin montre les mêmes moments ; votre téléphone enregistre toujours la séance, rien n’est dupliqué dans Garmin Connect.",
    ],
    dyk: "Une vibration à l’arrivée à la salle a été envisagée et refusée : la fête reste sur les séries que vous enregistrez.",
  },
  milestones: {
    title: "Les grandes étapes ont leur moment",
    intro:
      "Les grandes marques de votre entraînement sont nommées quand elles arrivent : première séance, clubs de disques, blocs terminés et plus, avec la suite.",
    points: [
      "Votre première séance terminée et les séances 10, 25, 50 et au-delà prennent le titre à la fin de la séance.",
      "Un disque de plus par côté, ou une barre à votre poids de corps, est nommé dans la bannière au moment du log et encore sur Terminé.",
      "Finir une semaine de décharge, un bloc dur ou un programme affiche une carte qui dit ce qui vient ensuite.",
      "Le mode épuré garde ces cartes et ne coupe que le mouvement. Une pesée, un record de test de forme et la connexion disent aussi ce qui s’est passé.",
    ],
    dyk: "Les jalons de disques et de poids de corps s’affichent même avec Garder simple : ils disent ce que vous avez levé, pas le chrome du jeu.",
  },
  "web-desk-pwa": {
    title: "Plus sur l’appli Web bureau",
    intro: "Si vous soulevez avec le téléphone et planifiez au bureau, l’appli Web en fait plus sans gêner pendant une série.",
    points: [
      "Appuyez sur Ctrl ou ⌘K pour un écran ou un réglage, ou ? pour les raccourcis. G puis une lettre ouvre un onglet.",
      "Pendant le repos, le titre de l’onglet montre le compte à rebours — à côté des messages coach non lus.",
      "Sur Chrome ou Edge, Minuteur flottant sur la carte de repos ouvre une petite fenêtre toujours au-dessus avec Valider la série et +30 s.",
      "L’installation depuis le navigateur montre de vraies captures et ramène une fenêtre déjà ouverte.",
    ],
    dyk: "Les touches multimédia restent à votre musique : nous n’avons pas pris la Media Session du navigateur, donc Spotify et les autres continuent.",
  },
  forged: {
    title: "Forged: your year in lifting",
    intro:
      "Each December through mid-January, Liftsmith turns your logged workouts into a short flipbook story — and a New Year challenge you can pick before 31 January.",
    points: [
      "Today keeps a Forged card for a week from 26 December; open it for page-by-page beats: showing up, volume, personal bests and how you trained. ✕ dismisses it.",
      "With five or more workouts in the calendar year, the full story fills in. Share story cards from the last pages or post a link if you want one.",
      "The New Year challenge runs from 1 December through 31 January: choose 4, 8 or 12 workouts. Workouts you already logged from 1 December still count if you join late.",
      "Finish your goal and you earn the season badge. A recap email on 27 December opens straight into Forged when you have enough sessions.",
      "Lean mode and reduce motion keep the pages but calm the motion.",
    ],
    dyk: "A separate page at the end invites you into the challenge — the story and the commitment stay apart on purpose.",
  },
  "quiet-moments": {
    title: "Des moments calmes qui disent encore quoi faire ensuite",
    intro:
      "Chaque fin n'est pas un record. Les séances ordinaires et les jours de repos ont maintenant une ligne calme tournée vers la suite, sans taps ni chrome de jeu en plus.",
    points: [
      "Après une séance ordinaire, Terminé nomme le muscle prêt (ou qui mènera) pour votre prochain jour d'entraînement, sous le titre.",
      "Et ensuite garde le détail complet de récupération et Verrouiller la prochaine séance en dessous.",
      "Un jour de repos prévu, Aujourd'hui dit Récupérer, c'est aussi s'entraîner, propose Étirez-vous aujourd'hui et nomme votre prochaine séance d'après l'emploi du temps.",
      "Pas de culpabilité de série les jours de repos : les notes du coach restent quand il y a quelque chose à faire.",
    ],
    dyk: "Le mode Léger ne coupe que le mouvement et les confettis : ces lignes restent.",
  },
  "dyk-rate": {
    title: "Le saviez-vous ? Notez Liftsmith quand vous voulez",
    intro: "Les avis aident d’autres sportifs à trouver l’app. Nous demandons aux bons moments — et vous pouvez ouvrir la fiche vous-même.",
    points: [
      "Après un record, l’objectif de la semaine, un palier de saison, un jalon d’entraînements ou une étape du défi 30 jours, les apps téléphone peuvent afficher l’invite du store.",
      "Jamais en plein set, et nous attendons après un entraînement abandonné, un avis envoyé, un écran Pro fermé ou un essai terminé.",
      "Réglages › Aide › Noter Liftsmith ouvre la fiche du store quand vous voulez laisser un avis.",
      "Nous ne demandons jamais une bonne note et ne récompensons pas un avis.",
    ],
    dyk: "Apple et Google décident si l’invite apparaît ; Noter Liftsmith ouvre toujours la fiche.",
  },
  "today-swap-exclude": {
    title: "Remplacez ou excluez un exercice avant de commencer",
    intro: "Pas besoin de lancer la séance pour consulter ou remplacer un exercice du plan d’Aujourd’hui.",
    points: [
      "Touchez n’importe quel exercice prévu dans Aujourd’hui pour ouvrir sa démo 3D, ses repères techniques, vos notes et ses réglages avant de commencer.",
      "Remplacez-le tout de suite pour aujourd’hui : le plan garde votre choix même si vous bougez le curseur de durée.",
      "Activez Ne plus suggérer cet exercice pour l’écarter des prochains plans adaptatifs et des propositions de remplacement.",
      "Les jours à fond ajoutent désormais une répétition ou un palier de charge sur votre premier gros mouvement, et les nouvelles variantes estiment leur charge de départ d’après vos exercices proches.",
    ],
    dyk: "Réglages › Séance › Détails du plan › Exercices exclus permet de réintégrer un exercice exclu à tout moment.",
  },
};
