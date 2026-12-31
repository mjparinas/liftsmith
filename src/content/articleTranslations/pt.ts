// Article translations: pt.
import type { LanguageArticles } from "./types";

const data: LanguageArticles = {
  words: {
    tip: "Dica:",
    updated: "Atualizado em",
    minutes: "{n} min de leitura",
    free: "Comece grátis, sem precisar de conta.",
    questions: "Perguntas",
    editorial: "Como escrevemos e verificamos nossos artigos: [padrões editoriais](/editorial-standards/).",
    keepReading: "Continue lendo",
    inEnglish: "em inglês",
    tryApp: "Experimente o app",
    heroAlt: "{title}: a figura 3D do Liftsmith ao lado do título",
    figureAlt: "{name} mostrado pela figura 3D do Liftsmith no meio de uma repetição, com os principais músculos destacados: {muscles}",
    figureCaption: "{name}, da demonstração 3D no app. Músculos que mais trabalham: {muscles}.",
    homeArticles: "Artigos e guias de treino",
    topics: {
      workouts: "Treinos",
      programming: "Programação",
      strength: "Força",
      beginners: "Iniciantes",
      "home-workouts": "Treinos em casa",
      recovery: "Recuperação",
      nutrition: "Nutrição",
      tracking: "Registro e progresso",
      coaching: "Treinamento com personal",
    },
    cta: {
      plan: {
        title: "Receba um treino planejado para você hoje",
        body: "O Liftsmith escolhe seus exercícios, séries, repetições e cargas com base nos seus equipamentos e na sua recuperação, e depois aumenta a dificuldade a cada sessão.",
        button: "Receber o treino de hoje",
      },
      time: {
        title: "Escolha seus minutos e receba um treino",
        body: "Ajuste o Liftsmith para 20, 30 ou 45 minutos e ele monta um treino que cabe nesse tempo, incluindo aquecimento e descanso.",
        button: "Montar um treino curto",
      },
      home: {
        title: "Um plano feito para sua academia em casa",
        body: "Diga ao Liftsmith o que você tem, até as anilhas e os halteres, e cada treino usará somente isso.",
        button: "Planejar meus treinos em casa",
      },
      bodyweight: {
        title: "Treinos completos sem equipamentos",
        body: "Escolha a academia de peso do corpo no Liftsmith e receba um plano completo para cada músculo, com variações mais difíceis conforme você fica mais forte.",
        button: "Começar um plano com peso do corpo",
      },
      progress: {
        title: "Saiba exatamente quanto levantar na próxima vez",
        body: "O Liftsmith adiciona uma repetição ou um incremento de carga quando você merece e reduz quando você não atinge a meta, para que cada sessão faça você avançar.",
        button: "Começar a progredir",
      },
    },
    screens: {
      today: {
        alt: "Tela Hoje do Liftsmith: o treino planejado para hoje com cada exercício, suas séries e o motivo pelo qual foi escolhido",
        caption: "Hoje no Liftsmith: o treino está planejado antes de você abrir o app, com um motivo ao lado de cada exercício.",
      },
      progress: {
        alt: "Tela Progresso do Liftsmith: o que fazer em seguida, máximas estimadas aumentando e as séries por músculo desta semana",
        caption: "Progresso: primeiro o que fazer em seguida, depois suas máximas estimadas e as séries desta semana.",
      },
      training: {
        alt: "Ajustes de treino do Liftsmith: objetivo, dias por semana, duração do treino, opções de treino adaptativo e superséries",
        caption: "Ajustes › Treino: seu objetivo, seus dias, seus minutos e como os treinos adaptativos são montados.",
      },
      plates: {
        alt: "Calculadora de anilhas do Liftsmith: quais anilhas colocar em cada lado da barra para atingir uma carga alvo",
        caption: "Ferramentas › Anilhas: o que colocar em cada lado da barra, com as anilhas que sua academia tem.",
      },
      gyms: {
        alt: "Academias e equipamentos no Liftsmith: os equipamentos, as anilhas e as barras de cada academia",
        caption: "Academias e equipamentos: diga ao app o que sua academia tem e cada treino usará somente isso.",
      },
      warmup: {
        alt: "Calculadora de aquecimento do Liftsmith: séries graduais até a primeira carga de trabalho",
        caption: "Ferramentas › Aquecimento: séries graduais até sua primeira carga de trabalho, com cargas que suas anilhas permitem.",
      },
    },
  },
  articles: {
    "/blog/beginner-gym-workout-plan/": {
      source: "01f332cf",
      text: {
        title: "Suas primeiras 8 semanas na academia: um plano para iniciantes",
        seoTitle: "Treino para iniciantes na academia: 3 dias por 8 semanas",
        description:
          "Um plano de treino gratuito para iniciantes na academia: três dias de corpo inteiro por semana durante 8 semanas, exercícios, séries, repetições e cargas.",
        tag: "Iniciantes",
        "body.0.p":
          "É no começo que você faz o progresso mais rápido de toda a sua vida. Você não precisa de um programa complicado. Precisa de alguns bons exercícios, três dias por semana e uma forma clara de aumentar a carga.",
        "body.1.h2": "O plano",
        "body.2.p": "Treine em três dias não consecutivos (segunda, quarta e sexta funcionam bem). Alterne dois treinos:",
        "body.3.p":
          "**Treino A:** [agachamento goblet](/exercises/goblet-squat/) 3×8 a 12, [supino reto com halteres](/exercises/db-bench-press/) 3×8 a 12, [remada serrote](/exercises/db-row/) 3×8 a 12, [prancha](/exercises/plank/) 3×30 s.",
        "body.4.p":
          "**Treino B:** [levantamento terra romeno](/exercises/db-rdl/) com halteres 3×8 a 12, [puxada alta](/exercises/lat-pulldown/) 3×8 a 12, [desenvolvimento sentado com halteres](/exercises/db-shoulder-press/) 3×8 a 12, [avanço reverso](/exercises/reverse-lunge/) 2×10 em cada perna.",
        "body.5.p": "Descanse cerca de 2 minutos entre as séries. Cada sessão leva de 45 a 60 minutos, incluindo o aquecimento.",
        "body.7.h2": "Como escolher suas cargas iniciais",
        "body.8.p":
          "Comece com menos peso do que você imagina. Suas duas primeiras semanas são de prática. Escolha um peso que você conseguiria levantar por cerca de 12 a 14 repetições e faça 10. Se foi fácil, aumente na próxima vez. Ninguém se machuca por começar com pouco peso.",
        "body.9.h2": "Como aumentar a carga",
        "body.10.p":
          "Use a [progressão dupla](/guides/progressive-overload/): quando fizer 12 repetições em todas as séries, aumente a carga no menor incremento possível e volte para 8. A maioria dos iniciantes aumenta a carga a cada uma ou duas semanas em todos os exercícios, durante meses.",
        "body.11.h2": "Depois de 8 semanas",
        "body.12.p":
          "Quando os movimentos ficarem naturais, comece a passar para os exercícios com barra: o [agachamento livre com barra](/exercises/back-squat/), o [supino reto](/exercises/bench-press/) e o [levantamento terra](/exercises/deadlift/). Eles permitem aumentar a carga em pequenos passos durante anos.",
        "body.13.tip":
          "Anote tudo. Iniciantes progridem tão rápido que tentar adivinhar os números da semana passada faz você levantar peso de menos ou de mais.",
        "body.14.h2": "Deixe o planejamento com o app",
        "body.15.p":
          "Diga ao Liftsmith que você é iniciante, quais equipamentos tem e quantos dias pode treinar, e ele monta cada treino para você. As cargas iniciais são estimadas a partir do seu peso corporal e da sua experiência, e ficam um pouco mais leves na primeira sessão. Se essa primeira sessão mostrar que estava leve demais, a seguinte já compensa.",
      },
    },
    "/blog/30-minute-strength-workout/": {
      source: "1095801c",
      text: {
        title: "Treinos de 30 minutos que ainda aumentam a força",
        seoTitle: "Treino de força de 30 minutos: 3 sessões rápidas",
        description:
          "Três treinos de força de 30 minutos para hoje e como aproveitar uma sessão curta: exercícios básicos, combinações, aquecimento curto e descanso inteligente.",
        tag: "Treinos curtos",
        "body.0.p":
          "Trinta minutos bastam para progredir de verdade se você os dedicar às coisas certas. O segredo não é se esforçar mais. É cortar o que não importa.",
        "body.1.h2": "Cinco regras para sessões curtas",
        "body.2.ol.0":
          "**Escolha exercícios compostos** que trabalham vários músculos ao mesmo tempo: agachamentos, supinos, remadas e movimentos de dobradiça de quadril.",
        "body.2.ol.1":
          "**Combine exercícios** que não competem entre si e alterne entre eles. Veja [as superséries explicadas](/blog/supersets-explained/).",
        "body.2.ol.2": "**Menos séries de aquecimento:** aumente a carga gradualmente apenas para o primeiro exercício.",
        "body.2.ol.3": "**Duas a três séries difíceis** por exercício. As primeiras séries trazem a maior parte do benefício.",
        "body.2.ol.4":
          "**Treine com mais frequência:** três sessões de 30 minutos são melhores do que uma sessão de 90 minutos que você não consegue encaixar na rotina.",
        "body.4.h2": "Três exemplos de treinos de 30 minutos",
        "body.5.p":
          "**Corpo inteiro A:** [agachamento goblet](/exercises/goblet-squat/) combinado com [remada serrote](/exercises/db-row/), 3 rodadas; depois, [supino reto com halteres](/exercises/db-bench-press/) combinado com [levantamento terra romeno com halteres](/exercises/db-rdl/), 3 rodadas.",
        "body.6.p":
          "**Corpo inteiro B (barra):** [agachamento livre com barra](/exercises/back-squat/), 3 séries; depois, [supino reto](/exercises/bench-press/) combinado com [remada curvada com barra](/exercises/barbell-row/), 3 rodadas.",
        "body.7.p":
          "**Sem equipamentos:** [afundo](/exercises/split-squat/) com [flexão](/exercises/push-up/), depois [levantamento terra romeno unilateral](/exercises/single-leg-rdl/) com [remada com toalha na porta](/exercises/towel-row/), 3 rodadas cada, mais uma [prancha](/exercises/plank/).",
        "body.8.tip":
          "Planeje antes de chegar. Ficar andando entre as máquinas decidindo o que fazer em seguida é o que acaba com as sessões curtas.",
        "body.9.h2": "Deixe o app ajustar o treino ao seu tempo",
        "body.10.p":
          "Ajuste a duração do treino no Liftsmith para 30 minutos e ele monta um plano que cabe nesse tempo, contando séries de aquecimento, descanso e tempo de preparação. Mova o controle deslizante e ele adiciona ou remove exercícios no final, em vez de reorganizar tudo. Se o tempo ficar curto no meio do treino, o Pro pode reduzir o restante do plano aos minutos que você ainda tem.",
      },
    },
    "/blog/home-gym-dumbbell-workout/": {
      source: "33107e46",
      text: {
        title: "Treinos em casa só com halteres que desenvolvem força de verdade",
        seoTitle: "Treino em casa com halteres: corpo inteiro para ganhar força",
        description:
          "Como treinar todos os músculos só com halteres e um banco: os melhores exercícios, um plano semanal e como continuar progredindo com poucos halteres.",
        tag: "Academia em casa",
        "body.0.p":
          "Um par de halteres ajustáveis e um banco podem ajudar a construir um corpo impressionante. Você perde parte das cargas pesadas que uma barra permite, mas ganha amplitude de movimento, equilíbrio e a possibilidade de treinar um lado de cada vez.",
        "body.1.h2": "Os exercícios",
        "body.3.h2": "Um plano de três dias",
        "body.4.p":
          "**Dia 1:** supino reto com halteres, remada serrote, agachamento goblet, elevação lateral, rosca. **Dia 2:** agachamento búlgaro, levantamento terra romeno, supino inclinado, crucifixo invertido. **Dia 3:** desenvolvimento sentado, remada com apoio no peito, avanço caminhando, extensão acima da cabeça, rosca martelo. Três ou quatro séries de cada, de 8 a 15 repetições.",
        "body.6.h2": "Como progredir quando os halteres chegam ao limite",
        "body.7.p":
          "Treinar pernas com carga alta é a parte difícil com halteres. Quando os agachamentos goblet ficarem fáceis, passe para o trabalho com uma perna: os [agachamentos búlgaros](/exercises/bulgarian-split-squat/) dobram a carga em cada perna. Outros truques:",
        "body.8.ul.0": "**Adicione repetições** até cerca de 20 e depois deixe o exercício mais difícil, em vez de mais pesado.",
        "body.8.ul.1": "**Desça mais devagar**, em três ou quatro segundos.",
        "body.8.ul.2": "**Faça uma pausa** no ponto mais difícil, como a parte de baixo de um agachamento.",
        "body.8.ul.3":
          "**Trabalhe um lado de cada vez:** remadas com um braço, levantamentos terra romenos com uma perna, desenvolvimentos com um braço.",
        "body.9.tip":
          "Compre primeiro o próximo par de halteres de que você realmente vai sentir falta. Para a maioria das pessoas, é um par mais pesado para pernas e remadas.",
        "body.10.h2": "Planeje com exatamente o que você tem",
        "body.11.p":
          "Escolha “Academia em casa” no Liftsmith, informe quais halteres você tem e toda carga sugerida será uma que você realmente pode usar. A tela Academias também sugere o que comprar em seguida: as anilhas ou os equipamentos que liberariam mais exercícios novos ou incrementos de carga menores, sem links para lojas nem indicações patrocinadas.",
      },
    },
    "/blog/no-equipment-strength-workout/": {
      source: "252c97da",
      text: {
        title: "Treino de força sem equipamentos",
        seoTitle: "Treino de força sem equipamentos: exercícios e plano semanal",
        description:
          "Como ganhar força em casa, em um hotel ou em um parque sem equipamentos: os principais exercícios, como deixá-los mais difíceis e um plano semanal simples.",
        tag: "Peso do corpo",
        "body.0.p":
          "Você pode ficar forte usando apenas o seu corpo e o chão. O truque é o mesmo de quando se usam pesos: continue deixando o trabalho mais difícil. Sem anilhas para adicionar, você faz isso mudando o exercício.",
        "body.1.h2": "Os exercícios",
        "body.3.h2": "Aumente a dificuldade aos poucos",
        "body.4.p": "Quando conseguir fazer cerca de 15 a 20 boas repetições, passe para o próximo nível:",
        "body.5.ul.0":
          "**Empurrar:** [flexão na parede](/exercises/wall-push-up/) → [flexão](/exercises/push-up/) → [flexão com pés elevados](/exercises/decline-push-up/) → [flexão com inclinação à frente](/exercises/pseudo-planche-push-up/).",
        "body.5.ul.1":
          "**Pernas:** [agachamento com peso corporal](/exercises/bodyweight-squat/) → [afundo](/exercises/split-squat/) → [agachamento camarão](/exercises/shrimp-squat/) → [agachamento unilateral](/exercises/pistol-squat/).",
        "body.5.ul.2":
          "**Dobradiça de quadril:** [ponte de glúteo](/exercises/glute-bridge/) → [levantamento terra romeno unilateral](/exercises/single-leg-rdl/) → [flexão nórdica](/exercises/nordic-curl/).",
        "body.5.ul.3": "**Puxar:** uma [remada com toalha na porta](/exercises/towel-row/) e uma barra fixa, se você puder instalar uma.",
        "body.7.h2": "Um plano simples",
        "body.8.p":
          "Três dias por semana, corpo inteiro: um exercício de empurrar, um de puxar, um agachamento, um de dobradiça de quadril e um de core, três séries de cada, parando uma ou duas repetições antes da falha. Descer devagar (três segundos na descida) faz as repetições fáceis valerem mais.",
        "body.9.tip":
          "Puxar é o ponto fraco do treino com o peso do corpo. Se puder, consiga uma barra fixa ou um par de argolas: elas permitem fazer barra fixa com pegada pronada e supinada, além de remadas.",
        "body.10.h2": "Um plano completo com o peso do corpo",
        "body.11.p":
          "A academia “Peso do corpo” do Liftsmith monta treinos completos para todos os principais músculos sem nenhum equipamento, e o programa Habilidades com peso corporal leva cada movimento por uma sequência de etapas mais difíceis conforme você atinge suas repetições.",
      },
    },
    "/guides/progressive-overload/": {
      source: "c0ef7aa8",
      text: {
        title: "Sobrecarga progressiva: como continuar ficando mais forte",
        description:
          "Sobrecarga progressiva explicada: formas de progredir, progressão dupla passo a passo, quando aumentar a carga e o que fazer quando o progresso para.",
        tag: "Progresso",
        "body.0.p":
          "Sobrecarga progressiva significa exigir um pouco mais do seu corpo ao longo do tempo. Se você levantar sempre o mesmo peso pelo mesmo número de repetições, seu corpo não terá motivo para mudar. Adicione uma repetição aqui e alguns quilos ali, e ele continua se adaptando. É o princípio que todos os bons programas têm em comum.",
        "body.1.h2": "As formas de progredir",
        "body.2.ul.0": "**Mais carga** para as mesmas repetições: a forma clássica e o sinal mais claro de que você está mais forte.",
        "body.2.ul.1":
          "**Mais repetições** com a mesma carga: a forma mais fácil de progredir quando o próximo aumento de carga é grande demais.",
        "body.2.ul.2":
          "**Mais séries** para um músculo ao longo da semana: mais trabalho total, até o limite de que você consegue se recuperar.",
        "body.2.ul.3":
          "**Repetições melhores:** um agachamento mais profundo, uma descida controlada, uma pausa. Mais difícil com a mesma carga.",
        "body.2.ul.4": "**Menos descanso** para o mesmo trabalho: um recurso menor, útil principalmente para o condicionamento físico.",
        "body.3.p": "Para a maioria das pessoas, repetições e carga fazem quase todo o trabalho.",
        "body.4.h2": "Progressão dupla, passo a passo",
        "body.5.p":
          "A progressão dupla é a forma mais confiável de aplicar isso semana após semana. Escolha uma faixa de repetições, por exemplo de 6 a 10:",
        "body.6.ol.0":
          "Comece com uma carga que você consiga levantar por 6 repetições em todas as séries, guardando uma ou duas repetições de reserva.",
        "body.6.ol.1": "A cada sessão, tente adicionar uma repetição às suas séries.",
        "body.6.ol.2": "Quando fizer 10 repetições em todas as séries, adicione o menor incremento de carga possível e volte para 6.",
        "body.6.ol.3": "Se faltarem duas ou mais repetições, dê um passo atrás e volte a progredir.",
        "body.7.p": "Você sempre sabe o que fazer em seguida, e a carga só aumenta depois que você merece.",
        "body.9.h2": "Com que rapidez a carga deve aumentar?",
        "body.10.ul.0":
          "**Iniciantes** muitas vezes conseguem aumentar a carga a cada sessão nos primeiros meses, principalmente no agachamento e no levantamento terra.",
        "body.10.ul.1": "**Intermediários** geralmente progridem de uma semana para outra ou ao longo de um bloco.",
        "body.10.ul.2": "**Avançados** podem precisar de um bloco inteiro para adicionar alguns quilos a um exercício principal.",
        "body.11.p":
          "Anilhas pequenas ajudam muito. Passar de 60 para 62,5 kg é um aumento de 4%; de 60 para 65 kg é de 8%, o que é difícil de repetir. Se os incrementos da sua academia forem grandes, use as repetições para cobrir a diferença. A [calculadora de anilhas](/tools/plate-calculator/) mostra quais cargas você pode montar com suas anilhas.",
        "body.12.h2": "Quando o progresso para",
        "body.13.p":
          "Todo mundo estagna em algum momento. Antes de mudar tudo, confira o básico: você está dormindo bem, comendo proteína suficiente, descansando o bastante entre as séries e fazendo séries semanais suficientes para o músculo? Depois, tente uma mudança de cada vez, como uma breve redução da carga, uma faixa de repetições diferente ou uma [semana de deload](/guides/deload-week/). Saiba mais em [como superar um platô de força](/blog/how-to-break-a-strength-plateau/).",
        "body.14.tip": "Registre suas séries. Você não pode adicionar uma repetição ao número da semana passada se não sabe qual era.",
        "body.15.h2": "Como o Liftsmith faz isso",
        "body.16.p":
          "O Liftsmith aplica a progressão dupla para você, levando em conta as metas de esforço do seu bloco. Cada série vem preenchida com a próxima carga e as próximas repetições, arredondadas para o que suas anilhas permitem. Complete todas as séries e a próxima sessão adiciona uma repetição; chegue ao topo da faixa e a carga aumenta um incremento que você consegue montar. Se faltarem duas ou mais repetições, o app dá um passo atrás. Toque em “Por quê?” abaixo de qualquer meta para ver a explicação em palavras simples.",
        "faq.0.q": "O que é sobrecarga progressiva?",
        "faq.0.a":
          "Exigir gradualmente mais dos seus músculos ao longo do tempo, geralmente adicionando repetições ou carga, para que eles continuem se adaptando.",
        "faq.1.q": "Quanto peso devo adicionar por semana?",
        "faq.1.a":
          "O menor incremento que suas anilhas permitem, e somente depois de atingir o topo da sua faixa de repetições em todas as séries.",
        "faq.2.q": "E se eu não conseguir aumentar a carga?",
        "faq.2.a":
          "Adicione repetições primeiro. Quando as repetições também estagnarem, confira sono, alimentação, descanso e séries semanais e depois tente uma breve redução da carga ou um deload.",
      },
    },
  },
};

export default data;
