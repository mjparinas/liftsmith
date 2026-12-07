import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// 배치 3 도구 7개(해요체). extra/en.ts와 같은 구성이에요.
const rpePage: ToolPageText = {
  title: "RPE 표: 반복 수와 RPE별 무게",
  description: "RPE와 RIR 표예요. 1RM을 입력하면 RPE 6.5~10에서 1~12회 무게, 또는 각 반복의 최대 대비 비율을 볼 수 있어요.",
  name: "RPE 표",
  intro: "RPE 8로 5회 세트는 얼마나 무거워야 할까요? 1RM을 넣고 표에서 읽거나, 비율 보기로 바꿔 보세요.",
  sticky: "모든 세트 무게, 자동 계산",
  mid: {
    title: "헬스장에서 표는 그만",
    body: "{app}는 남은 반복 목표로 각 세트 무게를 정하고, 직전 세트 결과에 맞춰 조정해요.",
    button: "내 운동 계획하기",
  },
  end: {
    title: "계산 없이 노력도로 훈련",
    body: "{app}는 남은 반복으로 세트를 짜고, 블록마다 목표를 낮추고, 해내면 무게를 올려요.",
  },
  faq: [
    [
      "웨이트 트레이닝에서 RPE란?",
      "주관적 운동 강도예요. 세트가 얼마나 힘들었는지 1~10으로 나타내요. RPE 10은 한 번도 더 못 하고, RPE 9는 한 번, RPE 8은 두 번 남았다는 뜻이에요.",
    ],
    [
      "RPE와 RIR 차이는?",
      "같은 것을 반대쪽에서 봐요. RIR은 남은 반복, RPE는 10−RIR이라 RPE 8은 RIR 2예요. 많은 사람이 남은 횟수를 세는 편이 쉬워요.",
    ],
    [
      "어느 RPE로 훈련해야 해요?",
      "대부분의 본 세트는 RPE 7~9(1~3회 남음)예요. 근력과 근육에 충분하면서 다음 세션까지 회복할 여유가 있어요. RPE 10은 가끔 테스트용으로만 쓰세요.",
    ],
    [
      "표가 실제 세트와 안 맞는 이유는?",
      "표는 1RM 공식에서 나오고, 대부분의 사람·종목에는 맞지만 전원은 아니에요. 고반복에 더 강하면 표보다 본인 세트를 믿으세요.",
    ],
  ],
  more: {
    heading: "RPE 표 사용법",
    paragraphs: [
      "하는 반복 수 행과 원하는 RPE 열을 찾으면 셀이 무게예요. RPE 8로 5회는 사실 7회 노력(5회+2회 남음)이라 실패까지 7회 할 수 있는 무게예요.",
      "숫자는 1RM 계산기와 같은 추정을 씁니다. 실패까지 10회 이하는 Brzycki, Epley, 새 무게 의존 식의 평균, 그 위는 Mayhew, Wathan과 같은 새 식이에요. 0.5 단계(RPE 8.5)는 “한 번 더 있을 수도”예요.",
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "남은 반복(RIR)" },
    { href: "/ko/tools/one-rep-max-calculator/", label: "1RM 계산기" },
    { href: "/blog/should-you-train-to-failure/", label: "실패까지 해야 할까요?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "근력 기준: 나는 얼마나 강한가요?",
  description: "벤치, 스쿼트, 데드, 프레스, 로우의 최근 세트가 같은 체중·나이·성별의 훈련자들과 비교해 어디쯤인지 보여 줘요.",
  name: "근력 기준",
  intro: "나는 얼마나 강한가요? 큰 리프트의 최근 세트를 넣으면 같은 체중에 나이·성별을 맞춘 훈련자들 사이에서 위치를 볼 수 있어요.",
  sticky: "근력 점수 추적",
  mid: {
    title: "순위가 오르는 걸 보세요",
    body: "{app}는 기록한 모든 리프트를 같은 기준으로 채점해, 앞서는 동작과 보강할 동작을 보여 줘요.",
    button: "무료로 기록 시작",
  },
  end: {
    title: "근력 약한 곳 메우기",
    body: "{app}는 뒤처진 리프트를 찾아 그 근육에 더 일을 넣고, 세트마다 맞는 무게를 계획해요.",
  },
  faq: [
    [
      "내 체중에 벤치는 어느 정도가 좋아요?",
      "1~2년 훈련한 사람은 남성이면 체중보다 조금 무거운 1회, 여성이면 약 3분의 2가 일반적이에요. 위에서 벤치 프레스를 고르면 본인 체중·나이 숫자를 볼 수 있어요.",
    ],
    [
      "체중이 왜 중요해요?",
      "무거운 사람이 절대 중량은 더 크니, 60 kg과 100 kg의 스쿼트를 직접 비교하는 건 공정하지 않아요. 기준은 체중에 맞춰 조정돼요.",
    ],
    [
      "나이·성별 보정은 왜 해요?",
      "근력은 대략 23~40세에 정점이고 그 후 천천히 줄어요. 여성은 하체에서 같은 체중 남성의 약 4분의 3, 상체는 3분의 2 정도가 흔해요. 보정은 비슷한 사람끼리 비교하게 해요.",
    ],
    [
      "실제 사람 순위인가요?",
      "아니에요. 일반 기준에서 나온 추정이고, 훈련자가 어디에 있는지의 모델이지 실제 기록 DB가 아니에요. 어떤 리프트가 앞서고 뒤처지는지 볼 때 쓰고, 정확한 순위는 아니에요.",
    ],
  ],
  more: {
    heading: "기준 작동 방식",
    paragraphs: [
      "세트는 1RM 계산기와 같이 추정 1RM으로 바뀌어요. 같은 동작에서 본인 체중의 전형적 중급자 무게와 비교하고, 나이(23세 미만, 40세 후 연 1.2%씩, 60세 후 더)와 성별을 맞춰요. 훈련자들은 기준 주변에 퍼져 있어서, 결과는 그들 중 몇 %보다 강한지의 추정이에요.",
      "표에는 그 분포의 각 단계에서 1RM이 나와요. 50백분위는 전형적 중급, 90백분위는 몇 년 꾸준히 한 강한 훈련자예요.",
    ],
  },
  reading: [
    { href: "/ko/tools/one-rep-max-calculator/", label: "1RM 계산기" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "시작 무게 찾기" },
    { href: "/blog/strength-training-over-40/", label: "40세 이후 근력 훈련" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "체지방 계산기: 줄자 측정법",
  description: "허리, 목, 엉덩이, 키로 미 해군법으로 체지방률을 추정해요. cm 또는 인치, 일반적인 범주 포함.",
  name: "체지방 계산기",
  intro: "줄자와 키만으로 체지방률을 미 해군법으로 봐요. 체중계·캘리퍼·스캔은 필요 없어요.",
  sticky: "리프트와 함께 체지방 추적",
  mid: {
    title: "측정값을 추세로",
    body: "{app}에 허리·목을 기록하면 한 번에 오늘 체지방이 저장되고, 칼로리·FFMI·코치 메모가 맞게 유지돼요.",
    button: "무료로 시작",
  },
  end: {
    title: "지방은 빼고 근육은 유지",
    body: "{app}는 회복과 진행에 맞춰 훈련을 짜고, 허리나 체지방이 잘못된 방향으로 가면 코치가 알려 줘요.",
  },
  faq: [
    [
      "줄자법은 얼마나 정확해요?",
      "대부분 DEXA와 3~4%p 이내예요. 목·허리가 두꺼운 근육질은 공식이 지방으로 보여 약간 높게 나올 수 있어요. 매번 같은 방법이면 변화 추적에 좋아요.",
    ],
    [
      "어디를 잴나요?",
      "배꼽 허리, 힘 빼고 숨 내쉰 뒤. 목은 Adam's apple 아래, 앞은 살짝 내려가게. 여성은 엉덩이 가장 넓은 곳도. 각각 3번 재고 중간값을 써요.",
    ],
    [
      "건강한 체지방률은?",
      "American Council on Exercise 기준 남성 평균 약 18~24%, 여성 25~31%, 핏은 남 14~17%·여 21~24%, 운동선수는 더 낮아요. 필수 지방은 남 2~5%, 여 10~13% 정도예요.",
    ],
    ["얼마나 자주 측정해요?", "1~2주에 한 번, 같은 시간·식사 전에. 하루 사이 변화는 대부분 수분이에요."],
  ],
  more: {
    heading: "공식",
    paragraphs: [
      "1984년 Hodgdon과 Beckett가 미 해군용으로 공표한 방법이에요. 남성은 체지방=495÷(1.0324−0.19077×log(허리−목)+0.15456×log(키))−450(cm). 여성은 허리+엉덩이−목에 다른 상수를 써요. 인치는 먼저 cm로 바꿔요.",
    ],
  },
  reading: [
    { href: "/ko/tools/ffmi-calculator/", label: "FFMI 계산기" },
    { href: "/ko/tools/tdee-calculator/", label: "TDEE 계산기" },
    { href: "/ko/tools/macro-calculator/", label: "매크로 계산기" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "FFMI 계산기: 제지방량 지수",
  description: "체중, 키, 체지방으로 FFMI를 계산하고 1.8 m로 정규화해요. 남녀 구간과 다음 구간까지 제지방량도 보여 줘요.",
  name: "FFMI 계산기",
  intro: "제지방량 지수: 키 대비 근육이 얼마나 있는지. BMI로는 모르고, 다음 구간까지 얼마나 더 필요한지도 볼 수 있어요.",
  sticky: "제지방량 성장 추적",
  mid: {
    title: "내 체중 기록에서 FFMI",
    body: "{app}는 최근 체중·체지방으로 FFMI를 계산하고, 다음 구간까지 필요한 제지방량을 알려 줘요.",
    button: "무료로 시작",
  },
  end: {
    title: "근육 키우고 유지",
    body: "{app}는 블록으로 계획하고, 해내면 무게·반복을 올리고, 피로가 손해 보기 전에 디로드를 해요.",
  },
  faq: [
    ["좋은 FFMI는?", "남성 약 18~20 평균, 20~22 평균 이상, 22~23 우수, 23~25 최상. 여성은 대략 4 낮아요. 훈련자가 쓰는 대략적 가이드예요."],
    [
      "자연 FFMI 한계는?",
      "Kouri 등 1995년 연구에서 무약물 훈련자는 정규화 FFMI 25를 거의 넘지 않고, 스테로이드 사용자는 많이 넘었어요. 자연으로 넘는 사람도 있어서 가이드일 뿐 판별은 아니에요.",
    ],
    ["정규화 FFMI란?", "키 큰 사람은 제지방량도 많아서, 정규화 값에 6.1×(1.8−키 m)을 더해요. 키가 다른 사람을 비교하기 쉽게 해요."],
    ["BMI 대신 FFMI?", "BMI는 근육·지방을 못 가려 근육질이 과체중으로 나올 수 있어요. FFMI는 제지방만 봐서 근육이 보여요."],
  ],
  more: {
    heading: "계산 방법",
    paragraphs: [
      "제지방량=체중×(1−체지방÷100). FFMI는 제지방(kg)÷키(m)², 정규화 FFMI는 6.1×(1.8−키)를 더해요. 파운드·인치는 먼저 환산해요. 체지방 숫자가 같은 방법으로 잰 만큼만 의미 있으니, 매번 같이 측정하세요.",
    ],
  },
  reading: [
    { href: "/ko/tools/body-fat-calculator/", label: "체지방 계산기" },
    { href: "/ko/tools/macro-calculator/", label: "매크로 계산기" },
    { href: "/ko/tools/strength-standards/", label: "근력 기준" },
  ],
};

const hrPage: ToolPageText = {
  title: "심박 존 계산기: 다섯 구간",
  description: "나이로 최대 심박과 다섯 훈련 존을 계산해요. 최대의 % 또는 안정 시 심박이 있으면 심박 예비력 기준도.",
  name: "심박 존 계산기",
  intro: "나이 또는 본인 최대 심박으로 최대와 다섯 존. 안정 시 심박을 알면 예비력 방식도 쓸 수 있어요.",
  sticky: "모든 세트에 심박",
  mid: {
    title: "들면서 실시간 심박",
    body: "{app}는 훈련 중 가슴 밴드나 시계에서 심박을 읽어 세트마다 보여 주고, 회복되면 휴식을 일찍 끝낼 수 있어요.",
    button: "무료로 시작",
  },
  end: {
    title: "필요한 만큼만 쉬기",
    body: "{app}는 휴식을 재고, 심박·수면으로 회복을 읽고, 그날 운동을 맞춰 조정해요.",
  },
  faq: [
    [
      "최대 심박은 어떻게 구하나요?",
      "Tanaka 식 208−0.7×나이. 성인에게는 예전 220−나이보다 정확해요. 식은 ±10 bpm 틀릴 수 있어서, 힘든 노력에서 더 높았으면 그 수를 쓰세요.",
    ],
    [
      "심박 예비력이란?",
      "안정과 최대 심박의 차이예요. 이걸로 존을 잡으면(카보넨) 체력에 맞춰 움직여요. 안정 심박이 내려가면 존도 바뀌어요.",
    ],
    [
      "다섯 존은 무엇에 쓰나요?",
      "1존 회복·워밍업, 2존 대화 가능한 가벼운 유산소, 3존 꾸준히 힘든 작업, 4존 강한 인터벌, 5존 1~2분 전력이에요.",
    ],
    [
      "웨이트에서 심박은 어떻게 도움이 돼요?",
      "무거운 세트 사이에 심박이 2존 상단 근처로 돌아오면 다음 세트 준비가 된 신호예요. 서킷이나 마무리가 얼마나 힘들었는지도 보여 줘요.",
    ],
  ],
  more: {
    heading: "존",
    paragraphs: [
      "존은 최대 심박의 50~60, 60~70, 70~80, 80~90, 90~100%예요. 예비력일 때 각 %는 안정~최대 차이에 대한 비율을 안정에 더한 값이에요.",
    ],
  },
  reading: [
    { href: "/ko/tools/interval-timer/", label: "인터벌 타이머" },
    { href: "/ko/tools/tdee-calculator/", label: "TDEE 계산기" },
    { href: "/blog/", label: "블로그" },
  ],
};

const intervalPage: ToolPageText = {
  title: "인터벌 타이머: EMOM, Tabata, 맞춤 라운드",
  description: "EMOM, Tabata, 자신만의 작업·휴식 라운드용 무료 온라인 타이머. 카운트인, 매 전환 전 소리, 가입 불필요.",
  name: "인터벌 타이머",
  intro: "EMOM, Tabata 또는 맞춤 작업·휴식. 5초 카운트인과 전환 전 소리. 백그라운드 탭에서도 시간이 어긋나지 않아요.",
  sticky: "스스로 시작하는 타이머",
  mid: {
    title: "스스로 시작하는 휴식 타이머",
    body: "{app}에서는 세트를 기록하는 순간 휴식 타이머가 시작되고, 잠금 화면·시계에서 카운트다운되며 인터벌 타이머는 한 번에 열려요.",
    button: "무료로 시작",
  },
  end: {
    title: "끝까지 강하게",
    body: "{app}는 리프팅을 계획하고 시간이 있으면 컨디셔닝 마무리를 넣으며 모든 세트·라운드를 기록해요.",
  },
  faq: [
    [
      "EMOM이란?",
      "Every minute on the minute: 매 분 시작에 세트를 하고 남은 시간이 휴식이에요. 빨리 끝낼수록 휴식이 길어져요. 10라운드면 10분이에요.",
    ],
    ["Tabata 운동이란?", "20초 고강도, 10초 휴식 8라운드, 총 4분. Tabata의 1996년 인터벌 연구에서 왔어요."],
    [
      "탭을 바꿔도 계속 가나요?",
      "네. 시작 시각으로 위치를 계산해서 백그라운드나 화면 꺼짐에도 안 밀려요. 소리는 브라우저에 따라 돌아올 때까지 기다릴 수 있어요.",
    ],
    ["비용이 있나요?", "아니요. 무료고 계정 없고, 입력은 저장·전송되지 않아요."],
  ],
  reading: [
    { href: "/ko/tools/heart-rate-zone-calculator/", label: "심박 존 계산기" },
    { href: "/ko/tools/warm-up-calculator/", label: "워밍업 계산기" },
    { href: "/blog/", label: "블로그" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "트레이닝 맥스 계산기: 4주 웨이브",
  description: "스쿼트, 벤치, 데드, 프레스 4주 웨이브용 트레이닝 맥스와 메인 세트를 계산해요. 5회, 3회, 5-3-1, 가벼운 주.",
  name: "트레이닝 맥스 계산기",
  intro: "스쿼트, 벤치, 데드, 오버헤드 프레스 4주 웨이브용 트레이닝 맥스와 메인 세트를, 실제로 올릴 수 있는 원판으로 반올림해 보여 줘요.",
  sticky: "스스로 굴러가는 웨이브",
  mid: {
    title: "프로그램 전체를 대신 실행",
    body: "{app} 무료 트레이닝 맥스 웨이브가 매주 이 세트를 계산하고, 마지막 세트 반복을 기록하며, 해내면 트레이닝 맥스를 올려요.",
    button: "무료로 시작",
  },
  end: {
    title: "천천히, 꾸준히, 강하게",
    body: "{app}는 이런 고정 프로그램을 무료로 돌리고, 세트마다 원판을 그리며 휴식 타이머는 스스로 시작해요.",
  },
  faq: [
    [
      "트레이닝 맥스란?",
      "실제 1RM보다 조금 낮은 수, 보통 90%. 그 주 모든 %는 여기서 나와요. 베스트보다 가볍게 시작하면 몇 달 진행 여유가 있어요.",
    ],
    [
      "4주는 어떻게 돌아가나요?",
      "1주는 TM 65·75·85%로 5회×3. 2주는 70·80·90%로 3회. 3주는 75·85·95%로 5·3·1회. 각 주 마지막 세트는 깨끗한 반복 최대. 4주는 40~60%로 가벼워요.",
    ],
    ["언제 TM을 올려요?", "4주마다 벤치·프레스는 약 2.5 kg(5 lb), 스쿼트·데드는 5 kg(10 lb). 마지막 세트 반복을 못 채우면 90%로 내려요."],
    [
      "어디서 왔나요?",
      "웨이브는 Jim Wendler의 인기 프로그램을 따릅니다. 이름은 저작자에게 있습니다. 이 계산기와 앱 프로그램은 우리만의 해석이에요.",
    ],
  ],
  reading: [
    { href: "/ko/tools/one-rep-max-calculator/", label: "1RM 계산기" },
    { href: "/ko/tools/plate-calculator/", label: "원판 계산기" },
    { href: "/ko/tools/warm-up-calculator/", label: "워밍업 계산기" },
  ],
};

export const KO_EXTRA: ExtraTools = {
  "rpe-chart": {
    page: rpePage,
    ui: {
      max: "내 1RM ({unit})",
      maxAria: "1RM",
      show: "표시",
      pct: "최대 대비 %",
      captionWeight: "{unit} 무게, 세트마다 가장 가까운 {step}으로 반올림(행: 반복, 열: RPE, 아래 RIR).",
      captionPct: "각 세트의 최대 대비 비율(행: 반복, 열: RPE, 아래 RIR).",
      reps: "반복",
      rir: "RIR",
    },
  },
  "strength-standards": {
    page: standardsPage,
    ui: {
      unitsSex: "단위·성별",
      man: "남성",
      woman: "여성",
      lift: "리프트",
      lifts: {
        "back-squat": "스쿼트",
        "bench-press": "벤치 프레스",
        deadlift: "데드리프트",
        "overhead-press": "오버헤드 프레스",
        "barbell-row": "바벨 로우",
      },
      bw: "체중 ({unit})",
      bwAria: "체중",
      age: "나이",
      ageAria: "나이",
      weight: "든 무게 ({unit})",
      weightAria: "든 무게",
      reps: "반복(실패까지)",
      repsAria: "반복",
      e1rm: "추정 1RM {weight}",
      noE1rm: "–",
      standing: "비슷한 훈련자의 약 {n}%보다 강해요",
      enterSet: "세트를 넣으면 위치를 볼 수 있어요",
      tableCaption: "체중·나이·성별별 각 백분위 추정 1RM",
      typical: "50번째(전형적 중급)",
      nth: "{n}번째",
      note: "일반 기준 추정이지 실제 사람 순위가 아니에요. 같은 체중에 나이·성별을 맞춰 비교해요.",
      nextGoal: "추정치에 +{gap} 더하면 {n}번째 백분위에 도달해요.",
      topBand: "95번째 백분위를 넘었어요. 이 표의 맨 위예요. 정말 강해요. 이제 유지해요.",
      median: "같은 성별·체중의 Liftsmith 리프터 중앙값은 추정 {weight}이에요({n}명 기준).",
      medianBehind: "{gap} 남았어요.",
      medianPast: "{gap} 앞서 있어요.",
      medianLevel: "같은 수준이에요.",
    },
  },
  "body-fat-calculator": {
    page: bodyFatPage,
    ui: {
      units: "단위",
      cm: "센티미터",
      inches: "인치",
      sex: "성별",
      female: "여성",
      male: "남성",
      height: "키",
      waist: "허리, 배꼽",
      neck: "목, Adam's apple 아래",
      hips: "엉덩이, 가장 넓은 곳",
      check: "측정값 확인",
      women: "여성",
      men: "남성",
      range: "{from}–{to}%",
      andUp: "{from}% 이상",
      note: "범주는 American Council on Exercise. 줄자법은 DEXA와 대략 3~4%p 이내, 근육질은 약간 높게 나올 수 있어요.",
      labels: {
        essential: "필수 지방",
        athletic: "운동선수",
        fit: "핏",
        average: "평균",
        high: "높음",
      },
    },
  },
  "ffmi-calculator": {
    page: ffmiPage,
    ui: {
      units: "단위",
      metric: "미터법",
      imperial: "야드파운드",
      sex: "성별",
      female: "여성",
      male: "남성",
      weightKg: "체중(kg)",
      weightLb: "체중(lb)",
      heightCm: "키(cm)",
      heightIn: "키(인치)",
      fat: "체지방(%)",
      lean: "제지방량 {lean}.",
      before: "키 보정 전: {n}.",
      next: "제지방량 약 {lean} 더 있으면 {band}.",
      women: "여성",
      men: "남성",
      under: "{n} 미만",
      range: "{from}–{to}",
      andUp: "{n} 이상",
      labels: {
        below: "평균 미만",
        average: "평균",
        above: "평균 이상",
        excellent: "우수",
        superior: "최상",
        rare: "무약물로는 드묾",
      },
    },
  },
  "heart-rate-zone-calculator": {
    page: hrPage,
    ui: {
      age: "나이",
      max: "최대 심박(bpm)",
      estimated: "나이 추정: 208 − 0.7 × {age} = {max}.",
      own: "내 수치 사용.",
      useEstimate: "추정값 사용",
      method: "방식",
      ofMax: "최대의 %",
      reserve: "심박 예비력",
      resting: "안정 시 심박(bpm)",
      zone: "존 {n} · {name}",
      underZone2: "무거운 세트 사이, 심박이 약 {bpm} bpm(2존 상단) 아래로 돌아오면 다음 세트를 시작해도 좋아요.",
      zones: [
        ["회복", "워밍업, 쿨다운, 세트 사이 걷기."],
        ["지구력", "대화 가능한 가벼운 유산소, 세트 사이 회복 기반."],
        ["템포", "힘들게 느껴지는 꾸준한 유산소."],
        ["역치", "강한 인터벌·서킷."],
        ["최대", "전력, 최대 1~2분."],
      ],
    },
  },
  "interval-timer": {
    page: intervalPage,
    ui: {
      kind: "종류",
      modes: { emom: "EMOM", tabata: "Tabata", custom: "맞춤" },
      every: "간격(초)",
      work: "작업(초)",
      rest: "휴식(초)",
      rounds: "라운드",
      total: "총 {time}, 5초 카운트인 포함.",
      phases: { ready: "준비", work: "작업", rest: "휴식", done: "완료" },
      waiting: "준비되면 시작",
      roundOf: "라운드 {round}/{of}",
      workRound: "작업, 라운드 {round}/{of}",
      start: "시작",
      pause: "일시정지",
      resume: "재개",
      reset: "초기화",
      again: "다시 시작",
      finished: "라운드: {rounds} · 작업: {work}",
    },
  },
  "training-max-calculator": {
    page: trainingMaxPage,
    ui: {
      units: "단위",
      tm: "트레이닝 맥스",
      pct90: "최대의 90%",
      pct85: "최대의 85%",
      hint: "90%부터. 3주차 마지막 1회가 여유 없이 안 되면 85%를 쓰세요.",
      lifts: ["스쿼트", "벤치 프레스", "데드리프트", "오버헤드 프레스"],
      max: "{name} 최대 ({unit})",
      tmLine: "트레이닝 맥스 {weight} {unit}",
      weeks: ["1주: 5회", "2주: 3회", "3주: 5·3·1회", "4주: 가벼운 주"],
      caption: "{name}: 4주 메인 세트",
      bump: '"+"는 깨끗한 반복 최대. 4주마다 벤치·프레스 TM +2.5 kg(5 lb), 스쿼트·데드 +5 kg(10 lb).',
    },
  },
};
