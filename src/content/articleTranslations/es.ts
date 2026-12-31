// Article translations: es.
import type { LanguageArticles } from "./types";

const data: LanguageArticles = {
  words: {
    tip: "Consejo:",
    updated: "Actualizado el",
    minutes: "{n} min de lectura",
    free: "Empieza gratis, sin necesidad de cuenta.",
    questions: "Preguntas",
    editorial: "Cómo escribimos y revisamos nuestros artículos: [normas editoriales](/editorial-standards/).",
    keepReading: "Sigue leyendo",
    inEnglish: "en inglés",
    tryApp: "Prueba la app",
    heroAlt: "{title}: la figura 3D de Liftsmith junto al título",
    figureAlt: "Figura 3D de Liftsmith mostrando {name} a mitad de una repetición, con los músculos principales resaltados: {muscles}",
    figureCaption: "{name}, de la demostración 3D de la app. Músculos que más trabajan: {muscles}.",
    homeArticles: "Artículos y guías de entrenamiento",
    topics: {
      workouts: "Entrenamientos",
      programming: "Programación",
      strength: "Fuerza",
      beginners: "Principiantes",
      "home-workouts": "Entrenamientos en casa",
      recovery: "Recuperación",
      nutrition: "Nutrición",
      tracking: "Registro y progreso",
      coaching: "Entrenamiento personal",
    },
    cta: {
      plan: {
        title: "Consigue un entrenamiento planificado para ti hoy",
        body: "Liftsmith elige tus ejercicios, series, repeticiones y pesos según tu equipo y tu recuperación, y los hace progresar en cada sesión.",
        button: "Obtener el entrenamiento de hoy",
      },
      time: {
        title: "Elige tus minutos y obtén un entrenamiento",
        body: "Ajusta Liftsmith a 20, 30 o 45 minutos y creará un entrenamiento que se adapte a ese tiempo, con calentamiento y descanso incluidos.",
        button: "Crear un entrenamiento corto",
      },
      home: {
        title: "Un plan creado para tu gimnasio en casa",
        body: "Dile a Liftsmith qué tienes, hasta los discos y las mancuernas, y cada entrenamiento usará solo eso.",
        button: "Planificar mis entrenamientos en casa",
      },
      bodyweight: {
        title: "Entrenamientos completos sin equipo",
        body: "Elige el gimnasio de peso corporal en Liftsmith y obtén un plan completo para cada músculo, con variantes más difíciles a medida que ganes fuerza.",
        button: "Empezar un plan con peso corporal",
      },
      progress: {
        title: "Sabe exactamente qué levantar la próxima vez",
        body: "Liftsmith añade una repetición o un incremento de peso cuando te lo ganas y reduce la carga cuando no completas el objetivo, para que cada sesión te haga avanzar.",
        button: "Empezar a progresar",
      },
    },
    screens: {
      today: {
        alt: "Pantalla Hoy de Liftsmith: el entrenamiento planificado para hoy con cada ejercicio, sus series y el motivo por el que se eligió",
        caption: "Hoy en Liftsmith: el entrenamiento está planificado antes de que abras la app, con un motivo junto a cada ejercicio.",
      },
      progress: {
        alt: "Pantalla Progreso de Liftsmith: qué hacer a continuación, máximos estimados en aumento y las series por músculo de esta semana",
        caption: "Progreso: primero qué hacer a continuación y después tus máximos estimados y las series de esta semana.",
      },
      training: {
        alt: "Ajustes de entrenamiento de Liftsmith: objetivo, días a la semana, duración del entrenamiento, opciones de entrenamiento adaptativo y superseries",
        caption: "Ajustes › Entrenamiento: tu objetivo, días, minutos y cómo se crean los entrenamientos adaptativos.",
      },
      plates: {
        alt: "Calculadora de discos de Liftsmith: qué discos van a cada lado de la barra para alcanzar un peso objetivo",
        caption: "Herramientas › Discos: qué poner a cada lado de la barra, con los discos que tiene tu gimnasio.",
      },
      gyms: {
        alt: "Gimnasios y equipo en Liftsmith: el equipo, los discos y las barras de cada gimnasio",
        caption: "Gimnasios y equipo: dile a la app qué tiene tu gimnasio y cada entrenamiento usará solo eso.",
      },
      warmup: {
        alt: "Calculadora de calentamiento de Liftsmith: series progresivas hasta llegar al primer peso de trabajo",
        caption:
          "Herramientas › Calentamiento: series progresivas hasta tu primer peso de trabajo, con pesos que puedes montar con tus discos.",
      },
    },
  },
  articles: {
    "/blog/beginner-gym-workout-plan/": {
      source: "01f332cf",
      text: {
        title: "Tus primeras 8 semanas en el gimnasio: un plan para principiantes",
        seoTitle: "Plan de entrenamiento para principiantes: 3 días, 8 semanas",
        description:
          "Un plan gratuito para principiantes en el gimnasio: tres días de cuerpo completo a la semana durante 8 semanas, ejercicios, series, repeticiones y pesos.",
        tag: "Principiantes",
        "body.0.p":
          "Al empezar es cuando más rápido progresas. No necesitas un programa complicado. Necesitas unos pocos buenos ejercicios, tres días a la semana y una forma clara de aumentar el peso.",
        "body.1.h2": "El plan",
        "body.2.p": "Entrena tres días que no sean consecutivos (lunes, miércoles y viernes funciona bien). Alterna dos entrenamientos:",
        "body.3.p":
          "**Entrenamiento A:** [sentadilla goblet](/exercises/goblet-squat/) 3×8 a 12, [press de banca con mancuernas](/exercises/db-bench-press/) 3×8 a 12, [remo a una mano con mancuerna](/exercises/db-row/) 3×8 a 12, [plancha](/exercises/plank/) 3×30 s.",
        "body.4.p":
          "**Entrenamiento B:** [peso muerto rumano](/exercises/db-rdl/) con mancuernas 3×8 a 12, [jalón al pecho](/exercises/lat-pulldown/) 3×8 a 12, [press de hombros sentado con mancuernas](/exercises/db-shoulder-press/) 3×8 a 12, [zancada hacia atrás](/exercises/reverse-lunge/) 2×10 con cada pierna.",
        "body.5.p": "Descansa unos 2 minutos entre series. Cada sesión dura de 45 a 60 minutos, incluido el calentamiento.",
        "body.7.h2": "Cómo elegir tus pesos iniciales",
        "body.8.p":
          "Empieza con menos peso del que crees. Tus dos primeras semanas son de práctica. Elige un peso con el que podrías hacer unas 12 a 14 repeticiones y haz 10. Si te resultó fácil, sube el peso la próxima vez. Nadie se lesiona por empezar con demasiado poco peso.",
        "body.9.h2": "Cómo aumentar el peso",
        "body.10.p":
          "Usa la [doble progresión](/guides/progressive-overload/): cuando hagas 12 repeticiones en todas las series, aumenta el peso con el incremento más pequeño y vuelve a 8. La mayoría de los principiantes aumenta el peso cada una o dos semanas en todos los ejercicios durante meses.",
        "body.11.h2": "Después de 8 semanas",
        "body.12.p":
          "Cuando los movimientos te resulten naturales, empieza a pasar a los ejercicios con barra: la [sentadilla trasera](/exercises/back-squat/), el [press de banca](/exercises/bench-press/) y el [peso muerto](/exercises/deadlift/). Te permiten añadir más peso en incrementos pequeños durante años.",
        "body.13.tip":
          "Anota todo. Los principiantes progresan tan rápido que, si intentas adivinar los números de la semana pasada, acabarás levantando demasiado poco o demasiado peso.",
        "body.14.h2": "Olvídate de planificar",
        "body.15.p":
          "Dile a Liftsmith que eres principiante, qué equipo tienes y cuántos días puedes entrenar, y creará cada entrenamiento por ti. Los pesos iniciales se estiman a partir de tu peso corporal y tu experiencia, y se ajustan a un nivel algo ligero para tu primera sesión. Si esa primera sesión muestra que era demasiado ligero, la siguiente lo corrige de inmediato.",
      },
    },
    "/blog/30-minute-strength-workout/": {
      source: "1095801c",
      text: {
        title: "Entrenamientos de 30 minutos que también aumentan la fuerza",
        seoTitle: "Entrenamiento de fuerza de 30 minutos: 3 sesiones rápidas",
        description:
          "Tres entrenamientos de fuerza de 30 minutos para hacer hoy y cómo aprovechar una sesión corta: ejercicios básicos, combinaciones, calentamiento y descanso.",
        tag: "Entrenamientos cortos",
        "body.0.p":
          "Treinta minutos bastan para progresar de verdad si los dedicas a lo importante. El secreto no es esforzarte más. Es eliminar lo que no importa.",
        "body.1.h2": "Cinco reglas para sesiones cortas",
        "body.2.ol.0":
          "**Elige ejercicios compuestos** que trabajen varios músculos a la vez: sentadillas, presses, remos y movimientos de bisagra de cadera.",
        "body.2.ol.1":
          "**Combina ejercicios** que no interfieran entre sí y altérnalos. Consulta [las superseries explicadas](/blog/supersets-explained/).",
        "body.2.ol.2": "**Menos series de calentamiento:** aumenta el peso de forma progresiva solo para el primer ejercicio.",
        "body.2.ol.3": "**De dos a tres series exigentes** por ejercicio. Las primeras series te aportan la mayor parte del beneficio.",
        "body.2.ol.4":
          "**Entrena más a menudo:** tres sesiones de 30 minutos son mejores que una sesión de 90 minutos para la que no encuentras tiempo.",
        "body.4.h2": "Tres ejemplos de entrenamientos de 30 minutos",
        "body.5.p":
          "**Cuerpo completo A:** [sentadilla goblet](/exercises/goblet-squat/) combinada con [remo a una mano con mancuerna](/exercises/db-row/), 3 rondas; después, [press de banca con mancuernas](/exercises/db-bench-press/) combinado con [peso muerto rumano con mancuernas](/exercises/db-rdl/), 3 rondas.",
        "body.6.p":
          "**Cuerpo completo B (barra):** [sentadilla trasera](/exercises/back-squat/), 3 series; después, [press de banca](/exercises/bench-press/) combinado con [remo con barra](/exercises/barbell-row/), 3 rondas.",
        "body.7.p":
          "**Sin equipo:** [sentadilla dividida](/exercises/split-squat/) con [flexiones](/exercises/push-up/), después [peso muerto rumano a una pierna](/exercises/single-leg-rdl/) con [remo con toalla en la puerta](/exercises/towel-row/), 3 rondas cada combinación, más una [plancha](/exercises/plank/).",
        "body.8.tip":
          "Planifica antes de llegar. Ir de máquina en máquina decidiendo qué hacer después es lo que arruina las sesiones cortas.",
        "body.9.h2": "Deja que la app se adapte a tu tiempo",
        "body.10.p":
          "Ajusta la duración del entrenamiento en Liftsmith a 30 minutos y creará un plan que encaje, contando las series de calentamiento, el descanso y el tiempo de preparación. Al mover el control deslizante, añade o quita ejercicios al final en lugar de reorganizarlo todo. Si te quedas sin tiempo a mitad del entrenamiento, Pro puede recortar el resto del plan para adaptarlo a los minutos que te quedan.",
      },
    },
    "/blog/home-gym-dumbbell-workout/": {
      source: "33107e46",
      text: {
        title: "Entrenamientos en casa solo con mancuernas para ganar fuerza real",
        seoTitle: "Entrenamiento en casa con mancuernas: cuerpo completo",
        description:
          "Cómo entrenar todos los músculos solo con mancuernas y un banco: los mejores ejercicios, un plan semanal y cómo seguir progresando con pocas mancuernas.",
        tag: "Gimnasio en casa",
        "body.0.p":
          "Un par de mancuernas ajustables y un banco pueden ayudarte a desarrollar un cuerpo impresionante. Pierdes parte de la carga pesada que permite una barra, pero ganas rango de movimiento, equilibrio y la posibilidad de entrenar un lado cada vez.",
        "body.1.h2": "Los ejercicios",
        "body.3.h2": "Un plan de tres días",
        "body.4.p":
          "**Día 1:** press de banca con mancuernas, remo a una mano, sentadilla goblet, elevaciones laterales, curl. **Día 2:** sentadilla búlgara, peso muerto rumano, press inclinado, aperturas para deltoides posteriores. **Día 3:** press sentado, remo con apoyo en el pecho, zancadas caminando, extensión por encima de la cabeza, curl martillo. De tres a cuatro series de cada ejercicio, de 8 a 15 repeticiones.",
        "body.6.h2": "Cómo progresar cuando tus mancuernas ya no dan para más",
        "body.7.p":
          "Entrenar las piernas con mucho peso es lo más difícil con mancuernas. Cuando las sentadillas goblet te resulten fáciles, pasa a trabajar una pierna cada vez: las [sentadillas búlgaras](/exercises/bulgarian-split-squat/) duplican la carga en cada pierna. Otros trucos:",
        "body.8.ul.0": "**Añade repeticiones** hasta unas 20 y después haz el ejercicio más difícil en lugar de aumentar el peso.",
        "body.8.ul.1": "**Baja más despacio**, en tres o cuatro segundos.",
        "body.8.ul.2": "**Haz una pausa** en el punto más difícil, como la parte baja de una sentadilla.",
        "body.8.ul.3": "**Trabaja un lado cada vez:** remos a una mano, pesos muertos rumanos a una pierna, presses a una mano.",
        "body.9.tip":
          "Compra primero el siguiente par de mancuernas que realmente vayas a necesitar. Para la mayoría de la gente, es un par más pesado para piernas y remos.",
        "body.10.h2": "Planifica con exactamente lo que tienes",
        "body.11.p":
          "Elige «Gimnasio en casa» en Liftsmith, indícale qué mancuernas tienes y cada peso que te sugiera será uno que realmente puedas usar. La pantalla Gimnasios también te sugiere qué comprar después: los discos o el equipo que te permitirían hacer más ejercicios nuevos o aumentar el peso en incrementos más pequeños, sin enlaces a tiendas ni recomendaciones patrocinadas.",
      },
    },
    "/blog/no-equipment-strength-workout/": {
      source: "252c97da",
      text: {
        title: "Entrenamiento de fuerza sin equipo",
        seoTitle: "Fuerza sin equipo: ejercicios y un plan semanal",
        description:
          "Cómo ganar fuerza en casa, en un hotel o en un parque sin equipo: los ejercicios clave, cómo hacerlos más difíciles y un plan semanal sencillo.",
        tag: "Peso corporal",
        "body.0.p":
          "Puedes ganar fuerza solo con tu cuerpo y el suelo. El truco es el mismo que con las pesas: hacer que el trabajo sea cada vez más difícil. Como no hay discos que añadir, lo consigues cambiando el ejercicio.",
        "body.1.h2": "Los ejercicios",
        "body.3.h2": "Aumenta la dificultad poco a poco",
        "body.4.p": "Cuando puedas hacer unas 15 a 20 repeticiones bien ejecutadas, pasa al siguiente nivel:",
        "body.5.ul.0":
          "**Empuje:** [flexiones en la pared](/exercises/wall-push-up/) → [flexiones](/exercises/push-up/) → [flexiones con pies elevados](/exercises/decline-push-up/) → [flexiones con el cuerpo inclinado hacia delante](/exercises/pseudo-planche-push-up/).",
        "body.5.ul.1":
          "**Piernas:** [sentadilla sin peso](/exercises/bodyweight-squat/) → [sentadilla dividida](/exercises/split-squat/) → [sentadilla gamba](/exercises/shrimp-squat/) → [sentadilla a una pierna](/exercises/pistol-squat/).",
        "body.5.ul.2":
          "**Bisagra de cadera:** [puente de glúteos](/exercises/glute-bridge/) → [peso muerto rumano a una pierna](/exercises/single-leg-rdl/) → [curl nórdico](/exercises/nordic-curl/).",
        "body.5.ul.3":
          "**Tracción:** un [remo con toalla en la puerta](/exercises/towel-row/) y una barra de dominadas si puedes instalar una.",
        "body.7.h2": "Un plan sencillo",
        "body.8.p":
          "Tres días a la semana, cuerpo completo: un ejercicio de empuje, uno de tracción, una sentadilla, uno de bisagra de cadera y uno de core, tres series de cada uno, parando una o dos repeticiones antes del fallo. Bajar despacio (tres segundos) hace que las repeticiones fáciles sean más efectivas.",
        "body.9.tip":
          "La tracción es el punto débil del entrenamiento con el peso corporal. Si puedes, consigue una barra de dominadas o unas anillas: te permiten hacer dominadas con agarre prono y supino, y remos.",
        "body.10.h2": "Un plan completo con tu peso corporal",
        "body.11.p":
          "El gimnasio «Peso corporal» de Liftsmith crea entrenamientos completos para todos los músculos principales sin ningún equipo, y el programa de habilidades con peso corporal lleva cada movimiento por una escala de pasos más difíciles a medida que completas tus repeticiones.",
      },
    },
    "/guides/progressive-overload/": {
      source: "c0ef7aa8",
      text: {
        title: "Sobrecarga progresiva: cómo seguir ganando fuerza",
        description:
          "La sobrecarga progresiva explicada: formas de progresar, la doble progresión paso a paso, a qué ritmo aumentar el peso y qué hacer si dejas de progresar.",
        tag: "Progreso",
        "body.0.p":
          "La sobrecarga progresiva consiste en pedirle un poco más a tu cuerpo con el paso del tiempo. Si siempre levantas el mismo peso con las mismas repeticiones, tu cuerpo no tiene motivos para cambiar. Añade una repetición aquí y unos kilos allá, y seguirá adaptándose. Es el principio que comparten todos los buenos programas.",
        "body.1.h2": "Formas de progresar",
        "body.2.ul.0": "**Más peso** con las mismas repeticiones: la forma clásica y la señal más clara de que eres más fuerte.",
        "body.2.ul.1":
          "**Más repeticiones** con el mismo peso: la forma más fácil de progresar cuando el siguiente aumento de peso es demasiado grande.",
        "body.2.ul.2":
          "**Más series** para un músculo a lo largo de la semana: más trabajo total, hasta el límite del que puedas recuperarte.",
        "body.2.ul.3":
          "**Mejores repeticiones:** una sentadilla más profunda, una bajada controlada, una pausa. Más difícil con el mismo peso.",
        "body.2.ul.4": "**Menos descanso** para el mismo trabajo: un recurso menor, útil sobre todo para la condición física.",
        "body.3.p": "Para la mayoría de las personas, las repeticiones y el peso son casi todo lo que importa.",
        "body.4.h2": "Doble progresión, paso a paso",
        "body.5.p":
          "La doble progresión es la forma más fiable de aplicar este principio semana a semana. Elige un rango de repeticiones, por ejemplo de 6 a 10:",
        "body.6.ol.0": "Empieza con un peso que puedas levantar 6 veces en todas las series, dejando una o dos repeticiones en reserva.",
        "body.6.ol.1": "En cada sesión, intenta añadir una repetición a tus series.",
        "body.6.ol.2": "Cuando hagas 10 repeticiones en todas las series, añade el incremento de peso más pequeño posible y vuelve a 6.",
        "body.6.ol.3": "Si te quedas dos o más repeticiones por debajo del objetivo, retrocede un paso y vuelve a progresar.",
        "body.7.p": "Siempre sabes qué hacer después, y el peso solo sube cuando te lo has ganado.",
        "body.9.h2": "¿A qué ritmo debe subir el peso?",
        "body.10.ul.0":
          "**Los principiantes** a menudo pueden aumentar el peso en cada sesión durante los primeros meses, sobre todo en sentadillas y peso muerto.",
        "body.10.ul.1": "**Los intermedios** suelen progresar de una semana a otra o a lo largo de un bloque.",
        "body.10.ul.2": "**Los avanzados** pueden necesitar un bloque entero para añadir unos kilos a un ejercicio principal.",
        "body.11.p":
          "Los discos pequeños ayudan mucho. Pasar de 60 a 62,5 kg es un aumento del 4 %; de 60 a 65 kg es del 8 %, algo difícil de repetir. Si en tu gimnasio los aumentos son grandes, usa las repeticiones para cubrir la diferencia. La [calculadora de discos](/tools/plate-calculator/) muestra qué pesos puedes montar con tus discos.",
        "body.12.h2": "Cuando dejas de progresar",
        "body.13.p":
          "Todo el mundo se estanca en algún momento. Antes de cambiarlo todo, revisa lo básico: ¿duermes bien, comes suficiente proteína, descansas lo suficiente entre series y haces suficientes series semanales para ese músculo? Después prueba un cambio cada vez, como volver durante poco tiempo a un peso más ligero, usar otro rango de repeticiones o hacer una [semana de descarga](/guides/deload-week/). Más información en [cómo superar un estancamiento de fuerza](/blog/how-to-break-a-strength-plateau/).",
        "body.14.tip": "Registra tus series. No puedes añadir una repetición al número de la semana pasada si no sabes cuál era.",
        "body.15.h2": "Cómo lo gestiona Liftsmith",
        "body.16.p":
          "Liftsmith aplica la doble progresión por ti, además de los objetivos de esfuerzo de tu bloque. Cada serie aparece rellenada con el siguiente peso y las siguientes repeticiones, redondeados a lo que puedes montar con tus discos. Si completas todas las series, la siguiente sesión añade una repetición; si llegas al máximo del rango, el peso sube un incremento que puedas montar. Si te quedas dos o más repeticiones por debajo, retrocede. Toca «¿Por qué?» debajo de cualquier objetivo para ver la explicación en palabras sencillas.",
        "faq.0.q": "¿Qué es la sobrecarga progresiva?",
        "faq.0.a":
          "Pedirles gradualmente más a tus músculos con el paso del tiempo, normalmente añadiendo repeticiones o peso, para que sigan adaptándose.",
        "faq.1.q": "¿Cuánto peso debo añadir cada semana?",
        "faq.1.a":
          "El incremento más pequeño que permitan tus discos, y solo después de alcanzar el máximo de tu rango de repeticiones en todas las series.",
        "faq.2.q": "¿Qué hago si no puedo aumentar el peso?",
        "faq.2.a":
          "Añade primero repeticiones. Cuando las repeticiones también se estanquen, revisa tu sueño, tu alimentación, tu descanso y tus series semanales, y después prueba a reducir el peso durante poco tiempo o a hacer una descarga.",
      },
    },
  },
};

export default data;
