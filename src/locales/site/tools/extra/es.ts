import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// Los siete tools del lote 3 en español (tú). Mismas partes que extra/en.ts.

const rpePage: ToolPageText = {
  title: "Tabla de RPE: peso para cada número de repeticiones y RPE",
  description:
    "Tabla de RPE y RIR: escribe tu repetición máxima y mira el peso para 1 a 12 repeticiones entre RPE 6,5 y 10, o el porcentaje de tu máximo en cada caso.",
  name: "Tabla de RPE",
  intro: "¿Cuánto debería pesar una serie de 5 a RPE 8? Escribe tu repetición máxima y léelo en la tabla, o cambia a porcentajes.",
  sticky: "El peso de cada serie, calculado",
  mid: {
    title: "Olvídate de la tabla en el gimnasio",
    body: "{app} pone el peso de cada serie según tu objetivo de repeticiones en reserva y lo ajusta con cómo fue tu última serie.",
    button: "Planifica mi entrenamiento",
  },
  end: {
    title: "Entrena por esfuerzo, sin hacer cuentas",
    body: "{app} planifica tus series por repeticiones en reserva, baja el objetivo a lo largo del bloque y sube el peso cuando te lo hayas ganado.",
  },
  faq: [
    [
      "¿Qué significa RPE en el peso?",
      "Tasa de esfuerzo percibido: lo dura que fue una serie en una escala del 1 al 10. En el peso, RPE 10 significa que no podías hacer otra repetición, RPE 9 que quedaba una, RPE 8 que dos, y así.",
    ],
    [
      "¿Qué diferencia hay entre RPE y RIR?",
      "Miden lo mismo desde extremos opuestos. RIR son repeticiones en reserva, las que te quedaban. RPE es 10 menos RIR: RPE 8 son 2 RIR. A muchos les resulta más fácil contar repeticiones que valorar el esfuerzo.",
    ],
    [
      "¿A qué RPE debería entrenar?",
      "La mayoría de series de trabajo caen entre RPE 7 y 9 (1 a 3 repeticiones en reserva). Es lo bastante duro para ganar fuerza y músculo y deja margen para recuperarte antes de la siguiente sesión. Reserva RPE 10 para pruebas puntuales.",
    ],
    [
      "¿Por qué la tabla no coincide con mis series reales?",
      "La tabla sale de fórmulas de repetición máxima que encajan con la mayoría en la mayoría de levantamientos, pero no con todos. Si te va mejor en repeticiones altas de lo que la tabla supone, confía en tus series antes que en la tabla.",
    ],
  ],
  more: {
    heading: "Cómo usar una tabla de RPE",
    paragraphs: [
      "Busca la fila de las repeticiones que haces y la columna del esfuerzo que quieres. La celda es el peso. Una serie de 5 a RPE 8 es en realidad un esfuerzo de 7 repeticiones (5 hechas, 2 en reserva): el peso que podrías levantar 7 veces al fallo.",
      "Los números vienen de la misma estimación de repetición máxima que nuestra calculadora de 1RM: un promedio de Brzycki, Epley y una ecuación más reciente dependiente del peso hasta 10 repeticiones al fallo, y Mayhew, Wathan y la ecuación nueva por encima. Medios pasos (RPE 8,5) significan «quizá una repetición más».",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "repeticiones en reserva" },
    { href: "/es/tools/one-rep-max-calculator/", label: "la calculadora de repetición máxima" },
    { href: "/blog/should-you-train-to-failure/", label: "¿deberías entrenar al fallo?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Estándares de fuerza: ¿qué tan fuerte soy?",
  description:
    "Compara tu press de banca, sentadilla, peso muerto, press o remo con deportistas entrenados de tu peso corporal, edad y sexo, a partir de cualquier serie que hayas hecho.",
  name: "Estándares de fuerza",
  intro:
    "¿Qué tan fuerte soy? Escribe una serie reciente de un gran levantamiento y mira dónde quedas frente a deportistas entrenados como tú: mismo peso corporal, ajustado por edad y sexo.",
  sticky: "Sigue tu puntuación de fuerza",
  mid: {
    title: "Mira subir tu posición",
    body: "{app} puntúa cada levantamiento que registras con los mismos estándares, para ver qué levantamientos van por delante y cuáles necesitan trabajo.",
    button: "Empieza a registrar gratis",
  },
  end: {
    title: "Cierra los huecos de tu fuerza",
    body: "{app} ve qué levantamientos se quedan atrás y planifica más trabajo para esos músculos, con el peso adecuado en cada serie.",
  },
  faq: [
    [
      "¿Qué press de banca es bueno para mi peso?",
      "Quien lleva uno o dos años entrenando suele bench pressionar un poco más de su peso corporal en una repetición si es hombre, y alrededor de dos tercios si es mujer. Elige Press de banca arriba para ver los números de tu peso y edad.",
    ],
    [
      "¿Por qué importa el peso corporal?",
      "A más peso corporal, más peso absoluto se puede levantar; comparar la sentadilla de alguien de 60 kg con la de alguien de 100 kg no es justo. Los estándares escalan con tu peso.",
    ],
    [
      "¿Por qué ajustar por edad y sexo?",
      "La fuerza suele peakar entre unos 23 y 40 años y baja lentamente después; las mujeres suelen levantar alrededor de tres cuartas partes que hombres del mismo peso en tren inferior y alrededor de dos tercios en tren superior. El ajuste te compara con deportistas como tú.",
    ],
    [
      "¿Es un ranking de gente real?",
      "No. Es una estimación a partir de estándares típicos: un modelo de dónde caen deportistas entrenados, no una base de levantamientos de personas reales. Úsalo para ver qué va por delante y qué va rezagado, no como un rango exacto.",
    ],
  ],
  more: {
    heading: "Cómo funcionan los estándares",
    paragraphs: [
      "Tu serie se convierte en una repetición máxima estimada, igual que en nuestra calculadora de 1RM. Eso se compara con lo que un intermedio típico de tu peso levanta en el mismo ejercicio, ajustado por edad (un poco por debajo de 23, unos 1,2 % al año después de 40, más después de 60) y sexo. Los entrenados se reparten alrededor de ese estándar, así que el resultado es la proporción de ellos a los que probablemente superas.",
      "La tabla muestra la repetición máxima en cada paso de esa distribución para ti. El percentil 50 es el intermedio típico; el 90, alguien fuerte tras varios años de entrenamiento constante.",
    ],
  },
  reading: [
    { href: "/es/tools/one-rep-max-calculator/", label: "la calculadora de repetición máxima" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "cómo encontrar tus pesos de partida" },
    { href: "/blog/strength-training-over-40/", label: "entrenamiento de fuerza después de los 40" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Calculadora de grasa corporal: método de cinta métrica",
  description:
    "Estima tu porcentaje de grasa corporal con cintura, cuello, caderas y altura con el método de la Marina de EE. UU., en centímetros o pulgadas, con las categorías habituales.",
  name: "Calculadora de grasa corporal",
  intro:
    "Tu porcentaje de grasa corporal con cinta métrica y altura, con el método de la Marina de EE. UU.: sin báscula, plicómetro ni escáner.",
  sticky: "Sigue la grasa corporal con tus levantamientos",
  mid: {
    title: "Tus medidas convertidas en tendencia",
    body: "Registra cintura y cuello en {app} y un toque guarda la grasa corporal de hoy, para que calorías, FFMI y notas del coach sigan siendo precisos.",
    button: "Empieza gratis",
  },
  end: {
    title: "Pierde grasa, conserva músculo",
    body: "{app} planifica tu entrenamiento según recuperación y progreso, y el coach avisa cuando la cintura o la grasa corporal se mueven en la dirección equivocada.",
  },
  faq: [
    [
      "¿Qué precisión tiene el método de cinta?",
      "En la mayoría de la gente queda dentro de 3 a 4 puntos porcentuales de un escáner DEXA. Suele marcar un poco alto en deportistas muy musculados, porque un cuello grueso y una cintura musculosa parecen grasa a la fórmula. Medido igual cada vez, sirve para ver cambios.",
    ],
    [
      "¿Dónde mido?",
      "Cintura a la altura del ombligo, relajada, tras exhalar. Cuello justo debajo de la nuez de Adán, con la cinta ligeramente inclinada al frente. Las mujeres también miden caderas en el punto más ancho. Toma cada medida tres veces y usa la del medio.",
    ],
    [
      "¿Qué porcentaje de grasa es saludable?",
      "El American Council on Exercise sitúa la media en unos 18–24 % en hombres y 25–31 % en mujeres, «en forma» en 14–17 % y 21–24 %, y atletas aún más bajo. La grasa esencial ronda 2–5 % en hombres y 10–13 % en mujeres.",
    ],
    [
      "¿Con qué frecuencia debo medir?",
      "Cada una o dos semanas, a la misma hora y antes de comer. Los cambios día a día son sobre todo agua.",
    ],
  ],
  more: {
    heading: "La fórmula",
    paragraphs: [
      "El método lo publicaron Hodgdon y Beckett para la Marina de EE. UU. en 1984. En hombres, la grasa corporal es 495 ÷ (1,0324 − 0,19077 × log(cintura − cuello) + 0,15456 × log(altura)) − 450, en centímetros. En mujeres usa cintura + caderas − cuello, con sus propias constantes. Las pulgadas se convierten primero a centímetros.",
    ],
  },
  reading: [
    { href: "/es/tools/ffmi-calculator/", label: "la calculadora de FFMI" },
    { href: "/es/tools/tdee-calculator/", label: "la calculadora de TDEE" },
    { href: "/es/tools/macro-calculator/", label: "la calculadora de macros" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "Calculadora FFMI: índice de masa sin grasa",
  description:
    "Calcula tu índice de masa libre de grasa a partir de peso, altura y grasa corporal, normalizado a 1,8 m, con franjas para hombres y mujeres y cuánta masa magra falta para la siguiente.",
  name: "Calculadora FFMI",
  intro:
    "Índice de masa libre de grasa: cuánto músculo llevas para tu altura, algo que el IMC no distingue, y cuánta masa magra hace falta para la siguiente franja.",
  sticky: "Mira crecer tu masa magra",
  mid: {
    title: "Tu FFMI, a partir de tus pesajes",
    body: "{app} calcula tu FFMI con tu último pesaje y grasa corporal, y te dice cuánta masa magra falta para la siguiente franja.",
    button: "Empieza gratis",
  },
  end: {
    title: "Construye músculo y consérvalo",
    body: "{app} planifica el entrenamiento en bloques, sube peso y repeticiones cuando te lo hayas ganado y hace deload antes de que la fatiga te cueste progreso.",
  },
  faq: [
    [
      "¿Qué FFMI es bueno?",
      "En hombres, unos 18–20 es media, 20–22 por encima de la media, 22–23 excelente y 23–25 superior. En mujeres las franjas rondan 4 puntos menos. Son guías orientativas que usan los deportistas.",
    ],
    [
      "¿Cuál es el límite FFMI «natural»?",
      "Un estudio de 1995 de Kouri y colaboradores vio que deportistas sin dopaje rara vez superaban un FFMI normalizado de 25, mientras que muchos que usaron esteroides sí. Algunas personas lo superan sin dopaje: es una guía, no una prueba.",
    ],
    [
      "¿Qué significa FFMI normalizado?",
      "Quien es más alto lleva más masa magra para su estatura, así que la cifra normalizada suma 6,1 × (1,8 − tu altura en metros). Eso hace comparables a deportistas de distintas alturas.",
    ],
    [
      "¿Por qué FFMI en lugar de IMC?",
      "El IMC no distingue músculo de grasa; deportistas musculosos suelen salir con sobrepeso. El FFMI solo cuenta masa magra.",
    ],
  ],
  more: {
    heading: "Cómo se calcula",
    paragraphs: [
      "La masa magra es tu peso × (1 − grasa corporal ÷ 100). El FFMI es masa magra en kilogramos dividida por altura en metros al cuadrado, y el FFMI normalizado suma 6,1 × (1,8 − altura). Libras y pulgadas se convierten antes. Solo es tan bueno como tu cifra de grasa corporal: mídela igual cada vez.",
    ],
  },
  reading: [
    { href: "/es/tools/body-fat-calculator/", label: "la calculadora de grasa corporal" },
    { href: "/es/tools/macro-calculator/", label: "la calculadora de macros" },
    { href: "/es/tools/strength-standards/", label: "estándares de fuerza" },
  ],
};

const hrPage: ToolPageText = {
  title: "Calculadora de zonas de frecuencia cardiaca: tus cinco zonas",
  description:
    "Calcula tu frecuencia cardiaca máxima por edad y tus cinco zonas de entrenamiento, como porcentaje del máximo o de la reserva cardiaca con tu frecuencia en reposo.",
  name: "Calculadora de zonas de frecuencia cardiaca",
  intro:
    "Tu frecuencia cardiaca máxima y cinco zonas de entrenamiento, por edad o con tu propio máximo, con reserva cardiaca si conoces tu frecuencia en reposo.",
  sticky: "Frecuencia cardiaca en cada serie",
  mid: {
    title: "Frecuencia cardiaca en vivo mientras levantas",
    body: "{app} lee una banda de pecho o tu reloj en los entrenamientos, muestra la frecuencia en cada serie y puede acortar el descanso cuando ya te has recuperado.",
    button: "Empieza gratis",
  },
  end: {
    title: "Descansa lo que necesites, no más",
    body: "{app} cronometra el descanso, lee tu recuperación con la frecuencia cardiaca y el sueño, y ajusta el entrenamiento del día.",
  },
  faq: [
    [
      "¿Cómo se calcula la frecuencia cardiaca máxima?",
      "Por edad con la fórmula de Tanaka, 208 − 0,7 × edad, más precisa en adultos que la antigua 220 − edad. Las fórmulas pueden variar unos 10 lpm; si un esfuerzo duro te ha llevado más arriba, usa ese número.",
    ],
    [
      "¿Qué es la reserva cardiaca?",
      "La diferencia entre tu frecuencia en reposo y la máxima. Las zonas calculadas desde ella (método de Karvonen) siguen tu condición: si baja la frecuencia en reposo, se mueven las zonas.",
    ],
    [
      "¿Para qué sirven las cinco zonas?",
      "Zona 1 recuperación y calentamientos, zona 2 cardio fácil con el que podrías hablar, zona 3 trabajo constante más duro, zona 4 intervalos intensos y zona 5 esfuerzos máximos de uno o dos minutos.",
    ],
    [
      "¿Cómo ayuda la frecuencia cardiaca al peso?",
      "Entre series pesadas, que la frecuencia vuelva a unos el tope de la zona 2 es buena señal de que puedes con la siguiente. También muestra lo duro que fue un circuito o un finisher de acondicionamiento.",
    ],
  ],
  more: {
    heading: "Las zonas",
    paragraphs: [
      "Las zonas van del 50–60, 60–70, 70–80, 80–90 y 90–100 % de la frecuencia cardiaca máxima. Con reserva cardiaca, cada porcentaje es de la brecha entre reposo y máximo, sumado a tu frecuencia en reposo.",
    ],
  },
  reading: [
    { href: "/es/tools/interval-timer/", label: "el temporizador de intervalos" },
    { href: "/es/tools/tdee-calculator/", label: "la calculadora de TDEE" },
    { href: "/blog/", label: "el blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Temporizador de intervalos: EMOM, Tabata y rondas personalizadas",
  description:
    "Temporizador de intervalos en línea gratis para EMOM, Tabata y tus propias rondas de trabajo y descanso, con cuenta atrás, sonidos antes de cada cambio y sin registro.",
  name: "Temporizador de intervalos",
  intro:
    "EMOM, Tabata o tus rondas de trabajo y descanso, con cuenta atrás de cinco segundos y sonido antes de cada cambio. Sigue el tiempo aunque la pestaña esté en segundo plano.",
  sticky: "El temporizador que se pone solo",
  mid: {
    title: "Un temporizador de descanso que arranca solo",
    body: "En {app} el temporizador de descanso empieza al registrar una serie, cuenta en la pantalla de bloqueo y el reloj, y el temporizador de intervalos está a un toque.",
    button: "Empieza gratis",
  },
  end: {
    title: "Termina fuerte",
    body: "{app} planifica tus levantamientos y añade finishers de acondicionamiento cuando hay tiempo, con cada serie y ronda registrada.",
  },
  faq: [
    [
      "¿Qué es un EMOM?",
      "Every minute on the minute: al inicio de cada minuto haces una serie y descansas lo que quede del minuto. Series más rápidas, más descanso. Diez rondas son diez minutos.",
    ],
    [
      "¿Qué es un entrenamiento Tabata?",
      "Ocho rondas de 20 segundos de trabajo intenso y 10 de descanso, cuatro minutos en total. Viene del estudio de 1996 de Izumi Tabata sobre entrenamiento por intervalos.",
    ],
    [
      "¿El temporizador sigue si cambio de pestaña?",
      "Sí. Calcula dónde estás a partir de la hora de inicio, así que una pestaña en segundo plano o una pantalla apagada no lo desajusta. Los sonidos pueden esperar hasta que vuelvas, según el navegador.",
    ],
    ["¿Cuesta algo?", "No. Es gratis, no pide cuenta, y nada de lo que escribes se guarda ni se envía."],
  ],
  reading: [
    { href: "/es/tools/heart-rate-zone-calculator/", label: "la calculadora de zonas de frecuencia cardiaca" },
    { href: "/es/tools/warm-up-calculator/", label: "la calculadora de calentamiento" },
    { href: "/blog/", label: "el blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Calculadora de máximo de entrenamiento: olas de cuatro semanas",
  description:
    "Calcula tu máximo de entrenamiento y cada serie principal para olas de cuatro semanas en sentadilla, banca, peso muerto y press: series de 5, de 3, 5-3-1 y una semana ligera.",
  name: "Calculadora de máximo de entrenamiento",
  intro:
    "Tu máximo de entrenamiento y cada serie principal para olas de cuatro semanas en sentadilla, press de banca, peso muerto y press militar, redondeado a discos que puedas cargar.",
  sticky: "Olas que se mueven solas",
  mid: {
    title: "Todo el programa, hecho por ti",
    body: "El programa gratis Olas de máximo de entrenamiento de {app} calcula estas series cada semana, registra las repeticiones de la última serie y sube el máximo de entrenamiento cuando te lo hayas ganado.",
    button: "Empieza gratis",
  },
  end: {
    title: "Lento, constante, fuerte",
    body: "{app} ejecuta programas fijos como este gratis, con los discos dibujados en cada serie y un temporizador de descanso que arranca solo.",
  },
  faq: [
    [
      "¿Qué es un máximo de entrenamiento?",
      "Un número un poco por debajo de tu repetición máxima real, normalmente el 90 %, del que salen todos los porcentajes de la semana. Empezar por debajo de tu mejor marca deja margen para progresar meses.",
    ],
    [
      "¿Cómo van las cuatro semanas?",
      "Semana 1: tres series de 5 al 65, 75 y 85 % del máximo de entrenamiento. Semana 2: series de 3 al 70, 80 y 90 %. Semana 3: 5, 3 y 1 al 75, 85 y 95 %. La última serie de cada una es tantas repeticiones limpias como puedas. Semana 4: ligera, al 40–60 %.",
    ],
    [
      "¿Cuándo subo el máximo de entrenamiento?",
      "Tras cada cuatro semanas: unos 2,5 kg (5 lb) en banca y press y 5 kg (10 lb) en sentadilla y peso muerto. Si no llegas a las repeticiones en las últimas series, bájalo al 90 % de donde estaba.",
    ],
    [
      "¿De dónde viene esto?",
      "Las olas siguen un programa popular de Jim Wendler; el nombre le pertenece a su dueño. Esta calculadora y nuestro programa son nuestra propia versión de la idea.",
    ],
  ],
  reading: [
    { href: "/es/tools/one-rep-max-calculator/", label: "la calculadora de repetición máxima" },
    { href: "/es/tools/plate-calculator/", label: "la calculadora de discos" },
    { href: "/es/tools/warm-up-calculator/", label: "la calculadora de calentamiento" },
  ],
};

export const ES_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "Tu repetición máxima ({unit})",
      maxAria: "repetición máxima",
      show: "Mostrar",
      pct: "% del máximo",
      captionWeight:
        "Peso en {unit}, redondeado al {step} más cercano para cada serie (filas: repeticiones; columnas: RPE, con repeticiones en reserva debajo).",
      captionPct:
        "Porcentaje de tu repetición máxima para cada serie (filas: repeticiones; columnas: RPE, con repeticiones en reserva debajo).",
      reps: "Reps",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "Unidades y sexo",
      man: "Hombre",
      woman: "Mujer",
      lift: "Levantamiento",
      lifts: {
        "back-squat": "Sentadilla",
        "bench-press": "Banca",
        deadlift: "Peso muerto",
        "overhead-press": "Press",
        "barbell-row": "Remo",
      },
      bw: "Peso corporal ({unit})",
      bwAria: "peso corporal",
      age: "Edad",
      ageAria: "edad",
      weight: "Peso levantado ({unit})",
      weightAria: "peso levantado",
      reps: "Repeticiones (al fallo)",
      repsAria: "repeticiones",
      e1rm: "Repetición máxima estimada {weight}",
      noE1rm: "–",
      standing: "Más fuerte que alrededor del {n} % de deportistas entrenados como tú",
      enterSet: "Escribe una serie para ver dónde quedas",
      tableCaption: "Repetición máxima estimada en cada percentil, para tu peso corporal, edad y sexo",
      typical: "50.º (intermedio típico)",
      nth: "{n}.º",
      note: "Estimación a partir de estándares típicos, no un ranking de personas reales. Compara en condiciones similares: mismo peso corporal y ajustado por edad y sexo.",
      nextGoal: "+{gap} en tu estimación alcanza el percentil {n}.",
      topBand: "Eso supera el percentil 95, lo más alto de esta tabla. Muy fuerte: ahora mantenlo.",
      median: "El levantador mediano de Liftsmith de tu sexo y peso corporal estima {weight} (de {n} levantadores).",
      medianBehind: "Te faltan {gap}.",
      medianPast: "Lo superas por {gap}.",
      medianLevel: "Estás a su nivel.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "Unidades",
      cm: "Centímetros",
      inches: "Pulgadas",
      sex: "Sexo",
      female: "Mujer",
      male: "Hombre",
      height: "Altura",
      waist: "Cintura, a la altura del ombligo",
      neck: "Cuello, debajo de la nuez de Adán",
      hips: "Caderas, en el punto más ancho",
      check: "Revisa las medidas",
      women: "mujeres",
      men: "hombres",
      range: "{from}–{to} %",
      andUp: "{from} % o más",
      note: "Categorías del American Council on Exercise. El método de cinta suele quedar dentro de 3 a 4 puntos de un DEXA; marca un poco alto en deportistas muy musculosos.",
      labels: {
        essential: "Grasa esencial",
        athletic: "Atlético",
        fit: "En forma",
        average: "Media",
        high: "Alto",
      },
    },
  },
  "ffmi-calculator": {
    page: ffmiPage,
    ui: {
      units: "Unidades",
      metric: "Métrico",
      imperial: "Imperial",
      sex: "Sexo",
      female: "Mujer",
      male: "Hombre",
      weightKg: "Peso (kg)",
      weightLb: "Peso (lb)",
      heightCm: "Altura (cm)",
      heightIn: "Altura (in)",
      fat: "Grasa corporal (%)",
      lean: "Masa magra {lean}.",
      before: "Antes del ajuste por altura: {n}.",
      next: "Unos {lean} más de masa magra llegan a {band}.",
      women: "mujeres",
      men: "hombres",
      under: "por debajo de {n}",
      range: "{from}–{to}",
      andUp: "{n} o más",
      labels: {
        below: "Por debajo de la media",
        average: "Media",
        above: "Por encima de la media",
        excellent: "Excelente",
        superior: "Superior",
        rare: "Raro sin dopaje",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "Edad",
      max: "Frecuencia cardiaca máxima (lpm)",
      estimated: "Estimada por edad: 208 − 0,7 × {age} = {max}.",
      own: "Tu propio número.",
      useEstimate: "Usar la estimación",
      method: "Método",
      ofMax: "% del máximo",
      reserve: "Reserva cardiaca",
      resting: "Frecuencia en reposo (lpm)",
      zone: "Zona {n} · {name}",
      underZone2: "Entre series pesadas, empieza la siguiente cuando vuelvas por debajo de unos {bpm} lpm, el tope de la zona 2.",
      zones: [
        ["Recuperación", "Calentamientos, vuelta a la calma y caminar entre series."],
        ["Resistencia", "Cardio fácil con el que podrías hablar, base para recuperarte entre series."],
        ["Tempo", "Cardio constante que se siente como trabajo."],
        ["Umbral", "Intervalos y circuitos duros."],
        ["Máximo", "Esfuerzos al máximo, uno o dos minutos como mucho."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "Tipo",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "Propias" },
      every: "Cada (segundos)",
      work: "Trabajo (segundos)",
      rest: "Descanso (segundos)",
      rounds: "Rondas",
      total: "Total {time}, con cuenta atrás de 5 segundos.",
      phases: { ready: "Prepárate", work: "Trabajo", rest: "Descanso", done: "Hecho" },
      waiting: "Listo cuando tú",
      roundOf: "Ronda {round} de {of}",
      workRound: "Trabajo, ronda {round} de {of}",
      start: "Iniciar",
      pause: "Pausa",
      resume: "Reanudar",
      reset: "Reiniciar",
      again: "Empezar de nuevo",
      finished: "Rondas: {rounds} · Trabajo: {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "Unidades",
      tm: "Máximo de entrenamiento",
      pct90: "90 % del máximo",
      pct85: "85 % del máximo",
      hint: "Empieza al 90 %. Si la última serie de la semana 3 no consigue el single con repeticiones de sobra, usa el 85 %.",
      lifts: ["Sentadilla", "Press de banca", "Peso muerto", "Press militar"],
      max: "Máximo de {name} ({unit})",
      tmLine: "Máximo de entrenamiento {weight} {unit}",
      weeks: ["Semana 1: series de 5", "Semana 2: series de 3", "Semana 3: 5, 3 y 1", "Semana 4: semana ligera"],
      caption: "{name}: cuatro semanas de series principales",
      bump: "El «+» significa tantas repeticiones limpias como puedas. Suma 2,5 kg (5 lb) al máximo de entrenamiento de press y banca y 5 kg (10 lb) a sentadilla y peso muerto tras cada cuatro semanas.",
    },
  },
};
