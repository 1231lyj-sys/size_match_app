// 참고용 사이즈표입니다. 브랜드 공식 사이트가 자바스크립트 렌더링이라 실시간으로
// 표를 긁어올 수 없었고, 리뷰 기반 "브랜드 전체가 크다/작다" 식의 일반화도
// 검색 결과 상 모델별 편차가 커서 신뢰하기 어려웠습니다 (예: 컨버스/뉴발란스/푸마/스케쳐스는
// 후기가 서로 반대로 갈림). 그래서 브랜드군(스포츠/아웃도어/유럽SPA/미국캐주얼)의
// 알려진 핏 특성 차이를 기준으로 상대적으로 배치한 "추정치"입니다.
// verified: true 인 브랜드만 실제 확인된 정보(검색으로 확인한 경향)가 일부 반영된 것이고,
// 나머지는 브랜드군 특성에 따른 추정이니 구매 전 상품 상세페이지 실측표를 꼭 확인하세요.

const CLOTHING_BRANDS = {
  // ---- 스포츠 ----
  nike: {
    label: "Nike",
    fitNote: "상의는 여유 있게 나오는 편, 하의는 브랜드 표기 그대로인 경우가 많음",
    verified: false,
    top:    { S: [96, 101], M: [101, 106], L: [106, 111], XL: [111, 116], XXL: [116, 121] },
    bottom: { S: [76, 81],  M: [81, 86],   L: [86, 91],   XL: [91, 96],   XXL: [96, 101] },
  },
  adidas: {
    label: "Adidas",
    fitNote: "정사이즈에 가깝고, 다른 브랜드보다 다소 타이트하게 나오는 편",
    verified: false,
    top:    { S: [90, 95], M: [95, 100], L: [100, 107], XL: [107, 114], XXL: [114, 121] },
    bottom: { S: [75, 80], M: [80, 85],  L: [85, 91],   XL: [91, 97],   XXL: [97, 104] },
  },
  newbalance: {
    label: "New Balance",
    fitNote: "정사이즈에 가까우나, 제품 라인마다 핏 편차가 큰 편(단일 경향으로 보기 어려움)",
    verified: true,
    top:    { S: [92, 97], M: [97, 102], L: [102, 108], XL: [108, 114], XXL: [114, 120] },
    bottom: { S: [77, 82], M: [82, 87],  L: [87, 93],   XL: [93, 99],   XXL: [99, 105] },
  },
  puma: {
    label: "Puma",
    fitNote: "타 브랜드 대비 작게 나오는 편이나, 모델별 편차가 큼(발볼 여유 있는 모델도 많음)",
    verified: true,
    top:    { S: [88, 93], M: [93, 98], L: [98, 104], XL: [104, 110], XXL: [110, 116] },
    bottom: { S: [74, 79], M: [79, 84], L: [84, 90],  XL: [90, 96],   XXL: [96, 102] },
  },
  reebok: {
    label: "Reebok",
    fitNote: "정사이즈에 가까움, 러닝화는 발볼이 좁다는 후기가 많아 신발은 여유있게 고르는 게 좋음",
    verified: true,
    top:    { S: [89, 94], M: [94, 99], L: [99, 105], XL: [105, 111], XXL: [111, 117] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 103] },
  },
  fila: {
    label: "Fila",
    fitNote: "정사이즈에 가까움",
    verified: false,
    top:    { S: [89, 94], M: [94, 99], L: [99, 105], XL: [105, 111], XXL: [111, 117] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 103] },
  },
  champion: {
    label: "Champion",
    fitNote: "미국 브랜드 특유의 넉넉한 핏, 특히 리버스위브 후드/맨투맨은 크게 나오는 편",
    verified: false,
    top:    { S: [92, 97], M: [97, 103], L: [103, 110], XL: [110, 117], XXL: [117, 124] },
    bottom: { S: [77, 82], M: [82, 88],  L: [88, 94],   XL: [94, 101],  XXL: [101, 108] },
  },
  asics: {
    label: "Asics",
    fitNote: "정사이즈, 러닝 퍼포먼스 라인은 슬림하게 나오는 편",
    verified: false,
    top:    { S: [92, 97], M: [97, 102], L: [102, 108], XL: [108, 114], XXL: [114, 120] },
    bottom: { S: [77, 82], M: [82, 87],  L: [87, 93],   XL: [93, 99],   XXL: [99, 105] },
  },
  umbro: {
    label: "Umbro",
    fitNote: "국내에서는 스트릿 오버핏 라인이 인기가 많아 넉넉하게 나오는 제품이 많음",
    verified: false,
    top:    { S: [90, 96], M: [96, 102], L: [102, 109], XL: [109, 116], XXL: [116, 123] },
    bottom: { S: [76, 81], M: [81, 87],  L: [87, 93],   XL: [93, 100],  XXL: [100, 107] },
  },
  lecoqsportif: {
    label: "Le Coq Sportif",
    fitNote: "정사이즈에 가까우나 패션 라인은 다소 슬림하게 나옴",
    verified: false,
    top:    { S: [90, 95], M: [95, 100], L: [100, 107], XL: [107, 114], XXL: [114, 121] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 104] },
  },
  skechers: {
    label: "Skechers",
    fitNote: "신발은 정사이즈라는 후기와 크게 나온다는 후기가 갈림, 모델별 편차 큼",
    verified: true,
    top:    { S: [89, 94], M: [94, 99], L: [99, 105], XL: [105, 111], XXL: [111, 117] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 103] },
  },

  // ---- 아웃도어 ----
  thenorthface: {
    label: "The North Face",
    fitNote: "레이어링을 고려한 여유핏, 브랜드 표기보다 넉넉하게 나오는 편",
    verified: false,
    top:    { S: [94, 99], M: [99, 105], L: [105, 112], XL: [112, 119], XXL: [119, 126] },
    bottom: { S: [78, 83], M: [83, 89],  L: [89, 95],   XL: [95, 102],  XXL: [102, 109] },
  },
  discovery: {
    label: "Discovery Expedition",
    fitNote: "아웃도어 특유의 여유핏, 정사이즈보다 한 사이즈 크게 느껴질 수 있음",
    verified: false,
    top:    { S: [92, 97], M: [97, 103], L: [103, 110], XL: [110, 117], XXL: [117, 124] },
    bottom: { S: [77, 82], M: [82, 88],  L: [88, 94],   XL: [94, 101],  XXL: [101, 108] },
  },
  nepa: {
    label: "Nepa",
    fitNote: "아웃도어 여유핏, 국내 체형 기준으로 재단",
    verified: false,
    top:    { S: [91, 96], M: [96, 102], L: [102, 108], XL: [108, 115], XXL: [115, 122] },
    bottom: { S: [76, 81], M: [81, 87],  L: [87, 93],   XL: [93, 100],  XXL: [100, 107] },
  },
  k2: {
    label: "K2",
    fitNote: "아웃도어 여유핏, 국내 체형 기준으로 재단",
    verified: false,
    top:    { S: [91, 96], M: [96, 102], L: [102, 108], XL: [108, 115], XXL: [115, 122] },
    bottom: { S: [76, 81], M: [81, 87],  L: [87, 93],   XL: [93, 100],  XXL: [100, 107] },
  },
  blackyak: {
    label: "Blackyak",
    fitNote: "아웃도어 중에서는 다소 슬림한 편, 정사이즈에 가까움",
    verified: false,
    top:    { S: [90, 95], M: [95, 101], L: [101, 107], XL: [107, 114], XXL: [114, 121] },
    bottom: { S: [75, 80], M: [80, 86],  L: [86, 92],   XL: [92, 99],   XXL: [99, 106] },
  },
  kolonsport: {
    label: "Kolon Sport",
    fitNote: "아웃도어 여유핏, 정사이즈보다 살짝 크게 나옴",
    verified: false,
    top:    { S: [91, 96], M: [96, 102], L: [102, 108], XL: [108, 115], XXL: [115, 122] },
    bottom: { S: [76, 81], M: [81, 87],  L: [87, 93],   XL: [93, 100],  XXL: [100, 107] },
  },
  descente: {
    label: "Descente",
    fitNote: "애슬레저 퍼포먼스 라인 위주라 타 아웃도어 브랜드보다 슬림하고 타이트하게 나옴",
    verified: false,
    top:    { S: [89, 94], M: [94, 99], L: [99, 105], XL: [105, 111], XXL: [111, 117] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 104] },
  },
  eider: {
    label: "Eider",
    fitNote: "아웃도어 여유핏",
    verified: false,
    top:    { S: [91, 96], M: [96, 102], L: [102, 108], XL: [108, 115], XXL: [115, 122] },
    bottom: { S: [76, 81], M: [81, 87],  L: [87, 93],   XL: [93, 100],  XXL: [100, 107] },
  },
  millet: {
    label: "Millet",
    fitNote: "산악 퍼포먼스 라인은 슬림하고 타이트하게 나옴",
    verified: false,
    top:    { S: [90, 95], M: [95, 100], L: [100, 106], XL: [106, 113], XXL: [113, 120] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 104] },
  },
  columbia: {
    label: "Columbia",
    fitNote: "미국 아웃도어 브랜드 특유의 여유핏, 넉넉하게 나오는 편",
    verified: false,
    top:    { S: [93, 98], M: [98, 104], L: [104, 111], XL: [111, 118], XXL: [118, 125] },
    bottom: { S: [78, 83], M: [83, 89],  L: [89, 95],   XL: [95, 102],  XXL: [102, 109] },
  },

  // ---- 캐주얼 / SPA ----
  uniqlo: {
    label: "Uniqlo",
    fitNote: "슬림핏 라인이 많아 작게 느껴질 수 있음, 애매하면 한 사이즈 업 권장",
    verified: false,
    top:    { S: [86, 91], M: [91, 97], L: [97, 103], XL: [103, 110], XXL: [110, 117] },
    bottom: { S: [71, 76], M: [76, 82], L: [82, 88],  XL: [88, 95],   XXL: [95, 102] },
  },
  zara: {
    label: "Zara",
    fitNote: "유럽 사이즈 기준. 몸통은 슬림하지만 팔·다리 기장이 긴 편이라 키가 크면 오히려 잘 맞을 수 있음",
    verified: true,
    top:    { S: [85, 90], M: [90, 96], L: [96, 102], XL: [102, 109], XXL: [109, 116] },
    bottom: { S: [70, 75], M: [75, 81], L: [81, 87],  XL: [87, 94],   XXL: [94, 101] },
  },
  hm: {
    label: "H&M",
    fitNote: "유럽 사이즈 기준. 자라와 비슷하게 몸통 슬림 + 팔다리 기장 긴 편",
    verified: true,
    top:    { S: [85, 90], M: [90, 96], L: [96, 102], XL: [102, 109], XXL: [109, 116] },
    bottom: { S: [70, 75], M: [75, 81], L: [81, 87],  XL: [87, 94],   XXL: [94, 101] },
  },
  spao: {
    label: "SPAO",
    fitNote: "국내 체형에 맞춰 재단되어 정사이즈에 가까움 (유럽 SPA 브랜드보다 한국인에게 잘 맞는 편)",
    verified: true,
    top:    { S: [89, 94], M: [94, 99], L: [99, 105], XL: [105, 111], XXL: [111, 117] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 103] },
  },
  eightseconds: {
    label: "8seconds",
    fitNote: "국내 체형에 맞춰 재단되어 정사이즈에 가까움",
    verified: false,
    top:    { S: [89, 94], M: [94, 99], L: [99, 105], XL: [105, 111], XXL: [111, 117] },
    bottom: { S: [75, 80], M: [80, 85], L: [85, 91],  XL: [91, 97],   XXL: [97, 103] },
  },
  mlbkorea: {
    label: "MLB Korea",
    fitNote: "오버핏 스트릿 라인이 많아 넉넉하게 나오는 편, 정핏 원하면 한 사이즈 다운 권장",
    verified: false,
    top:    { S: [91, 97], M: [97, 104], L: [104, 111], XL: [111, 118], XXL: [118, 125] },
    bottom: { S: [76, 82], M: [82, 88],  L: [88, 94],   XL: [94, 101],  XXL: [101, 108] },
  },
  polo: {
    label: "Polo Ralph Lauren",
    fitNote: "클래식핏은 넉넉, 슬림핏 라인은 타이트 - 라인별 편차가 큰 편이니 상품별 확인 필요",
    verified: false,
    top:    { S: [93, 98], M: [98, 104], L: [104, 111], XL: [111, 118], XXL: [118, 125] },
    bottom: { S: [77, 82], M: [82, 88],  L: [88, 94],   XL: [94, 101],  XXL: [101, 108] },
  },
  tommy: {
    label: "Tommy Hilfiger",
    fitNote: "미국 캐주얼 브랜드 특유의 넉넉한 핏",
    verified: false,
    top:    { S: [92, 97], M: [97, 103], L: [103, 110], XL: [110, 117], XXL: [117, 124] },
    bottom: { S: [77, 82], M: [82, 88],  L: [88, 94],   XL: [94, 101],  XXL: [101, 108] },
  },
  levis: {
    label: "Levi's",
    fitNote: "하의(청바지)는 보통 허리 인치 실측 사이즈로 판매 - 아래 범위는 참고용 환산치이며 실제 구매 시 인치 표기를 확인할 것",
    verified: false,
    top:    { S: [91, 96], M: [96, 102], L: [102, 108], XL: [108, 115], XXL: [115, 122] },
    bottom: { S: [76, 81], M: [81, 87],  L: [87, 93],   XL: [93, 100],  XXL: [100, 107] },
  },
};

