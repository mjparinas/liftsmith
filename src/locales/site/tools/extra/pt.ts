import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// Sete ferramentas do lote 3 (você). Mesma forma que extra/en.ts.
const rpePage: ToolPageText = {
  title: "Tabela de RPE: peso para cada repetição e RPE",
  description:
    "Tabela de RPE e RIR: informe sua repetição máxima e veja o peso de 1 a 12 repetições entre RPE 6,5 e 10, ou a porcentagem do seu máximo em cada uma.",
  name: "Tabela de RPE",
  intro: "Quão pesado deve ser um conjunto de 5 a RPE 8? Informe sua repetição máxima e leia o peso na tabela, ou mude para porcentagens.",
  sticky: "O peso de cada série, calculado",
  mid: {
    title: "Deixe a tabela na academia",
    body: "O {app} define o peso de cada série a partir do alvo de repetições em reserva e ajusta conforme a série anterior.",
    button: "Planejar meu treino",
  },
  end: {
    title: "Treine por esforço, sem matemática",
    body: "O {app} planeja suas séries por repetições em reserva, reduz o alvo ao longo de cada bloco e sobe o peso quando você merece.",
  },
  faq: [
    [
      "O que significa RPE no treino?",
      "Taxa de esforço percebido: o quão difícil foi um conjunto numa escala de 1 a 10. No treino, RPE 10 é não conseguir mais uma repetição, RPE 9 é uma ainda dava, RPE 8 são duas, e assim por diante.",
    ],
    [
      "Qual a diferença entre RPE e RIR?",
      "Medem a mesma coisa pelos lados opostos. RIR são as repetições em reserva. RPE é 10 menos o RIR, então RPE 8 é RIR 2. Muita gente acha mais fácil contar o que sobrou do que avaliar o esforço.",
    ],
    [
      "Em que RPE devo treinar?",
      "A maioria das séries de trabalho fica entre RPE 7 e 9 (1 a 3 repetições em reserva). Dá para ganhar força e músculo e ainda recuperar para a próxima sessão. Guarde RPE 10 para testes ocasionais.",
    ],
    [
      "Por que a tabela não bate com minhas séries reais?",
      "A tabela vem de fórmulas de repetição máxima, que servem para a maioria em certos levantamentos, mas não para todo mundo. Se você é melhor em repetições altas do que a tabela prevê, confie nas suas séries.",
    ],
  ],
  more: {
    heading: "Como usar uma tabela de RPE",
    paragraphs: [
      "Ache a linha das repetições que você faz e a coluna do esforço que quer. A célula é o peso. Um conjunto de 5 a RPE 8 é na prática um esforço de 7 repetições (5 feitas, 2 em reserva), o peso que você levantaria 7 vezes até a falha.",
      "Os números vêm da mesma estimativa da nossa calculadora de 1RM: média de Brzycki, Epley e uma equação mais nova dependente do peso até 10 repetições à falha, e Mayhew, Wathan e a equação nova acima disso. Meios passos (RPE 8,5) significam “talvez mais uma repetição”.",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "repetições em reserva" },
    { href: "/pt/tools/one-rep-max-calculator/", label: "calculadora de 1RM" },
    { href: "/blog/should-you-train-to-failure/", label: "você deve treinar até a falha?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Padrões de força: o quão forte eu sou?",
  description:
    "Veja como seu supino, agachamento, levantamento terra, desenvolvimento ou remada se compara com quem treina do seu peso, idade e sexo, a partir de qualquer série.",
  name: "Padrões de força",
  intro:
    "O quão forte eu sou? Informe uma série recente de um grande levantamento e veja onde você fica entre quem treina como você: mesmo peso corporal, ajustado para idade e sexo.",
  sticky: "Acompanhe sua pontuação de força",
  mid: {
    title: "Veja sua posição subir",
    body: "O {app} pontua cada levantamento que você registra pelos mesmos padrões, para ver o que está à frente e o que precisa de trabalho.",
    button: "Comece a registrar grátis",
  },
  end: {
    title: "Feche as lacunas na sua força",
    body: "O {app} vê quais levantamentos ficam atrás e planeja mais trabalho para esses músculos, com o peso certo em cada série.",
  },
  faq: [
    [
      "Qual é um bom supino para o meu peso?",
      "Quem treina há um ou dois anos costuma supinar um pouco acima do peso corporal em uma repetição se for homem, e cerca de dois terços se for mulher. Escolha Supino acima para ver os números do seu peso e idade.",
    ],
    [
      "Por que o peso corporal importa?",
      "Quem pesa mais levanta mais em termos absolutos, então comparar o agachamento de alguém de 60 kg com o de 100 kg não é justo. Os padrões escalam com seu peso.",
    ],
    [
      "Por que ajustar para idade e sexo?",
      "A força atinge o pico por volta dos 23 a 40 anos e cai devagar depois; mulheres costumam levantar cerca de três quartos do que homens do mesmo peso no inferior e dois terços no superior. O ajuste compara você com pessoas parecidas.",
    ],
    [
      "Isso é um ranking de pessoas reais?",
      "Não. É uma estimativa a partir de padrões típicos: um modelo de onde quem treina se situa, não um banco de dados de levantamentos reais. Use para ver o que está à frente e o que atrasa, não como posição exata.",
    ],
  ],
  more: {
    heading: "Como os padrões funcionam",
    paragraphs: [
      "Sua série vira uma repetição máxima estimada, como na calculadora de 1RM. Isso é comparado ao que um intermediário típico do seu peso levanta no mesmo exercício, ajustado para idade (um pouco abaixo dos 23, cerca de 1,2% ao ano depois dos 40, mais depois dos 60) e sexo. Quem treina se espalha em torno desse padrão, então o resultado é a fatia deles em que você provavelmente é mais forte.",
      "A tabela mostra a repetição máxima em cada passo dessa distribuição para você. O percentil 50 é o intermediário típico; o 90 é alguém forte depois de anos de treino constante.",
    ],
  },
  reading: [
    { href: "/pt/tools/one-rep-max-calculator/", label: "calculadora de 1RM" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "encontrar seus pesos iniciais" },
    { href: "/blog/strength-training-over-40/", label: "treino de força depois dos 40" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Calculadora de gordura corporal: método da fita métrica",
  description:
    "Estime sua porcentagem de gordura a partir da cintura, pescoço, quadril e altura com o método da Marinha dos EUA, em centímetros ou polegadas, com as categorias usuais.",
  name: "Calculadora de gordura corporal",
  intro: "Sua porcentagem de gordura a partir de uma fita e da altura, com o método da Marinha dos EUA: sem balança, adipômetro ou scan.",
  sticky: "Acompanhe a gordura junto com os levantamentos",
  mid: {
    title: "Suas medidas viram tendência",
    body: "Registre cintura e pescoço no {app} e um toque salva a gordura de hoje, mantendo calorias, FFMI e notas do coach corretos.",
    button: "Começar grátis",
  },
  end: {
    title: "Perder gordura, manter músculo",
    body: "O {app} planeja o treino em torno da recuperação e do progresso, e o coach percebe quando a cintura ou a gordura vai na direção errada.",
  },
  faq: [
    [
      "Quão preciso é o método da fita?",
      "Para a maioria fica dentro de 3 a 4 pontos percentuais de um DEXA. Tende a marcar um pouco alto em quem é muito musculoso, porque pescoço grosso e cintura musculosa parecem gordura na fórmula. Medindo do mesmo jeito toda vez, serve bem para ver mudança.",
    ],
    [
      "Onde medir?",
      "Cintura no umbigo, relaxado, depois de soltar o ar. Pescoço logo abaixo da maçã de Adão, com a fita inclinada na frente. Mulheres também medem o quadril no ponto mais largo. Faça cada medida três vezes e use o valor do meio.",
    ],
    [
      "Qual é uma porcentagem de gordura saudável?",
      "O American Council on Exercise coloca a média em cerca de 18 a 24% para homens e 25 a 31% para mulheres, em forma de 14 a 17% e 21 a 24%, e atletas ainda mais baixo. Gordura essencial é cerca de 2 a 5% para homens e 10 a 13% para mulheres.",
    ],
    [
      "Com que frequência medir?",
      "A cada uma ou duas semanas, no mesmo horário e antes de comer. Mudanças de dia para dia são sobretudo água.",
    ],
  ],
  more: {
    heading: "A fórmula",
    paragraphs: [
      "O método foi publicado por Hodgdon e Beckett para a Marinha dos EUA em 1984. Para homens, gordura é 495 ÷ (1,0324 − 0,19077 × log(cintura − pescoço) + 0,15456 × log(altura)) − 450, em centímetros. Para mulheres usa cintura + quadril − pescoço, com constantes próprias. Polegadas viram centímetros primeiro.",
    ],
  },
  reading: [
    { href: "/pt/tools/ffmi-calculator/", label: "calculadora de FFMI" },
    { href: "/pt/tools/tdee-calculator/", label: "calculadora de TDEE" },
    { href: "/pt/tools/macro-calculator/", label: "calculadora de macros" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "Calculadora de FFMI: índice de massa magra",
  description:
    "Calcule seu índice de massa magra a partir do peso, altura e gordura corporal, normalizado para 1,8 m, com faixas para homens e mulheres e quanta massa magra falta para a próxima.",
  name: "Calculadora de FFMI",
  intro:
    "Índice de massa magra: quanto músculo você carrega para a altura, o que o IMC não diz, e quanta massa magra falta para a próxima faixa.",
  sticky: "Veja a massa magra crescer",
  mid: {
    title: "Seu FFMI, das suas próprias pesagens",
    body: "O {app} calcula seu FFMI da pesagem e gordura mais recentes e diz quanta massa magra falta para a próxima faixa.",
    button: "Começar grátis",
  },
  end: {
    title: "Construa o músculo e mantenha",
    body: "O {app} planeja em blocos, sobe peso e repetições quando você merece e deload antes que a fadiga custe caro.",
  },
  faq: [
    [
      "O que é um bom FFMI?",
      "Para homens, cerca de 18 a 20 é médio, 20 a 22 acima da média, 22 a 23 excelente e 23 a 25 superior. As faixas femininas ficam cerca de 4 pontos mais baixas. São guias aproximados que quem treina usa.",
    ],
    [
      "Qual é o limite natural de FFMI?",
      "Um estudo de 1995 de Kouri e colegas viu que quem treina sem drogas raramente passa de FFMI normalizado 25, enquanto muitos que usaram esteroides passaram. Algumas pessoas passam naturalmente, então é guia, não teste.",
    ],
    [
      "O que significa FFMI normalizado?",
      "Pessoas mais altas carregam mais massa magra para a altura, então a figura normalizada soma 6,1 × (1,8 − sua altura em metros). Isso torna comparáveis alturas diferentes.",
    ],
    [
      "Por que FFMI em vez de IMC?",
      "O IMC não separa músculo de gordura, então quem é musculoso muitas vezes aparece com sobrepeso. O FFMI conta só massa magra e mostra o músculo.",
    ],
  ],
  more: {
    heading: "Como é calculado",
    paragraphs: [
      "Massa magra é seu peso × (1 − gordura ÷ 100). FFMI é massa magra em quilos dividida pela altura em metros ao quadrado, e FFMI normalizado soma 6,1 × (1,8 − altura). Libras e polegadas viram métrico primeiro. Só vale tanto quanto sua gordura corporal; meça sempre do mesmo jeito.",
    ],
  },
  reading: [
    { href: "/pt/tools/body-fat-calculator/", label: "calculadora de gordura corporal" },
    { href: "/pt/tools/macro-calculator/", label: "calculadora de macros" },
    { href: "/pt/tools/strength-standards/", label: "padrões de força" },
  ],
};

const hrPage: ToolPageText = {
  title: "Calculadora de zonas de frequência cardíaca: suas cinco zonas",
  description:
    "Calcule sua frequência cardíaca máxima pela idade e suas cinco zonas de treino, como fração do máximo ou da reserva cardíaca com o repouso.",
  name: "Calculadora de zonas cardíacas",
  intro:
    "Sua frequência máxima e cinco zonas de treino, pela idade ou pelo seu próprio máximo, com reserva cardíaca se você souber o repouso.",
  sticky: "Frequência cardíaca em cada série",
  mid: {
    title: "Frequência cardíaca ao vivo enquanto você levanta",
    body: "O {app} lê um cinta peitoral ou o relógio nos treinos, mostra a frequência em cada série e pode encerrar o descanso cedo quando você se recuperou.",
    button: "Começar grátis",
  },
  end: {
    title: "Descanse o tempo certo, não mais",
    body: "O {app} cronometra o descanso, lê a recuperação pela frequência e pelo sono e ajusta o treino do dia.",
  },
  faq: [
    [
      "Como se calcula a frequência máxima?",
      "Pela idade com a fórmula de Tanaka, 208 − 0,7 × idade, mais precisa para adultos que a antiga 220 − idade. As fórmulas podem errar 10 bpm; se um esforço forte já te levou mais alto, use esse número.",
    ],
    [
      "O que é reserva cardíaca?",
      "A diferença entre repouso e máximo. Zonas calculadas por ela (método de Karvonen) acompanham seu condicionamento: quando o repouso cai, as zonas mudam.",
    ],
    [
      "Para que servem as cinco zonas?",
      "Zona 1 é recuperação e aquecimento, 2 cardio leve em que dá para conversar, 3 trabalho constante mais duro, 4 intervalos pesados e 5 esforços máximos de um ou dois minutos.",
    ],
    [
      "Como a frequência cardíaca ajuda no treino com pesos?",
      "Entre séries pesadas, a frequência voltar perto do topo da zona 2 é bom sinal de que você está pronto para a próxima. Também mostra o quão duro foi um circuito ou finalizador.",
    ],
  ],
  more: {
    heading: "As zonas",
    paragraphs: [
      "As zonas vão de 50 a 60, 60 a 70, 70 a 80, 80 a 90 e 90 a 100% da frequência máxima. Com reserva cardíaca, cada porcentagem é da lacuna entre repouso e máximo, somada ao repouso.",
    ],
  },
  reading: [
    { href: "/pt/tools/interval-timer/", label: "cronômetro de intervalos" },
    { href: "/pt/tools/tdee-calculator/", label: "calculadora de TDEE" },
    { href: "/blog/", label: "o blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Cronômetro de intervalos: EMOM, Tabata e rounds personalizados",
  description:
    "Cronômetro online gratuito para EMOM, Tabata e seus próprios rounds de trabalho e descanso, com contagem regressiva, sons antes de cada mudança e sem cadastro.",
  name: "Cronômetro de intervalos",
  intro:
    "EMOM, Tabata ou seus próprios rounds de trabalho e descanso, com contagem de cinco segundos e som antes de cada mudança. Mantém o tempo mesmo em uma aba em segundo plano.",
  sticky: "O cronômetro que começa sozinho",
  mid: {
    title: "Um descanso que começa sozinho",
    body: "No {app} o cronômetro de descanso começa no momento em que você registra a série, conta na tela de bloqueio e no relógio, e o cronômetro de intervalos fica a um toque.",
    button: "Começar grátis",
  },
  end: {
    title: "Termine forte",
    body: "O {app} planeja seus levantamentos e acrescenta finalizadores de condicionamento quando há tempo, registrando cada série e round.",
  },
  faq: [
    [
      "O que é um EMOM?",
      "Every minute on the minute: no início de cada minuto você faz uma série e descansa o que sobrar. Séries mais rápidas dão mais descanso. Dez rounds são dez minutos.",
    ],
    [
      "O que é um treino Tabata?",
      "Oito rounds de 20 segundos de trabalho intenso e 10 de descanso, quatro minutos no total. Vem do estudo de 1996 de Izumi Tabata sobre treino intervalado.",
    ],
    [
      "O cronômetro continua se eu mudar de aba?",
      "Sim. Ele calcula onde você está pelo horário de início, então aba em segundo plano ou tela apagada não atrapalha. Os sons podem esperar até você voltar, conforme o navegador.",
    ],
    ["Custa algo?", "Não. É grátis, não precisa de conta, e nada do que você digita é guardado ou enviado."],
  ],
  reading: [
    { href: "/pt/tools/heart-rate-zone-calculator/", label: "calculadora de zonas cardíacas" },
    { href: "/pt/tools/warm-up-calculator/", label: "calculadora de aquecimento" },
    { href: "/blog/", label: "o blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Calculadora de máximo de treino: ondas de quatro semanas",
  description:
    "Calcule seu máximo de treino e cada série principal para ondas de quatro semanas no agachamento, supino, levantamento terra e desenvolvimento: cinco, três, cinco-três-um e uma semana leve.",
  name: "Calculadora de máximo de treino",
  intro:
    "Seu máximo de treino e cada série principal para ondas de quatro semanas no agachamento, supino, levantamento terra e desenvolvimento, arredondado às anilhas que você consegue montar.",
  sticky: "Ondas que andam sozinhas",
  mid: {
    title: "O programa inteiro, rodando para você",
    body: "O programa gratuito Ondas de máximo de treino do {app} calcula essas séries cada semana, registra as repetições da última série e sobe o máximo de treino quando você merece.",
    button: "Começar grátis",
  },
  end: {
    title: "Devagar, firme, forte",
    body: "O {app} roda programas fixos como este de graça, com anilhas desenhadas em cada série e um descanso que começa sozinho.",
  },
  faq: [
    [
      "O que é um máximo de treino?",
      "Um número um pouco abaixo da sua repetição máxima real, em geral 90% dela, de onde saem todas as porcentagens da semana. Começar mais leve que o seu melhor deixa espaço para progredir por meses.",
    ],
    [
      "Como funcionam as quatro semanas?",
      "Semana 1 são três séries de cinco a 65, 75 e 85% do máximo de treino. Semana 2 são três a 70, 80 e 90%. Semana 3 é cinco, três e uma a 75, 85 e 95%. A última série de cada uma é o máximo de repetições limpas. Semana 4 é leve, de 40 a 60%.",
    ],
    [
      "Quando subo o máximo de treino?",
      "A cada quatro semanas: cerca de 2,5 kg (5 lb) no supino e desenvolvimento e 5 kg (10 lb) no agachamento e levantamento terra. Se faltar nas últimas séries, volte a 90% de onde estava.",
    ],
    [
      "De onde vem isso?",
      "As ondas seguem um programa popular de Jim Wendler; o nome pertence ao autor. Esta calculadora e nosso programa são nossa própria versão da ideia.",
    ],
  ],
  reading: [
    { href: "/pt/tools/one-rep-max-calculator/", label: "calculadora de 1RM" },
    { href: "/pt/tools/plate-calculator/", label: "calculadora de anilhas" },
    { href: "/pt/tools/warm-up-calculator/", label: "calculadora de aquecimento" },
  ],
};

export const PT_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "Sua repetição máxima ({unit})",
      maxAria: "repetição máxima",
      show: "Mostrar",
      pct: "% do máximo",
      captionWeight:
        "Peso em {unit}, arredondado ao {step} mais próximo em cada série (linhas: repetições; colunas: RPE, com repetições em reserva abaixo).",
      captionPct: "Fração da sua repetição máxima em cada série (linhas: repetições; colunas: RPE, com repetições em reserva abaixo).",
      reps: "Repetições",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "Unidades e sexo",
      man: "Homem",
      woman: "Mulher",
      lift: "Levantamento",
      lifts: {
        "back-squat": "Agachamento",
        "bench-press": "Supino",
        deadlift: "Levantamento terra",
        "overhead-press": "Desenvolvimento",
        "barbell-row": "Remada",
      },
      bw: "Peso corporal ({unit})",
      bwAria: "peso corporal",
      age: "Idade",
      ageAria: "idade",
      weight: "Peso levantado ({unit})",
      weightAria: "peso levantado",
      reps: "Repetições (até a falha)",
      repsAria: "repetições",
      e1rm: "Repetição máxima estimada {weight}",
      noE1rm: "–",
      standing: "Mais forte que cerca de {n}% de quem treina como você",
      enterSet: "Informe uma série para ver onde você está",
      tableCaption: "Repetição máxima estimada em cada percentil, para seu peso, idade e sexo",
      typical: "50º (intermediário típico)",
      nth: "{n}º",
      note: "Estimativa a partir de padrões típicos, não um ranking de pessoas reais. Compara semelhante com semelhante: mesmo peso corporal, ajustado para idade e sexo.",
      nextGoal: "+{gap} na sua estimativa alcança o {n}º percentil.",
      topBand: "Isso passa do 95º percentil, o topo desta tabela. Muito forte: agora mantenha.",
      median: "O praticante mediano do Liftsmith do seu sexo e peso corporal estima {weight} (de {n} praticantes).",
      medianBehind: "Faltam {gap}.",
      medianPast: "Você está {gap} acima.",
      medianLevel: "Você está no mesmo nível.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "Unidades",
      cm: "Centímetros",
      inches: "Polegadas",
      sex: "Sexo",
      female: "Mulher",
      male: "Homem",
      height: "Altura",
      waist: "Cintura, no umbigo",
      neck: "Pescoço, abaixo da maçã de Adão",
      hips: "Quadril, no ponto mais largo",
      check: "Confira as medidas",
      women: "mulheres",
      men: "homens",
      range: "{from}–{to}%",
      andUp: "{from}% ou mais",
      note: "Categorias do American Council on Exercise. O método da fita costuma ficar dentro de 3 a 4 pontos de um DEXA; marca um pouco alto em quem é muito musculoso.",
      labels: {
        essential: "Gordura essencial",
        athletic: "Atlético",
        fit: "Em forma",
        average: "Média",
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
      female: "Mulher",
      male: "Homem",
      weightKg: "Peso (kg)",
      weightLb: "Peso (lb)",
      heightCm: "Altura (cm)",
      heightIn: "Altura (polegadas)",
      fat: "Gordura corporal (%)",
      lean: "Massa magra {lean}.",
      before: "Antes do ajuste de altura: {n}.",
      next: "Cerca de {lean} a mais de massa magra chega a {band}.",
      women: "mulheres",
      men: "homens",
      under: "abaixo de {n}",
      range: "{from}–{to}",
      andUp: "{n} ou mais",
      labels: {
        below: "Abaixo da média",
        average: "Média",
        above: "Acima da média",
        excellent: "Excelente",
        superior: "Superior",
        rare: "Raro sem drogas",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "Idade",
      max: "Frequência cardíaca máxima (bpm)",
      estimated: "Estimada pela idade: 208 − 0,7 × {age} = {max}.",
      own: "Seu próprio número.",
      useEstimate: "Usar a estimativa",
      method: "Método",
      ofMax: "% do máximo",
      reserve: "Reserva cardíaca",
      resting: "Frequência em repouso (bpm)",
      zone: "Zona {n} · {name}",
      underZone2: "Entre séries pesadas, comece a próxima quando voltar para perto de {bpm} bpm, o topo da zona 2.",
      zones: [
        ["Recuperação", "Aquecimento, desaquecimento e caminhada entre séries."],
        ["Resistência", "Cardio leve em que dá para conversar, base para recuperar entre séries."],
        ["Ritmo", "Cardio constante que parece trabalho."],
        ["Limiar", "Intervalos pesados e circuitos."],
        ["Máximo", "Esforços máximos, no máximo um ou dois minutos."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "Tipo",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "Personalizado" },
      every: "A cada (segundos)",
      work: "Trabalho (segundos)",
      rest: "Descanso (segundos)",
      rounds: "Rounds",
      total: "Total {time}, com contagem de 5 segundos.",
      phases: { ready: "Prepare-se", work: "Trabalho", rest: "Descanso", done: "Fim" },
      waiting: "Pronto quando você estiver",
      roundOf: "Round {round} de {of}",
      workRound: "Trabalho, round {round} de {of}",
      start: "Iniciar",
      pause: "Pausar",
      resume: "Retomar",
      reset: "Zerar",
      again: "Começar de novo",
      finished: "Rounds: {rounds} · Trabalho: {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "Unidades",
      tm: "Máximo de treino",
      pct90: "90% do máximo",
      pct85: "85% do máximo",
      hint: "Comece em 90%. Se a última série da semana 3 não fizer a repetição com folga, use 85%.",
      lifts: ["Agachamento", "Supino", "Levantamento terra", "Desenvolvimento"],
      max: "Máximo de {name} ({unit})",
      tmLine: "Máximo de treino {weight} {unit}",
      weeks: ["Semana 1: cinco", "Semana 2: três", "Semana 3: cinco, três, uma", "Semana 4: semana leve"],
      caption: "{name}: quatro semanas de séries principais",
      bump: '"+" significa o máximo de repetições limpas que conseguir. Some 2,5 kg (5 lb) ao máximo de treino de supino e desenvolvimento e 5 kg (10 lb) ao de agachamento e levantamento terra a cada quatro semanas.',
    },
  },
};