// 신발: "정사이즈" 대비 브랜드가 작게 나오면 +mm(여유 필요), 크게 나오면 -mm
// note에 "모델별 편차 큼"이라고 되어 있는 브랜드는 브랜드 단일 경향으로 보기 어렵다는 뜻
const SHOE_BRANDS = {
  nike:       { label: "Nike",        offsetMm: 3,  note: "발볼이 좁은 라인이 많아 반사이즈~한사이즈 여유를 두는 경우가 많음" },
  adidas:     { label: "Adidas",      offsetMm: 0,  note: "대체로 정사이즈" },
  newbalance: { label: "New Balance", offsetMm: -2, note: "라스트(신발 틀)가 모델마다 달라 편차가 큼, 평소 편하게 신는 모델을 기준으로 판단 권장" },
  puma:       { label: "Puma",        offsetMm: 5,  note: "발볼 좁고 작게 나온다는 후기가 많으나 모델별 편차 큼" },
  reebok:     { label: "Reebok",      offsetMm: 5,  note: "러닝화는 발볼이 좁은 편이라는 후기가 많음" },
  asics:      { label: "Asics",       offsetMm: 0,  note: "대체로 정사이즈, 러닝화는 발볼이 넉넉한 모델이 많음" },
  skechers:   { label: "Skechers",    offsetMm: 0,  note: "정사이즈/크게 나온다는 후기가 갈림, 모델별 편차 큼" },
  converse:   { label: "Converse",    offsetMm: -7, note: "척테일러는 크게 나오는 편, 잭퍼셀 등 모델별 편차 큼" },
  vans:       { label: "Vans",        offsetMm: -2, note: "내부 공간이 넓은 편, 발볼 넓은 분들도 편하게 신는 경우 많음" },
  fila:       { label: "Fila",        offsetMm: 3,  note: "약간 작게 나오는 편" },
};

// mm -> US(남성 기준) 근사 변환표
const MM_TO_US = [
  [230, 5], [235, 5.5], [240, 6], [245, 6.5], [250, 7], [255, 7.5],
  [260, 8], [265, 8.5], [270, 9], [275, 9.5], [280, 10], [285, 10.5],
  [290, 11], [295, 11.5], [300, 12],
];

const BODY_SHAPE_FLAGS = {
  shoulder: { label: "어깨가 넓은 편", chest: 2, waist: 0 },
  belly:    { label: "배가 나온 편", chest: 1, waist: 3 },
  thigh:    { label: "허벅지가 굵은 편", chest: 0, waist: 1.5 },
  calf:     { label: "종아리가 굵은 편", chest: 0, waist: 1 },
  slim:     { label: "마른 편", chest: -2, waist: -2 },
  muscular: { label: "근육량이 많은 편", chest: 3, waist: 0.5 },
};

const SIZE_ORDER = ["S", "M", "L", "XL", "XXL"];
