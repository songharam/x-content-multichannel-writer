const $ = (selector) => document.querySelector(selector);

const voiceSamples = $("#voiceSamples");
const topics = $("#topics");
const contentMode = $("#contentMode");
const sourceLinks = $("#sourceLinks");
const blogContext = $("#blogContext");
const positioning = $("#positioning");
const dailyCount = $("#dailyCount");
const hookMode = $("#hookMode");
const angleMode = $("#angleMode");
const outputStyle = $("#outputStyle");
const strictness = $("#strictness");
const generationMode = $("#generationMode");
const aiAccessCode = $("#aiAccessCode");
const presetName = $("#presetName");
const presetSelect = $("#presetSelect");
const savedSearch = $("#savedSearch");
const sampleCount = $("#sampleCount");
const topicCount = $("#topicCount");
const voiceProfile = $("#voiceProfile");
const queue = $("#queue");
const queueMeta = $("#queueMeta");
const savedLibrary = $("#savedLibrary");
const savedMeta = $("#savedMeta");
const quickResultBar = $("#quickResultBar");
const copyAllButton = $("#copyAllButton");
const copyBestButton = $("#copyBestButton");
const showCompareButton = $("#showCompareButton");
const viewSavedButton = $("#viewSavedButton");
const feedbackPromptButton = $("#feedbackPromptButton");
const comparisonPanel = $("#comparisonPanel");
const comparisonList = $("#comparisonList");
const feedbackPromptPreview = $("#feedbackPromptPreview");
const naverBlogPackPanel = $("#naverBlogPackPanel");
const copyBlogPackButton = $("#copyBlogPackButton");
const blogHookTitles = $("#blogHookTitles");
const blogSeoTitles = $("#blogSeoTitles");
const blogOutline = $("#blogOutline");
const blogDraft = $("#blogDraft");
const blogExperienceSlot = $("#blogExperienceSlot");
const blogThumbnailCopy = $("#blogThumbnailCopy");
const blogImagePrompts = $("#blogImagePrompts");
const blogKeywordStrategy = $("#blogKeywordStrategy");
const blogSearchIntent = $("#blogSearchIntent");
const blogTitleStrategy = $("#blogTitleStrategy");
const blogImageSlots = $("#blogImageSlots");
const blogTrustChecks = $("#blogTrustChecks");
const blogCitationScore = $("#blogCitationScore");
const blogSummaryLines = $("#blogSummaryLines");
const blogQaSection = $("#blogQaSection");
const blogComparisonTable = $("#blogComparisonTable");
const blogEvidenceBox = $("#blogEvidenceBox");
const blogExperienceBox = $("#blogExperienceBox");
const blogUpdateDate = $("#blogUpdateDate");
const blogSevenDayCalendar = $("#blogSevenDayCalendar");
const blogNaverPreview = $("#blogNaverPreview");
const researchBoard = $("#researchBoard");
const researchMeta = $("#researchMeta");
const contentCalendar = $("#contentCalendar");
const calendarMeta = $("#calendarMeta");
const backupMeta = $("#backupMeta");
const modeBadge = $("#modeBadge");
const notice = $("#notice");
const analyzeButton = $("#analyzeButton");
const generateButton = $("#generateButton");
const promptButton = $("#promptButton");
const resetButton = $("#resetButton");
const startWorkbenchButton = $("#startWorkbenchButton");
const savePresetButton = $("#savePresetButton");
const loadPresetButton = $("#loadPresetButton");
const researchButton = $("#researchButton");
const clearResearchButton = $("#clearResearchButton");
const sampleDataButton = $("#sampleDataButton");
const templateButtons = document.querySelectorAll("[data-template]");
const quickJumpButtons = document.querySelectorAll("[data-quick-jump]");
const exportDataButton = $("#exportDataButton");
const importDataButton = $("#importDataButton");
const importFile = $("#importFile");
const generationSafety = $("#generationSafety");
const aiLimitStatus = $("#aiLimitStatus");
const audienceMode = $("#audienceMode");
const subscriberModeNotice = $("#subscriberModeNotice");
const adminControls = $("#adminControls");
const simpleUsageStatus = $("#simpleUsageStatus");
const newsAccessCode = $("#newsAccessCode");
const apiConnectionPanel = $("#apiConnectionPanel");
const imageAssetMode = $("#imageAssetMode");
const categorySelect = $("#categorySelect");
const fetchTopicsButton = $("#fetchTopicsButton");
const fetchNewsButton = $("#fetchNewsButton");
const newsCards = $("#newsCards");
const selectedNewsPanel = $("#selectedNewsPanel");
const seedTopicInput = $("#seedTopicInput");
const targetChannelSelect = $("#targetChannelSelect");
const generateBlogPackageButton = $("#generateBlogPackageButton");
const blogPackageResult = $("#blogPackageResult");
const copyTitleButton = $("#copyTitleButton");
const copyBodyButton = $("#copyBodyButton");
const copyCleanBlogButton = $("#copyCleanBlogButton");
const copyThreadsButton = $("#copyThreadsButton");
const copyGoogleButton = $("#copyGoogleButton");
const copyBlogPostButton = $("#copyBlogPostButton");
const copySourceGuideButton = $("#copySourceGuideButton");
const copyImageSlotsButton = $("#copyImageSlotsButton");
const copyBlogPackageButton = $("#copyBlogPackageButton");
const generateImagesButton = $("#generateImagesButton");
const downloadBlogPackageButton = $("#downloadBlogPackageButton");
const copyImagePromptsButton = $("#copyImagePromptsButton");
const newsStatus = $("#newsStatus");
const diagnosticsMeta = $("#diagnosticsMeta");
const runDiagnosticsButton = $("#runDiagnosticsButton");
const diagnosticsResult = $("#diagnosticsResult");

const STORAGE = {
  samples: "solo-x-auto-samples",
  topics: "solo-x-auto-topics",
  positioning: "solo-x-auto-positioning",
  dailyCount: "solo-x-auto-daily-count",
  hookMode: "solo-x-auto-hook-mode",
  angleMode: "solo-x-auto-angle-mode",
  outputStyle: "solo-x-auto-output-style",
  strictness: "solo-x-auto-strictness",
  generationMode: "solo-content-generation-mode",
  aiUsage: "solo-content-ai-usage",
  profile: "solo-x-auto-profile",
  queue: "solo-x-auto-queue",
  contentMode: "solo-x-auto-content-mode",
  sourceLinks: "solo-x-auto-source-links",
  blogContext: "solo-x-auto-blog-context",
  archive: "solo-content-archive",
  presets: "solo-content-voice-presets",
  research: "solo-content-research-board",
  calendar: "solo-content-calendar",
  feedback: "solo-content-feedback-log",
  blogPack: "solo-content-naver-blog-pack",
  aiNews: "solo-content-ai-news",
  selectedNews: "solo-content-selected-news",
  simpleBlogPackage: "solo-content-simple-blog-package",
  imageAssetMode: "solo-content-image-asset-mode",
  audienceMode: "solo-content-audience-mode",
  categoryId: "solo-content-category-id",
  clientId: "solo-content-client-id",
  usedTopicKeys: "solo-content-used-topic-keys",
  seedText: "solo-content-seed-text",
};

const AI_DAILY_LIMIT = 3;
const BLOG_SEGMENT_STEPS = [
  "도입과 문제 제기",
  "핵심 설명과 판단 기준",
  "실제 적용 장면과 예시",
  "반대 상황과 주의할 점",
  "독자 행동과 마무리",
];
let simpleNewsItems = [];
let selectedNewsItem = null;
let simpleBlogPackage = null;
let simpleWorkflowBusy = false;
let usedTopicKeys = new Set();
let apiHealthState = {
  checked: false,
  ready: false,
  message: "API 상태를 확인하고 있습니다.",
};
let simpleUsageState = {
  userDailyAiLimit: 3,
  serverDailyAiLimit: 20,
  userRemaining: null,
  globalRemaining: null,
};

const contentModeLabels = {
  x: "스레드 글",
  shorts: "쇼츠 대본",
  "naver-blog": "네이버 블로그",
  product: "상품 추천 글",
  "image-prompt": "이미지 프롬프트",
  hook: "강한 훅",
  comment: "댓글 유도 문장",
};

const hookLabels = {
  auto: "자동",
  number: "숫자",
  confession: "자백",
  twist: "반전",
  empathy: "공감",
};

const angleLabels = {
  auto: "자동",
  problem: "문제 제기",
  lesson: "배운 점",
  contrarian: "반대 관점",
};

const calendarStatusLabels = {
  draft: "작성 전",
  ready: "작성 완료",
  published: "발행 완료",
  winner: "반응 좋음",
};

const backupCollectionLabels = {
  archive: "저장 글",
  research: "리서치 보드",
  calendar: "콘텐츠 캘린더",
  presets: "말투 프리셋",
};

const sampleData = {
  samples: [
    "예시 말투 샘플",
    "예시 스레드 글",
    "AI 자동화 직접 해보니까 처음엔 도구보다 입력값이 문제였음",
    "막히는 사람은 기능을 더 찾기보다 오늘 쓸 주제부터 좁히는 게 먼저임",
    "",
    "예시 쇼츠 대본",
    "0-2초: 콘텐츠 만들 때 제일 오래 걸리는 건 글쓰기보다 판단임",
    "3-8초: 그래서 나는 훅, 근거, 주의 표현을 먼저 분리해서 본다",
    "9-15초: 이 순서로 하면 AI 초안도 훨씬 덜 흔들림",
    "",
    "예시 블로그 초안",
    "AI 콘텐츠 자동화는 완성품을 맡기는 도구가 아니라 자료 정리와 초안 후보를 빠르게 만드는 작업대에 가깝다",
    "공식 출처, 직접 테스트 화면, 실제 사용 경험을 분리해두면 글 신뢰도가 올라간다",
    "",
    "예시 상품 추천 글",
    "상품 추천은 먼저 누구에게 맞는지 좁히는 게 중요함",
    "가격보다 반복해서 쓸 이유, 주의할 점, 대체 선택지를 같이 보여줘야 덜 광고처럼 보인다",
    "",
    "콘텐츠 만들 때 제일 오래 걸리는 건 글쓰기보다 판단임",
    "그래서 나는 훅, 근거, 주의 표현을 먼저 분리해서 본다",
    "",
    "좋은 도구도 그냥 쓰면 별로고 루틴에 넣으면 체감이 달라짐",
    "너라면 이걸 어디부터 자동화하고 싶음",
  ].join("\n"),
  topics: [
    "AI 콘텐츠 자동화 루틴",
    "스레드 글을 매일 쓰기 어려운 이유",
    "쇼츠 대본을 빠르게 뽑는 법",
    "네이버 블로그 초안을 안전하게 만드는 법",
    "쿠팡 파트너스 상품 추천 글 쓰는 기준",
  ].join("\n"),
  sources: [
    "예시 출처",
    "https://openai.com/news/",
    "https://help.x.com/",
    "https://support.google.com/youtube/",
  ].join("\n"),
  context: "직접 테스트 화면, 생성 전후 비교, 실제로 막힌 부분을 캡처해서 넣는다",
  positioning: "AI 툴을 직접 써보고 콘텐츠 루틴으로 바꾸는 사람",
};

const templatePresets = {
  "ai-account": {
    label: "AI 계정용",
    contentMode: "x",
    topics: [
      "AI 계정이 매일 글감을 고르는 법",
      "AI 툴 써보고 느낀 진짜 장점",
      "초보자가 자동화에서 먼저 버릴 욕심",
    ],
    sources: ["https://openai.com/news/", "https://help.x.com/"],
    context: "스레드에 공유할 짧은 경험 글. 과장 없이 직접 테스트한 느낌 중심.",
    positioning: "AI 툴을 직접 써보고 쉬운 말로 공유하는 계정",
    dailyCount: "2",
    hookMode: "auto",
    angleMode: "problem",
    outputStyle: "short",
    strictness: "3",
  },
  shorts: {
    label: "쇼츠용",
    contentMode: "shorts",
    topics: [
      "AI로 쇼츠 대본을 빨리 뽑는 법",
      "콘텐츠 초안 만들 때 처음 2초 훅 잡기",
    ],
    sources: ["https://support.google.com/youtube/"],
    context: "첫 화면은 작업 전후 비교, 두 번째 화면은 프롬프트 입력, 마지막은 결과 복사 장면.",
    positioning: "AI 자동화를 짧은 영상으로 쉽게 보여주는 크리에이터",
    dailyCount: "2",
    hookMode: "empathy",
    angleMode: "lesson",
    outputStyle: "short",
    strictness: "2",
  },
  blog: {
    label: "블로그용",
    contentMode: "naver-blog",
    topics: [
      "AI 콘텐츠 자동화 작업대 사용법",
      "네이버 블로그 초안을 안전하게 만드는 기준",
    ],
    sources: ["https://openai.com/news/", "https://help.naver.com/"],
    context: "직접 테스트 화면, 생성 전후 비교, 출처 확인 체크리스트를 넣는다.",
    positioning: "AI 툴을 직접 써보고 블로그 초안으로 정리하는 사람",
    dailyCount: "2",
    hookMode: "number",
    angleMode: "problem",
    outputStyle: "short",
    strictness: "2",
  },
  product: {
    label: "상품 추천용",
    contentMode: "product",
    topics: [
      "AI 작업용 키보드 추천 기준",
      "콘텐츠 만드는 사람에게 필요한 데스크 아이템",
    ],
    sources: ["https://partners.coupang.com/", "https://www.coupang.com/"],
    context: "쿠팡 파트너스 링크가 포함될 수 있음을 밝히고, 맞는 사람/안 맞는 사람을 분리한다.",
    positioning: "AI 작업과 콘텐츠 루틴에 실제로 필요한 도구를 추천하는 계정",
    dailyCount: "2",
    hookMode: "auto",
    angleMode: "contrarian",
    outputStyle: "short",
    strictness: "2",
  },
};

const variationLabels = ["문제 제기", "실전 루틴", "반대 관점", "체크리스트", "사례형", "비교형"];

const modeVariationGuides = {
  x: [
    "문제 한 줄로 시작하고 마지막은 경험 질문으로 끝낸다",
    "반대 관점으로 시작하고 실행 기준 하나만 남긴다",
    "체크리스트처럼 3단계로 쪼개서 바로 복사 가능하게 쓴다",
  ],
  shorts: [
    "초반 2초에는 손실감을 건드리고 중간에는 화면 전환을 빠르게 둔다",
    "실패 장면에서 시작하고 마지막에는 선택지형 댓글을 붙인다",
    "전후 비교 구조로 시청자가 바로 차이를 보게 만든다",
  ],
  "naver-blog": [
    "검색 의도와 공식 출처를 먼저 세우고 직접 경험 자리를 남긴다",
    "초보자가 먼저 확인할 기준을 체크리스트로 분리한다",
    "장점보다 한계와 재확인 항목을 먼저 보여 신뢰감을 만든다",
  ],
  product: [
    "누구에게 맞는지부터 좁히고 구매 전 확인 항목을 붙인다",
    "문제 상황, 선택 기준, 조심할 점 순서로 쓴다",
    "가격보다 반복 사용 이유를 중심으로 추천한다",
  ],
  "image-prompt": [
    "현실적인 사용 장면과 조명, 비율, 금지 요소를 분리한다",
    "주요 피사체를 앞에 놓고 텍스트 요소를 최소화한다",
    "썸네일용 대비와 모바일 가독성을 함께 명시한다",
  ],
  hook: [
    "손실 회피형, 반대 관점형, 실수 지적형을 섞는다",
    "짧은 단정문과 질문형을 번갈아 쓴다",
    "초보자가 바로 이해할 수 있는 말로 바꾼다",
  ],
  comment: [
    "A/B 선택지, 경험 공유, 반박 유도 질문을 섞는다",
    "대답하기 쉬운 한 줄 질문으로 만든다",
    "독자가 자기 상황을 적게 만드는 문장으로 끝낸다",
  ],
};

const cautionChecks = [
  { label: "과장 단정", regex: /무조건|100%|백퍼|완벽하게 해결|보장|확정/ },
  { label: "수익 과장", regex: /수익 인증|클릭만 하면 돈|월\s*\d+\s*만원 보장|돈복사/ },
  { label: "의학 단정", regex: /치료|완치|효능 보장|부작용 없음/ },
  { label: "위험 운영", regex: /몰래|숨기고|규정 우회|계정 정지 안 됨/ },
  { label: "검수 누락", regex: /검수 없이|바로 올려도 됨/ },
];

const stopWords = new Set([
  "그리고",
  "하지만",
  "그래서",
  "진짜",
  "그냥",
  "너무",
  "이건",
  "나는",
  "내가",
  "있는",
  "없는",
  "하면",
  "해야",
  "된다",
  "같다",
]);

function init() {
  voiceSamples.value = localStorage.getItem(STORAGE.samples) || "";
  topics.value = localStorage.getItem(STORAGE.topics) || "";
  positioning.value = localStorage.getItem(STORAGE.positioning) || "";
  dailyCount.value = localStorage.getItem(STORAGE.dailyCount) || "2";
  hookMode.value = localStorage.getItem(STORAGE.hookMode) || "auto";
  angleMode.value = localStorage.getItem(STORAGE.angleMode) || "auto";
  outputStyle.value = localStorage.getItem(STORAGE.outputStyle) || "short";
  strictness.value = localStorage.getItem(STORAGE.strictness) || "2";
  contentMode.value = localStorage.getItem(STORAGE.contentMode) || "x";
  generationMode.value = localStorage.getItem(STORAGE.generationMode) || "local";
  sourceLinks.value = localStorage.getItem(STORAGE.sourceLinks) || "";
  blogContext.value = localStorage.getItem(STORAGE.blogContext) || "";

  const savedProfile = loadJson(STORAGE.profile);
  const savedQueue = loadJson(STORAGE.queue);
  usedTopicKeys = new Set(loadJson(STORAGE.usedTopicKeys) || []);
  simpleNewsItems = loadJson(STORAGE.aiNews) || [];
  selectedNewsItem = loadJson(STORAGE.selectedNews);
  simpleBlogPackage = loadJson(STORAGE.simpleBlogPackage);
  if (seedTopicInput) seedTopicInput.value = localStorage.getItem(STORAGE.seedText) || "";
  if (seedTopicInput && simpleBlogPackage?.contentType !== "multichannel-content") simpleBlogPackage = null;
  if (categorySelect) categorySelect.value = localStorage.getItem(STORAGE.categoryId) || "ai-news";
  simpleNewsItems = filterUnusedTopics(simpleNewsItems);
  if (selectedNewsItem && usedTopicKeys.has(getTopicKey(selectedNewsItem))) selectedNewsItem = simpleNewsItems[0] || null;
  if (imageAssetMode) imageAssetMode.value = localStorage.getItem(STORAGE.imageAssetMode) || "prompts";
  if (audienceMode) audienceMode.value = localStorage.getItem(STORAGE.audienceMode) || "subscriber";
  getSimpleClientId();

  renderPresetOptions();
  updateCounts();
  renderTopicCards(simpleNewsItems);
  renderSelectedTopic();
  renderBlogPackageResult(simpleBlogPackage);
  applyAudienceMode();
  renderUsageStatus();
  updateSimpleWorkflowButtons();
  renderProfile(savedProfile);
  renderQueue(savedQueue || []);
  renderSavedLibrary();
  renderResearchBoard(loadJson(STORAGE.research) || []);
  renderContentCalendar();
  updateModeCopy();
  updateGenerationSafety();
  updateAiLimitStatus();
  detectMode();
}

function detectMode() {
  if (location.protocol === "http:" || location.protocol === "https:") {
    setApiHealthState({
      checked: false,
      ready: false,
      message: "API 상태를 확인하고 있습니다.",
    });
    modeBadge.textContent = "AI 연결 확인 중";
    renderApiConnectionPanel({
      state: "checking",
      title: "API 상태 확인 중",
      detail: "서버 환경변수와 관리자 코드 보호 설정을 확인하고 있습니다.",
    });
    fetch("/api/health")
      .then((response) => response.json())
      .then((data) => {
        updateUsageFromResponse(data);
        if (data.ready && data.protected) {
          modeBadge.textContent = "AI 연결됨";
          notice.innerHTML = "OpenAI API가 연결되어 있습니다. 공개용 상단 앱은 내 브라우저 기준 하루 3번까지 AI 생성을 실행합니다.";
          renderApiConnectionPanel({
            state: "ok",
            title: "OpenAI 연결됨",
            detail: `모델 ${data.model || "unknown"} · 내 브라우저 일일 제한 ${data.userDailyAiLimit || 3}회 · 서버 일일 제한 ${data.serverDailyAiLimit || "-"}회`,
          });
          setApiHealthState({
            checked: true,
            ready: true,
            message: "OpenAI API가 연결되어 있습니다.",
          });
          return;
        }

        if (data.ready) {
          modeBadge.textContent = "AI 연결됨";
          notice.innerHTML = "<code>OPENAI_API_KEY</code>가 연결되어 있습니다. 공개용 상단 앱은 하루 3번 제한으로 동작합니다.";
          renderApiConnectionPanel({
            state: "ok",
            title: "OpenAI 연결됨",
            detail: `모델 ${data.model || "unknown"} · 내 브라우저 일일 제한 ${data.userDailyAiLimit || 3}회`,
          });
          setApiHealthState({
            checked: true,
            ready: true,
            message: "OpenAI API가 연결되어 있습니다.",
          });
          return;
        }

        modeBadge.textContent = "로컬 초안 모드";
        notice.innerHTML = "<code>OPENAI_API_KEY</code>가 없어서 AI 원고 생성은 중단됩니다. 가짜 원고는 보여주지 않습니다.";
        renderApiConnectionPanel({
          state: "warn",
          title: "OpenAI 키 없음",
          detail: "이 서버에 OPENAI_API_KEY가 연결되지 않았습니다. Netlify 환경변수에 OPENAI_API_KEY를 넣고 다시 배포해야 생성됩니다.",
        });
        setApiHealthState({
          checked: true,
          ready: false,
          message: "이 서버에 OPENAI_API_KEY가 없습니다.",
        });
      })
      .catch(() => {
        modeBadge.textContent = "로컬 초안 모드";
        renderApiConnectionPanel({
          state: "warn",
          title: "API 상태 확인 실패",
          detail: "로컬 파일로 열었거나 서버가 꺼져 있을 수 있습니다. node server.js 또는 Netlify 주소에서 실행하세요.",
        });
        setApiHealthState({
          checked: true,
          ready: false,
          message: "API 상태 확인에 실패했습니다.",
        });
      });
    return;
  }

  modeBadge.textContent = "로컬 초안 모드";
  renderApiConnectionPanel({
    state: "warn",
    title: "서버 연결 없음",
    detail: "로컬 파일로 직접 열면 API를 사용할 수 없습니다. node server.js 또는 Netlify 배포 주소에서 실행하세요.",
  });
  setApiHealthState({
    checked: true,
    ready: false,
    message: "서버 연결이 없습니다.",
  });
}

function renderApiConnectionPanel({ state = "warn", title = "API 상태", detail = "" } = {}) {
  if (!apiConnectionPanel) return;

  apiConnectionPanel.classList.remove("ok", "warn", "checking");
  apiConnectionPanel.classList.add(state);
  apiConnectionPanel.innerHTML = `
    <strong>${escapeHtml(title)}</strong>
    <p>${escapeHtml(detail)}</p>
  `;
}

function setApiHealthState(next = {}) {
  apiHealthState = {
    ...apiHealthState,
    ...next,
  };
  updateSimpleWorkflowButtons();
}

async function ensureOpenAiReadyForGeneration() {
  if (!canUseBrowserApi()) {
    setNewsStatus("로컬 파일로 열면 AI 생성 API를 호출할 수 없습니다. node server.js 또는 Netlify 주소에서 실행하세요.", "warn");
    return false;
  }

  if (apiHealthState.ready) return true;

  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    updateUsageFromResponse(data);

    if (!response.ok) {
      throw new Error(data.message || text || `${response.status} ${response.statusText}`);
    }

    setApiHealthState({
      checked: true,
      ready: Boolean(data.ready),
      message: data.ready ? "OpenAI API가 연결되어 있습니다." : "이 서버에 OPENAI_API_KEY가 없습니다.",
    });

    if (data.ready) {
      renderApiConnectionPanel({
        state: "ok",
        title: "OpenAI 연결됨",
        detail: `모델 ${data.model || "unknown"} · 내 브라우저 일일 제한 ${data.userDailyAiLimit || 3}회`,
      });
      return true;
    }

    renderApiConnectionPanel({
      state: "warn",
      title: "OpenAI 키 없음",
      detail: "이 서버에 OPENAI_API_KEY가 연결되지 않았습니다. Netlify 환경변수에 OPENAI_API_KEY를 넣고 다시 배포해야 생성됩니다.",
    });
    setNewsStatus("OpenAI API 키가 이 서버에 연결되지 않아 원고를 만들 수 없습니다. Netlify 환경변수 OPENAI_API_KEY 적용 후 다시 배포하세요.", "warn");
    return false;
  } catch (error) {
    setApiHealthState({
      checked: true,
      ready: false,
      message: error.message || "API 상태 확인에 실패했습니다.",
    });
    renderApiConnectionPanel({
      state: "warn",
      title: "API 상태 확인 실패",
      detail: error.message || "서버 API 상태를 확인하지 못했습니다.",
    });
    setNewsStatus(error.message || "API 상태를 확인하지 못해서 생성을 중단했습니다.", "warn");
    return false;
  }
}

function getAudienceMode() {
  return audienceMode?.value === "admin" ? "admin" : "subscriber";
}

function getSimpleClientId() {
  let clientId = localStorage.getItem(STORAGE.clientId);
  if (!clientId) {
    clientId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `client-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(STORAGE.clientId, clientId);
  }
  return clientId;
}

function simpleApiPayload(extra = {}) {
  return {
    ...extra,
    audienceMode: getAudienceMode(),
    accessCode: getAudienceMode() === "admin" ? getSimpleAccessCode() : "",
    clientId: getSimpleClientId(),
    date: todayDateKey(),
  };
}

function getSeedText() {
  return String(seedTopicInput?.value || "").trim();
}

function getTargetChannel() {
  const value = String(targetChannelSelect?.value || "blog").trim();
  if (["blog", "google", "threads"].includes(value)) return value;
  return "blog";
}

function targetChannelLabel(channel = getTargetChannel()) {
  if (channel === "google") return "구글 검색용 글";
  if (channel === "threads") return "스레드 글";
  return "네이버 블로그 원고";
}

function isContentExpansionPackage(blogPackage = null) {
  return blogPackage?.contentType === "multichannel-content";
}

function contentExpansionGeneratedChannels(packageData = {}) {
  if (Array.isArray(packageData.generatedChannels) && packageData.generatedChannels.length) {
    return packageData.generatedChannels.filter((channel) => ["blog", "google", "threads"].includes(channel));
  }
  return [
    packageData.blogPost?.copyText ? "blog" : "",
    packageData.googleArticle?.copyText ? "google" : "",
    packageData.threadsPost?.copyText ? "threads" : "",
  ].filter(Boolean);
}

function formatContentExpansionCopyTextClient(packageData = {}) {
  const blocks = [];
  if (packageData.blogPost?.copyText) blocks.push("Naver", packageData.blogPost.copyText);
  if (packageData.googleArticle?.copyText) blocks.push("Google", packageData.googleArticle.copyText);
  if (packageData.threadsPost?.copyText) blocks.push("Threads", packageData.threadsPost.copyText);
  if (packageData.sourceCaptureGuide?.copyText) blocks.push("Sources and Capture Guide", packageData.sourceCaptureGuide.copyText);
  return blocks.join("\n\n").replace(/\n{4,}/g, "\n\n\n").trim();
}

function formatBlogPostCopyTextClient(blogPost = {}) {
  return [blogPost.title, blogPost.body].filter(Boolean).join("\n\n").replace(/\n{4,}/g, "\n\n\n").trim();
}

function mergeContentExpansionPackage(previous, next, seedText) {
  if (!next) return null;

  if (!isContentExpansionPackage(previous) || previous.sourceText !== seedText) {
    const fresh = { ...next, sourceText: seedText };
    fresh.generatedChannels = contentExpansionGeneratedChannels(fresh);
    fresh.copyText = formatContentExpansionCopyTextClient(fresh);
    return fresh;
  }

  const generatedChannels = contentExpansionGeneratedChannels(next);
  const merged = {
    ...previous,
    sourceText: seedText,
    targetChannel: next.targetChannel || generatedChannels[0] || previous.targetChannel,
    generatedChannels: [...new Set([...contentExpansionGeneratedChannels(previous), ...generatedChannels])],
    safetyNotes: next.safetyNotes?.length ? next.safetyNotes : previous.safetyNotes,
  };
  if (next.blogPost) merged.blogPost = next.blogPost;
  if (next.googleArticle) merged.googleArticle = next.googleArticle;
  if (next.threadsPost) merged.threadsPost = next.threadsPost;
  if (next.sourceCaptureGuide?.copyText) merged.sourceCaptureGuide = next.sourceCaptureGuide;
  merged.copyText = formatContentExpansionCopyTextClient(merged);
  return merged;
}

function mergeBlogSegmentPackage(previous, next, seedText, index, total) {
  const segment = next?.blogSegment || {};
  const body = String(segment.body || next?.blogPost?.body || "").trim();
  const title = String(segment.title || next?.blogPost?.title || previous?.blogPost?.title || "네이버 블로그 원고").trim();
  const sections = Array.isArray(previous?.blogPostSegments) ? [...previous.blogPostSegments] : Array.from({ length: total }, () => "");
  sections[index - 1] = body;

  const merged = {
    ...(isContentExpansionPackage(previous) ? previous : {}),
    contentType: "multichannel-content",
    sourceText: seedText,
    targetChannel: "blog",
    generatedChannels: [...new Set([...(isContentExpansionPackage(previous) ? contentExpansionGeneratedChannels(previous) : []), "blog"])],
    blogPostSegments: sections,
    blogPost: {
      title,
      titleCandidates: next?.blogPost?.titleCandidates?.length ? next.blogPost.titleCandidates : previous?.blogPost?.titleCandidates || [title],
      body: sections.filter(Boolean).join("\n\n"),
    },
    sourceCaptureGuide: next?.sourceCaptureGuide?.copyText ? next.sourceCaptureGuide : previous?.sourceCaptureGuide,
    safetyNotes: next?.safetyNotes?.length ? next.safetyNotes : previous?.safetyNotes || [],
  };
  merged.blogPost.copyText = formatBlogPostCopyTextClient(merged.blogPost);
  merged.copyText = formatContentExpansionCopyTextClient(merged);
  return merged;
}

function applyAudienceMode() {
  const mode = getAudienceMode();
  localStorage.setItem(STORAGE.audienceMode, mode);
  if (adminControls) adminControls.hidden = mode !== "admin";
  if (subscriberModeNotice) subscriberModeNotice.hidden = mode !== "subscriber";
  if (generateImagesButton) generateImagesButton.hidden = mode !== "admin";
  if (runDiagnosticsButton) runDiagnosticsButton.closest("#diagnosticsPanel")?.classList.remove("admin-only-hidden");
  if (mode === "subscriber" && imageAssetMode) imageAssetMode.value = "prompts";
  renderUsageStatus();
  updateSimpleWorkflowButtons();
}

function updateUsageFromResponse(data = {}) {
  if (typeof data.userDailyAiLimit === "number") simpleUsageState.userDailyAiLimit = data.userDailyAiLimit;
  if (typeof data.serverDailyAiLimit === "number") simpleUsageState.serverDailyAiLimit = data.serverDailyAiLimit;
  const usage = data.usage || {};
  if (typeof usage.userLimit === "number") simpleUsageState.userDailyAiLimit = usage.userLimit;
  if (typeof usage.globalLimit === "number") simpleUsageState.serverDailyAiLimit = usage.globalLimit;
  if (typeof usage.userRemaining === "number") simpleUsageState.userRemaining = usage.userRemaining;
  if (typeof usage.globalRemaining === "number") simpleUsageState.globalRemaining = usage.globalRemaining;
  renderUsageStatus();
}

function renderUsageStatus() {
  if (!simpleUsageStatus) return;

  const userLimit = simpleUsageState.userDailyAiLimit ?? 3;
  const globalLimit = simpleUsageState.serverDailyAiLimit ?? 20;
  const userRemaining = simpleUsageState.userRemaining ?? userLimit;
  const globalRemaining = simpleUsageState.globalRemaining ?? globalLimit;
  simpleUsageStatus.textContent = `오늘 남은 AI 생성: 내 브라우저 ${userRemaining}/${userLimit}회, 서버 전체 ${globalRemaining}/${globalLimit}회`;
  simpleUsageStatus.classList.toggle("warn", userRemaining <= 0 || globalRemaining <= 0);
}

function getTopicKey(item = {}) {
  const category = cleanInline(item.categoryId || categorySelect?.value || "topic");
  const date = cleanInline(item.date || todayDateKey());
  const id = cleanInline(item.id || item.title || "");
  return [category, date, id].filter(Boolean).join("::").toLowerCase();
}

function filterUnusedTopics(items = []) {
  return items.filter((item) => !usedTopicKeys.has(getTopicKey(item)));
}

function rememberUsedTopic(item) {
  const key = getTopicKey(item);
  if (!key) return;

  usedTopicKeys.add(key);
  const compactKeys = Array.from(usedTopicKeys).slice(-240);
  usedTopicKeys = new Set(compactKeys);
  localStorage.setItem(STORAGE.usedTopicKeys, JSON.stringify(compactKeys));
}

function stripInlineImageInstructions(value) {
  return String(value || "")
    .split(/\r?\n/)
    .filter((line) => !/이미지\s*\d*\s*삽입\s*위치|이미지\s*삽입\s*위치|이미지\s*프롬프트|관련\s*이미지\s*프롬프트|image\s*(slot|prompt)/i.test(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function removeMarkdownFormatting(value) {
  return String(value || "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1");
}

function removeBlogCategoryPrefixes(value) {
  const categoryPrefixPattern =
    /^(AI\s*뉴스|돈\s*되는\s*AI\s*활용|유튜브\/쇼츠|네이버\s*블로그|생산성\s*자동화|부업\/창업|앱\/웹서비스\s*아이디어|마케팅\/브랜딩|크리에이터\s*도구|트렌드\s*분석)\s*[:：]\s*/;

  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.replace(categoryPrefixPattern, ""))
    .join("\n");
}

function removeUploadNoise(value) {
  const text = String(value || "")
    .replace(/\([^)]*https?:\/\/[^)]*\)/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/초안/g, "글");

  return text
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => !/네이버\s*최종|붙여넣기\s*전|보강하면 좋은 부분|검색 인용|발행 전 체크|출처 박스|출처 및 최신 확인 날짜|^출처$|^##?\s*출처|공식 출처:|최신 확인 날짜:|수동 발행 보조|AI가 초안|검색 노출과 인용 여부|^\s*.+\(\d{4}-\d{2}-\d{2}\):\s*$/.test(line))
    .join("\n");
}

function polishReadablePostText(value) {
  const lines = String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\s+([,.!?])/g, "$1")
    .split("\n")
    .map((line) => line.trim())
    .filter((line, index, list) => line || list[index - 1]);

  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatNaverPlainPost(blogPackage = {}) {
  const body = blogPackage.body || "";
  const hasBodyQa = /(^|\n)\s*Q\.|Q&A/.test(body);
  const qa = (blogPackage.qa || []).map((item) => `Q. ${item.question}\nA. ${item.answer}`).join("\n\n");
  const raw = [
    blogPackage.title || "",
    "",
    blogPackage.intro || "",
    "",
    body,
    !hasBodyQa && qa ? "\nQ&A" : "",
    !hasBodyQa ? qa : "",
  ].join("\n");

  return polishReadablePostText(removeUploadNoise(removeBlogCategoryPrefixes(removeMarkdownFormatting(stripInlineImageInstructions(raw)))))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildPublishReadyBodyCopy(blogPackage = {}) {
  return formatNaverPlainPost(blogPackage);
}

function renderReadablePostPreview(text) {
  const blocks = String(text || "")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block, index) => {
      const isHeading = index > 0 && !/[.!?。]$/.test(block) && block.length <= 34 && !block.includes("\n");
      const content = escapeHtml(block).replace(/\n/g, "<br />");
      return isHeading ? `<h5>${content}</h5>` : `<p>${content}</p>`;
    })
    .join("");
}

async function fetchTodayTopics() {
  if (!canUseBrowserApi()) {
    setNewsStatus("로컬 파일로 열면 주제 추천 API를 호출할 수 없다. node server.js로 실행해줘.", "warn");
    return;
  }

  const categoryId = categorySelect?.value || "ai-news";
  localStorage.setItem(STORAGE.categoryId, categoryId);
  setNewsBusy(true, "주제 추천 중");

  try {
    const data = await postJson("/api/topics", simpleApiPayload({ categoryId }));
    updateUsageFromResponse(data);

    simpleNewsItems = filterUnusedTopics(Array.isArray(data.topics) ? data.topics : []);
    selectedNewsItem = simpleNewsItems[0] || null;
    simpleBlogPackage = null;
    localStorage.setItem(STORAGE.aiNews, JSON.stringify(simpleNewsItems));
    localStorage.setItem(STORAGE.selectedNews, JSON.stringify(selectedNewsItem));
    localStorage.removeItem(STORAGE.simpleBlogPackage);
    renderTopicCards(simpleNewsItems);
    renderSelectedTopic();
    renderBlogPackageResult(null);
    updateSimpleWorkflowButtons();

    const modeText = data.mode === "live" ? "AI 추천" : "샘플 추천";
    const fallbackText = data.fallbackReason ? ` ${data.fallbackReason}` : "";
    setNewsStatus(`${modeText}으로 오늘 주제 ${simpleNewsItems.length}개를 불러왔다. 하나를 선택하면 블로그 글을 만들 수 있다.${fallbackText}`);
  } catch (error) {
    setNewsStatus(error.message || "오늘 주제를 불러오지 못했다.", "warn");
  } finally {
    setNewsBusy(false);
  }
}

function renderTopicCards(items = []) {
  if (!newsCards) return;

  if (!items.length) {
    newsCards.innerHTML = `<div class="empty compact-empty">카테고리를 고르고 오늘 주제 10개 추천을 누르면 카드가 표시된다.</div>`;
    return;
  }

  newsCards.innerHTML = items
    .map((item, index) => {
      const active = selectedNewsItem?.title === item.title && selectedNewsItem?.categoryId === item.categoryId;
      return `
        <article class="news-card${active ? " active" : ""}">
          <div class="news-card-meta">${escapeHtml(item.categoryName || "카테고리")} · ${escapeHtml(item.date || todayDateKey())}</div>
          <div class="news-score-summary">
            <span>오늘 주제</span>
            <strong>${index + 1}/10</strong>
          </div>
          <strong>${escapeHtml(item.title || "오늘의 블로그 주제")}</strong>
          <p>${escapeHtml(item.hook || "독자가 클릭하고 싶은 훅을 확인한다.")}</p>
          <p>${escapeHtml(item.whyHot || "왜 지금 중요한지 확인할 주제다.")}</p>
          <p><strong>블로그 관점:</strong> ${escapeHtml(item.blogAngle || "초보자도 이해하기 쉽게 정리한다.")}</p>
          <div class="avoid-claims">
            <strong>발행 전 확인</strong>
            <span>${escapeHtml(item.sourceHint || "공식 출처와 최신 날짜를 확인한다.")}</span>
            <span>${escapeHtml(item.caution || "확인되지 않은 효과를 단정하지 않는다.")}</span>
          </div>
          <button class="secondary-button" type="button" data-topic-index="${index}">이 주제로 글 쓰기</button>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll("[data-topic-index]").forEach((button) => {
    button.addEventListener("click", () => selectTopicIdea(Number(button.dataset.topicIndex)));
  });
}

function selectTopicIdea(index) {
  selectedNewsItem = simpleNewsItems[index] || null;
  simpleBlogPackage = null;
  localStorage.setItem(STORAGE.selectedNews, JSON.stringify(selectedNewsItem));
  localStorage.removeItem(STORAGE.simpleBlogPackage);
  renderTopicCards(simpleNewsItems);
  renderSelectedTopic();
  renderBlogPackageResult(null);
  updateSimpleWorkflowButtons();
  setNewsStatus("주제를 선택했다. 이제 블로그 글 생성을 누르면 된다.");
}

function renderSelectedTopic() {
  if (!selectedNewsPanel) return;

  if (!selectedNewsItem) {
    selectedNewsPanel.innerHTML = `<div class="empty compact-empty">주제를 선택하면 여기에서 훅과 블로그 관점을 확인한다.</div>`;
    return;
  }

  selectedNewsPanel.innerHTML = `
    <article class="selected-news-card">
      <div class="news-card-meta">선택한 주제 · ${escapeHtml(selectedNewsItem.categoryName || "카테고리")} · ${escapeHtml(selectedNewsItem.date || todayDateKey())}</div>
      <h3>${escapeHtml(selectedNewsItem.title)}</h3>
      <p><strong>훅:</strong> ${escapeHtml(selectedNewsItem.hook || "독자가 클릭할 이유를 정리한다.")}</p>
      <p><strong>왜 핫한가:</strong> ${escapeHtml(selectedNewsItem.whyHot || "오늘 다룰 가치가 있는 주제다.")}</p>
      <p><strong>블로그 관점:</strong> ${escapeHtml(selectedNewsItem.blogAngle || "초보자도 이해할 수 있게 단계별로 쓴다.")}</p>
      <p><strong>확인할 출처:</strong> ${escapeHtml(selectedNewsItem.sourceHint || "공식 자료와 최신 보도를 확인한다.")}</p>
      <p><strong>주의:</strong> ${escapeHtml(selectedNewsItem.caution || "성과를 보장하는 표현은 피한다.")}</p>
    </article>
  `;
}

async function generateSelectedTopicBlogPackage() {
  if (!selectedNewsItem) {
    setNewsStatus("먼저 주제 하나를 선택해줘.", "warn");
    return;
  }

  if (!canUseBrowserApi()) {
    setNewsStatus("로컬 파일로 열면 블로그 생성 API를 호출할 수 없다. node server.js로 실행해줘.", "warn");
    return;
  }

  setNewsBusy(true, "블로그 글 생성 중");

  try {
    const data = await postJson(
      "/api/blog-package",
      simpleApiPayload({
        categoryId: categorySelect?.value || selectedNewsItem.categoryId || "ai-news",
        topicIdea: selectedNewsItem,
      }),
    );
    updateUsageFromResponse(data);

    simpleBlogPackage = data.package || null;
    rememberUsedTopic(selectedNewsItem);
    simpleNewsItems = filterUnusedTopics(simpleNewsItems);
    selectedNewsItem = simpleNewsItems[0] || null;
    localStorage.setItem(STORAGE.simpleBlogPackage, JSON.stringify(simpleBlogPackage));
    localStorage.setItem(STORAGE.aiNews, JSON.stringify(simpleNewsItems));
    localStorage.setItem(STORAGE.selectedNews, JSON.stringify(selectedNewsItem));
    renderTopicCards(simpleNewsItems);
    renderSelectedTopic();
    renderBlogPackageResult(simpleBlogPackage);
    updateSimpleWorkflowButtons();
    const fallbackText = data.fallbackReason ? ` ${data.fallbackReason}` : "";
    setNewsStatus(`블로그 글을 만들었다. 사용한 주제는 목록에서 제거했다. 완성 본문 복사 버튼으로 네이버에 바로 붙여넣으면 된다.${fallbackText}`);
  } catch (error) {
    setNewsStatus(error.message || "블로그 글을 만들지 못했다.", "warn");
  } finally {
    setNewsBusy(false);
  }
}

async function generateSegmentedBlogPackage(seedText) {
  let workingPackage = isContentExpansionPackage(simpleBlogPackage) && simpleBlogPackage.sourceText === seedText ? simpleBlogPackage : null;
  const total = BLOG_SEGMENT_STEPS.length;

  try {
    for (let index = 1; index <= total; index += 1) {
      setNewsBusy(true, `네이버 원고 ${index}/${total} 생성 중`);
      setNewsStatus(`네이버 원고 ${index}/${total} 구간을 생성하고 있습니다. 긴 글을 안정적으로 만들기 위해 나눠서 처리합니다.`);
      const data = await postJson(
        "/api/blog-package",
        simpleApiPayload({
          seedText,
          targetChannel: "blog",
          blogSegment: {
            index,
            total,
            focus: BLOG_SEGMENT_STEPS[index - 1],
          },
        }),
      );
      updateUsageFromResponse(data);
      workingPackage = mergeBlogSegmentPackage(workingPackage, data.package || null, seedText, index, total);
    }

    simpleBlogPackage = workingPackage;
    localStorage.setItem(STORAGE.simpleBlogPackage, JSON.stringify(simpleBlogPackage));
    localStorage.setItem(STORAGE.seedText, seedText);
    renderBlogPackageResult(simpleBlogPackage);
    updateSimpleWorkflowButtons();
    blogPackageResult?.scrollIntoView({ behavior: "smooth", block: "start" });
    setNewsStatus(`네이버 블로그 원고를 ${total}개 구간으로 안정적으로 생성했습니다. 네이버 원고 복사 버튼으로 바로 복사하세요.`);
  } catch (error) {
    setNewsStatus(error.message || "네이버 블로그 원고를 만들지 못했습니다.", "warn");
  } finally {
    setNewsBusy(false);
  }
}

async function generateContentExpansionPackage() {
  const seedText = getSeedText();
  const targetChannel = getTargetChannel();
  const channelLabel = targetChannelLabel(targetChannel);

  if (!seedText) {
    setNewsStatus("콘텐츠 주제나 짧은 메모를 먼저 입력하세요.", "warn");
    updateSimpleWorkflowButtons();
    return;
  }

  if (!canUseBrowserApi()) {
    setNewsStatus("로컬 파일로 열면 AI 생성 API를 호출할 수 없습니다. node server.js로 실행하세요.", "warn");
    return;
  }

  if (!(await ensureOpenAiReadyForGeneration())) {
    updateSimpleWorkflowButtons();
    return;
  }

  setNewsBusy(true, `${channelLabel} 생성 중`);
  if (simpleBlogPackage?.sourceText && simpleBlogPackage.sourceText !== seedText) {
    simpleBlogPackage = null;
    localStorage.removeItem(STORAGE.simpleBlogPackage);
    renderBlogPackageResult(null);
  }

  if (targetChannel === "blog") {
    await generateSegmentedBlogPackage(seedText);
    return;
  }

  try {
    const data = await postJson("/api/blog-package", simpleApiPayload({ seedText, targetChannel }));
    updateUsageFromResponse(data);

    simpleBlogPackage = mergeContentExpansionPackage(simpleBlogPackage, data.package || null, seedText);
    localStorage.setItem(STORAGE.simpleBlogPackage, JSON.stringify(simpleBlogPackage));
    localStorage.setItem(STORAGE.seedText, seedText);
    renderBlogPackageResult(simpleBlogPackage);
    updateSimpleWorkflowButtons();
    blogPackageResult?.scrollIntoView({ behavior: "smooth", block: "start" });
    const fallbackText = data.fallbackReason ? ` ${data.fallbackReason}` : "";
    setNewsStatus(`${channelLabel}을 만들었습니다. 다른 채널도 필요하면 선택해서 하나씩 생성하세요.${fallbackText}`);
  } catch (error) {
    setNewsStatus(error.message || `${channelLabel}을 만들지 못했습니다.`, "warn");
  } finally {
    setNewsBusy(false);
  }
}

async function fetchTodayAiNews() {
  if (!canUseBrowserApi()) {
    setNewsStatus("로컬 파일로 열면 뉴스 API를 호출할 수 없다. node server.js로 실행해줘.", "warn");
    return;
  }

  setNewsBusy(true, "뉴스 찾는 중");

  try {
    const data = await postJson("/api/news", simpleApiPayload());
    updateUsageFromResponse(data);

    simpleNewsItems = Array.isArray(data.news) ? data.news : [];
    selectedNewsItem = simpleNewsItems[0] || null;
    simpleBlogPackage = null;
    localStorage.setItem(STORAGE.aiNews, JSON.stringify(simpleNewsItems));
    localStorage.setItem(STORAGE.selectedNews, JSON.stringify(selectedNewsItem));
    localStorage.removeItem(STORAGE.simpleBlogPackage);
    renderNewsCards(simpleNewsItems);
    renderSelectedNews();
    renderBlogPackageResult(null);
    updateSimpleWorkflowButtons();

    const modeText = data.mode === "live" ? "실시간 검색" : "샘플 카드";
    const fallbackText = data.fallbackReason ? ` ${data.fallbackReason}` : "";
    setNewsStatus(`${modeText}로 AI 뉴스 ${simpleNewsItems.length}개를 불러왔다. 카드에서 하나를 선택하면 된다.${fallbackText}`);
  } catch (error) {
    setNewsStatus(error.message || "뉴스를 불러오지 못했다.", "warn");
  } finally {
    setNewsBusy(false);
  }
}

function renderNewsCards(items = []) {
  if (!newsCards) return;

  if (!items.length) {
    newsCards.innerHTML = `<div class="empty compact-empty">오늘 AI 뉴스 찾기를 누르면 5개 카드가 여기에 표시된다.</div>`;
    return;
  }

  newsCards.innerHTML = items
    .map((item, index) => {
      const active = selectedNewsItem?.sourceUrl === item.sourceUrl && selectedNewsItem?.title === item.title;
      return `
        <article class="news-card${active ? " active" : ""}">
          <div class="news-card-meta">${escapeHtml(item.sourceName || "출처")} · ${escapeHtml(item.date || todayDateKey())}</div>
          <div class="news-score-summary">
            <span>${escapeHtml(formatSourceType(item.sourceType))}</span>
            <strong>${formatNewsScore(item, "total")}점</strong>
          </div>
          <strong>${escapeHtml(item.title || "AI 뉴스")}</strong>
          <p>${escapeHtml(item.summary || "요약을 확인하고 블로그 관점을 정리한다.")}</p>
          <p>${escapeHtml(item.whyHot || "왜 지금 중요한지 확인할 뉴스다.")}</p>
          ${renderNewsScoreGrid(item, true)}
          ${renderAvoidClaims(item)}
          <a class="source-box" href="${escapeHtml(item.sourceUrl || "#")}" target="_blank" rel="noreferrer">출처 열기</a>
          <button class="secondary-button" type="button" data-news-index="${index}">블로그로 만들기</button>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll("[data-news-index]").forEach((button) => {
    button.addEventListener("click", () => selectNewsItem(Number(button.dataset.newsIndex)));
  });
}

function selectNewsItem(index) {
  selectedNewsItem = simpleNewsItems[index] || null;
  simpleBlogPackage = null;
  localStorage.setItem(STORAGE.selectedNews, JSON.stringify(selectedNewsItem));
  localStorage.removeItem(STORAGE.simpleBlogPackage);
  renderNewsCards(simpleNewsItems);
  renderSelectedTopic();
  renderBlogPackageResult(null);
  updateSimpleWorkflowButtons();
  setNewsStatus("뉴스를 선택했다. 이제 블로그 글 + 이미지 패키지를 만들면 된다.");
}

function renderSelectedNews() {
  if (!selectedNewsPanel) return;

  if (!selectedNewsItem) {
    selectedNewsPanel.innerHTML = `<div class="empty compact-empty">뉴스를 선택하면 여기에서 출처와 블로그 관점을 확인한다.</div>`;
    return;
  }

  selectedNewsPanel.innerHTML = `
    <article class="selected-news-card">
      <div class="news-card-meta">뉴스 선택 · ${escapeHtml(selectedNewsItem.sourceName)} · ${escapeHtml(selectedNewsItem.date)}</div>
      <div class="news-score-summary selected">
        <span>${escapeHtml(formatSourceType(selectedNewsItem.sourceType))}</span>
        <strong>총점 ${formatNewsScore(selectedNewsItem, "total")}점</strong>
      </div>
      <h3>${escapeHtml(selectedNewsItem.title)}</h3>
      <p>${escapeHtml(selectedNewsItem.summary || "공식 출처를 기준으로 확인한 AI 뉴스다.")}</p>
      <p><strong>왜 핫한가:</strong> ${escapeHtml(selectedNewsItem.whyHot || "AI 사용자에게 영향을 줄 수 있는 변화다.")}</p>
      <p><strong>블로그 관점:</strong> ${escapeHtml(selectedNewsItem.blogAngle || "초보자도 이해할 수 있게 변화와 활용 포인트를 나눠 쓴다.")}</p>
      ${renderNewsScoreGrid(selectedNewsItem)}
      ${renderAvoidClaims(selectedNewsItem)}
      <a class="source-box" href="${escapeHtml(selectedNewsItem.sourceUrl)}" target="_blank" rel="noreferrer">${escapeHtml(selectedNewsItem.sourceUrl)}</a>
    </article>
  `;
}

function formatNewsScore(item, key) {
  const value = Number(item?.qualityScores?.[key]);
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatSourceType(sourceType) {
  if (sourceType === "official") return "공식 출처 우선";
  if (sourceType === "reputable") return "신뢰 보도";
  if (sourceType === "weak") return "약한 출처";
  return "출처 확인";
}

function renderNewsScoreGrid(item, compact = false) {
  const scores = [
    ["공식 출처 점수", "officialSource"],
    ["발표일 점수", "publishedDate"],
    ["핫함", "hotness"],
    ["블로그 가치", "blogValue"],
    ["과장 위험 낮음", "lowHypeRisk"],
  ];

  return `
    <div class="news-score-grid${compact ? " compact" : ""}">
      ${scores
        .map(([label, key]) => `<span><small>${escapeHtml(label)}</small><strong>${formatNewsScore(item, key)}</strong></span>`)
        .join("")}
    </div>
  `;
}

function renderAvoidClaims(item) {
  const claims = Array.isArray(item?.avoidClaims) ? item.avoidClaims.filter(Boolean).slice(0, 3) : [];

  if (!claims.length) {
    return `<div class="avoid-claims"><strong>피해야 할 표현</strong><span>확인 전 단정 표현 피하기</span></div>`;
  }

  return `
    <div class="avoid-claims">
      <strong>피해야 할 표현</strong>
      ${claims.map((claim) => `<span>${escapeHtml(claim)}</span>`).join("")}
    </div>
  `;
}

async function generateSelectedNewsBlogPackage() {
  if (!selectedNewsItem) {
    setNewsStatus("먼저 뉴스 카드 하나를 선택해줘.", "warn");
    return;
  }

  if (!canUseBrowserApi()) {
    setNewsStatus("로컬 파일로 열면 블로그 패키지 API를 호출할 수 없다. node server.js로 실행해줘.", "warn");
    return;
  }

  setNewsBusy(true, "블로그 패키지 생성 중");

  try {
    const data = await postJson("/api/blog-package", simpleApiPayload({ newsItem: selectedNewsItem }));
    updateUsageFromResponse(data);

    simpleBlogPackage = data.package || null;
    localStorage.setItem(STORAGE.simpleBlogPackage, JSON.stringify(simpleBlogPackage));
    renderBlogPackageResult(simpleBlogPackage);
    updateSimpleWorkflowButtons();
    const fallbackText = data.fallbackReason ? ` ${data.fallbackReason}` : "";
    setNewsStatus(`발행 직전 패키지를 만들었다. 전체 복사나 다운로드로 가져가면 된다.${fallbackText}`);
  } catch (error) {
    setNewsStatus(error.message || "블로그 패키지를 만들지 못했다.", "warn");
  } finally {
    setNewsBusy(false);
  }
}

function renderBlogPackageResult(blogPackage) {
  if (!blogPackageResult) return;

  if (!blogPackage) {
    blogPackageResult.innerHTML = `<div class="empty compact-empty">글을 하나씩 생성하면 선택한 채널 결과가 여기에 표시된다.</div>`;
    updateSimpleWorkflowButtons();
    return;
  }

  if (isContentExpansionPackage(blogPackage)) {
    renderContentExpansionResult(blogPackage);
    updateSimpleWorkflowButtons();
    return;
  }

  const publishQuality = renderPublishQuality(blogPackage.publishQuality);
  const publishReadyBody = buildPublishReadyBodyCopy(blogPackage);
  const safetyPanel = renderBlogSafetyPanel(blogPackage);

  blogPackageResult.innerHTML = `
    <div class="blog-result-grid">
      <div class="blog-result-main">
        <div class="news-card-meta">복사해서 네이버에 붙여넣는 수동 발행용</div>
        <h3>${escapeHtml(blogPackage.title || "블로그 글")}</h3>
        <div class="blog-result-block">
          <div class="blog-result-block-header">
            <h4>바로 올릴 원고</h4>
            <button class="secondary-button copy-inline-clean-post" type="button" data-action="copy-clean-blog">바로 올릴 원고 복사</button>
          </div>
          <div class="blog-copy-preview">${renderReadablePostPreview(publishReadyBody || "")}</div>
        </div>
      </div>
      <aside class="blog-result-side">
        ${safetyPanel}
        <div class="blog-result-block">
          <h4>발행 전 품질 점검</h4>
          ${publishQuality}
        </div>
      </aside>
    </div>
  `;
  updateSimpleWorkflowButtons();
}

function renderContentExpansionResult(blogPackage = {}) {
  if (!blogPackageResult) return;

  const threadsPost = blogPackage.threadsPost || {};
  const googleArticle = blogPackage.googleArticle || {};
  const blogPost = blogPackage.blogPost || {};
  const sourceCaptureGuide = blogPackage.sourceCaptureGuide || {};
  const threadsPreview = threadsPost.copyText || [threadsPost.hook, ...(threadsPost.posts || []), threadsPost.cta].filter(Boolean).join("\n\n");
  const googlePreview = googleArticle.copyText || [googleArticle.title, googleArticle.metaDescription, googleArticle.body].filter(Boolean).join("\n\n");
  const blogPreview = blogPost.copyText || [blogPost.title, blogPost.body].filter(Boolean).join("\n\n");
  const safetyNotes = Array.isArray(blogPackage.safetyNotes) ? blogPackage.safetyNotes : [];
  const sourceGuidePanel = renderSourceCaptureGuide(sourceCaptureGuide);
  const generatedChannels = contentExpansionGeneratedChannels(blogPackage);
  const channelCards = [
    blogPost.copyText || generatedChannels.includes("blog")
      ? `
      <article class="content-result-block">
        <div class="blog-result-block-header">
          <div>
            <span class="channel-badge">네이버</span>
            <h3>${escapeHtml(blogPost.title || "네이버 블로그용 긴 원고")}</h3>
          </div>
        </div>
        <div class="blog-copy-preview">${renderReadablePostPreview(blogPreview)}</div>
        <button class="secondary-button" type="button" data-action="copy-blog-post">네이버 원고 복사</button>
      </article>`
      : "",
    googleArticle.copyText || generatedChannels.includes("google")
      ? `
      <article class="content-result-block">
        <div class="blog-result-block-header">
          <div>
            <span class="channel-badge">구글</span>
            <h3>${escapeHtml(googleArticle.title || "구글 검색용 글")}</h3>
          </div>
        </div>
        <p class="copy-preview">${escapeHtml(googleArticle.metaDescription || "")}</p>
        <div class="blog-copy-preview">${renderReadablePostPreview(googlePreview)}</div>
        <button class="secondary-button" type="button" data-action="copy-google">구글 글 복사</button>
      </article>`
      : "",
    threadsPost.copyText || generatedChannels.includes("threads")
      ? `
      <article class="content-result-block">
        <div class="blog-result-block-header">
          <div>
            <span class="channel-badge">스레드</span>
            <h3>${escapeHtml(threadsPost.hook || "스레드용 훅 글")}</h3>
          </div>
        </div>
        <div class="blog-copy-preview">${renderReadablePostPreview(threadsPreview)}</div>
        <button class="secondary-button" type="button" data-action="copy-threads">스레드 복사</button>
      </article>`
      : "",
  ].join("");

  blogPackageResult.innerHTML = `
    <div class="content-result-grid">
      ${channelCards || `<div class="empty compact-empty">아직 생성된 채널 결과가 없습니다.</div>`}
    </div>
    ${
      safetyNotes.length
        ? `<aside class="blog-result-block blog-result-warning-panel"><h4>발행 전 확인</h4><ul>${safetyNotes
            .map((note) => `<li>${escapeHtml(note)}</li>`)
            .join("")}</ul></aside>`
        : ""
    }
    ${sourceGuidePanel}
  `;
}

function renderSourceCaptureGuide(sourceCaptureGuide = {}) {
  const officialSources = Array.isArray(sourceCaptureGuide.officialSources) ? sourceCaptureGuide.officialSources : [];
  const searchQueries = Array.isArray(sourceCaptureGuide.searchQueries) ? sourceCaptureGuide.searchQueries : [];
  const captureTargets = Array.isArray(sourceCaptureGuide.captureTargets) ? sourceCaptureGuide.captureTargets : [];
  const verificationNotes = Array.isArray(sourceCaptureGuide.verificationNotes) ? sourceCaptureGuide.verificationNotes : [];
  const hasGuide = officialSources.length || searchQueries.length || captureTargets.length || verificationNotes.length;
  if (!hasGuide) return "";

  const officialList = officialSources
    .map((item) => {
      const label = escapeHtml(item.label || item.name || "출처 후보");
      const url = item.url ? `<a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.url)}</a>` : "<span>직접 검색 필요</span>";
      const whyUse = item.whyUse ? `<p>${escapeHtml(item.whyUse)}</p>` : "";
      return `<li><strong>${label}</strong>${url}${whyUse}</li>`;
    })
    .join("");
  const queryList = searchQueries.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const captureList = captureTargets
    .map((item) => `<li><strong>${escapeHtml(item.label || "캡처 후보")}</strong><p>${escapeHtml(item.whatToCapture || "")}</p></li>`)
    .join("");
  const noteList = verificationNotes.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  return `
    <aside class="source-capture-panel" aria-label="출처와 캡처 후보">
      <div class="source-capture-head">
        <div>
          <span class="channel-badge">출처</span>
          <h3>출처 · 캡처 후보</h3>
          <p>AI 이미지 대신 공식 페이지, 검색 결과, 직접 사용 화면을 캡처하기 위한 확인 목록입니다.</p>
        </div>
        <button class="secondary-button" type="button" data-action="copy-source-guide">출처 후보 복사</button>
      </div>
      <div class="source-capture-grid">
        <section><h4>공식 출처 후보</h4><ul>${officialList}</ul></section>
        <section><h4>검색 키워드</h4><ul>${queryList}</ul></section>
        <section><h4>캡처 후보</h4><ul>${captureList}</ul></section>
        <section><h4>확인 필요</h4><ul>${noteList}</ul></section>
      </div>
    </aside>
  `;
}

function renderBlogSafetyPanel(blogPackage = {}) {
  const safetyNotes = Array.isArray(blogPackage.safetyNotes) && blogPackage.safetyNotes.length
    ? blogPackage.safetyNotes
    : [
        "출처와 날짜는 발행 전에 직접 한 번 더 확인한다.",
        "검색 노출, 인용, 수익을 보장하는 문장은 쓰지 않는다.",
        "본문에는 내 생각이나 실제 확인 경험을 3~5문장 추가하면 더 자연스럽다.",
      ];
  const hookCheck = blogPackage.publishQuality?.checks?.find((check) => check.id === "hookStrength");
  const patternCheck = blogPackage.publishQuality?.checks?.find((check) => check.id === "popularBlogPattern");
  const qualityLines = [hookCheck, patternCheck]
    .filter(Boolean)
    .map((check) => `<li><strong>${escapeHtml(check.label)}</strong><br />${Number(check.score || 0)}점 · ${escapeHtml(check.detail || "")}</li>`)
    .join("");

  return `
    <div class="blog-result-block blog-result-warning-panel">
      <h4>주의사항 · 훅 점검</h4>
      <ul>${safetyNotes.map((note) => `<li>${escapeHtml(note)}</li>`).join("")}</ul>
      ${qualityLines ? `<ol>${qualityLines}</ol>` : ""}
    </div>
  `;
}

function renderPublishQuality(publishQuality) {
  if (!publishQuality) {
    return `<div class="publish-quality"><strong>0점</strong><p>품질 점검 정보가 없다.</p></div>`;
  }

  const checks = (publishQuality.checks || [])
    .map(
      (check) => `
        <li class="${escapeHtml(check.status || "warn")}">
          <span>${escapeHtml(check.label || "점검")}</span>
          <strong>${Number(check.score || 0)}점</strong>
          <small>${escapeHtml(check.detail || "")}</small>
        </li>
      `,
    )
    .join("");
  const recommendations = (publishQuality.recommendations || [])
    .map((item) => `<li><strong>${escapeHtml(item.label || "보완")}</strong><br />${escapeHtml(item.fixText || "")}</li>`)
    .join("");

  return `
    <div class="publish-quality">
      <div class="publish-quality-head">
        <strong>${Number(publishQuality.score || 0)}점</strong>
        <p>${escapeHtml(publishQuality.summary || "발행 전 확인이 필요하다.")}</p>
      </div>
      <ol class="publish-quality-checks">${checks}</ol>
      <div class="publish-quality-fixes">
        <strong>보완 문장</strong>
        <ul>${recommendations || "<li>현재 필수 보완 문장은 없다. 공식 출처와 실제 경험만 한 번 더 확인한다.</li>"}</ul>
      </div>
    </div>
  `;
}

function renderList(items = []) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderImageSlots(items = []) {
  return items
    .map(
      (item, index) => `
        <li>
          <strong>${escapeHtml(item.label || `이미지 ${index + 1}`)}</strong>
          <p>넣을 위치: ${escapeHtml(item.afterSection || "")}</p>
          <p>역할: ${escapeHtml(item.purpose || "")}</p>
          <p>캡션: ${escapeHtml(item.caption || "")}</p>
          <p>alt: ${escapeHtml(item.alt || "")}</p>
        </li>
      `,
    )
    .join("");
}

function renderImageAssets(items = []) {
  if (!items.length) {
    return `<li>이미지 생성을 누르면 썸네일 1장과 본문 이미지 4장이 여기에 연결된다.</li>`;
  }

  return items
    .map(
      (item) => `
        <li>
          <strong>${escapeHtml(item.filename || item.label || "image.png")}</strong>
          <p>${item.b64Json ? "생성 완료" : "프롬프트 fallback"} · ${escapeHtml(item.kind || "inline")}</p>
          <p>넣을 위치: ${escapeHtml(item.afterSection || "")}</p>
          <p>캡션: ${escapeHtml(item.caption || "")}</p>
          <p>alt: ${escapeHtml(item.alt || "")}</p>
          ${
            item.b64Json
              ? `<img class="generated-image-preview" src="data:${escapeHtml(item.mimeType || "image/png")};base64,${escapeHtml(item.b64Json)}" alt="${escapeHtml(item.alt || item.filename || "generated image")}" />`
              : ""
          }
        </li>
      `,
    )
    .join("");
}

function renderDiagnosticsResult(items = []) {
  if (!diagnosticsResult) return;

  if (!items.length) {
    diagnosticsResult.textContent = "아직 점검하지 않았다.";
    return;
  }

  diagnosticsResult.innerHTML = items
    .map(
      (item) => `
        <div class="diagnostics-row">
          <span class="diagnostics-pill ${escapeHtml(item.state || "warn")}">${escapeHtml(item.state || "warn")}</span>
          <div>
            <strong>${escapeHtml(item.title || "점검 항목")}</strong>
            <p>${escapeHtml(item.detail || "")}</p>
          </div>
        </div>
      `,
    )
    .join("");
}

function setDiagnosticsMeta(message) {
  if (diagnosticsMeta) diagnosticsMeta.textContent = message;
}

function diagnosticsSampleNewsItem() {
  return (
    selectedNewsItem || {
      title: "OpenAI 모델 업데이트 확인 포인트",
      sourceName: "OpenAI News",
      sourceUrl: "https://openai.com/news/",
      date: todayDateKey(),
      summary: "공식 뉴스룸 기준으로 AI 모델과 제품 업데이트를 확인하는 예시 카드다.",
      whyHot: "AI 도구를 쓰는 사람에게 작업 속도와 비용 확인이 필요한 소식이다.",
      blogAngle: "공식 출처와 최신 확인 날짜를 남기고 블로그 초안으로 정리한다.",
    }
  );
}

function diagnosticsSampleTopicIdea(categoryId = "ai-news") {
  return (
    selectedNewsItem || {
      id: `${categoryId}-diagnostic`,
      categoryId,
      categoryName: categorySelect?.selectedOptions?.[0]?.textContent || "AI 뉴스",
      date: todayDateKey(),
      title: "오늘 AI 콘텐츠 제작자가 확인할 핵심 주제",
      hook: "지금 블로그로 정리하면 좋은 실전형 주제다.",
      whyHot: "AI 도구와 콘텐츠 제작 흐름을 같이 보는 사람이 늘고 있다.",
      blogAngle: "초보자도 따라 할 수 있게 문제, 확인 방법, 내 생각 추가 자리 순서로 정리한다.",
      sourceHint: "공식 발표와 신뢰 가능한 보도를 발행 전에 확인한다.",
      caution: "검색 노출이나 수익을 보장하지 않는다.",
    }
  );
}

async function runDeploymentDiagnostics() {
  if (!diagnosticsResult || !runDiagnosticsButton) return;

  if (!canUseBrowserApi()) {
    renderDiagnosticsResult([
      {
        state: "error",
        title: "배포 환경",
        detail: "로컬 파일로 열면 API 점검을 할 수 없다. node server.js 또는 Netlify 배포 주소에서 실행해야 한다.",
      },
    ]);
    setDiagnosticsMeta("실패");
    return;
  }

  const items = [];
  const categoryId = categorySelect?.value || "ai-news";
  runDiagnosticsButton.disabled = true;
  runDiagnosticsButton.textContent = "점검 중";
  setDiagnosticsMeta("점검 중");
  renderDiagnosticsResult([{ state: "warn", title: "점검 시작", detail: "API 연결과 fallback 상태를 확인하고 있다." }]);

  try {
    const healthResponse = await fetch("/api/health", { cache: "no-store" });
    const healthText = await healthResponse.text();
    const health = healthText ? JSON.parse(healthText) : {};

    if (!healthResponse.ok) {
      throw new Error(healthText || `${healthResponse.status} ${healthResponse.statusText}`);
    }

    items.push({
      state: health.ready ? "ok" : "warn",
      title: "환경변수",
      detail: health.ready
        ? `OpenAI 연결 준비됨. model=${health.model || "unknown"}, 내 브라우저 일일 제한=${health.userDailyAiLimit || 3}회`
        : "OPENAI_API_KEY가 없어서 AI 원고 생성을 중단한다.",
    });

    const diagnosticSeedText =
      getSeedText() ||
      "콘텐츠 주제 하나를 선택한 채널 글로 바꿔서 발행 준비하는 방법";
    const contentData = await postJson("/api/blog-package", simpleApiPayload({ seedText: diagnosticSeedText, targetChannel: "threads" }));
    updateUsageFromResponse(contentData);
    const contentPackage = contentData.package || {};
    const hasThreadOutput =
      contentPackage.contentType === "multichannel-content" &&
      Boolean(contentPackage.threadsPost?.copyText);

    items.push({
      state: hasThreadOutput ? (contentData.mode === "live" ? "ok" : "warn") : "error",
      title: "선택 채널 콘텐츠",
      detail: `mode=${contentData.mode || "unknown"}, 스레드=${Boolean(contentPackage.threadsPost?.copyText)}${
        contentData.fallbackReason ? `, fallback=${contentData.fallbackReason}` : ""
      }`,
    });

    renderDiagnosticsResult(items);
    setDiagnosticsMeta(items.some((item) => item.state === "error") ? "확인 필요" : "점검 완료");
    return;

    const topicData = await postJson("/api/topics", simpleApiPayload({ categoryId }));
    updateUsageFromResponse(topicData);

    items.push({
      state: topicData.mode === "live" ? "ok" : "warn",
      title: "오늘 주제",
      detail: `mode=${topicData.mode || "unknown"}, 주제=${Array.isArray(topicData.topics) ? topicData.topics.length : 0}개${
        topicData.fallbackReason ? `, fallback=${topicData.fallbackReason}` : ""
      }`,
    });

    const blogData = await postJson("/api/blog-package", simpleApiPayload({
      categoryId,
      topicIdea: Array.isArray(topicData.topics) && topicData.topics[0] ? topicData.topics[0] : diagnosticsSampleTopicIdea(categoryId),
    }));
    updateUsageFromResponse(blogData);
    const blogPackage = blogData.package || {};
    const bodyLength = String(blogPackage.body || "").length;
    const hasQualityShape =
      bodyLength >= 4500 &&
      bodyLength <= 7000 &&
      Array.isArray(blogPackage.titleCandidates) &&
      blogPackage.titleCandidates.length >= 10 &&
      Boolean(blogPackage.metaDescription);

    items.push({
      state: hasQualityShape ? (blogData.mode === "live" ? "ok" : "warn") : "error",
      title: "블로그 글",
      detail: `mode=${blogData.mode || "unknown"}, 본문=${bodyLength}자, 제목 후보=${Array.isArray(blogPackage.titleCandidates) ? blogPackage.titleCandidates.length : 0}개${
        blogData.fallbackReason ? `, fallback=${blogData.fallbackReason}` : ""
      }`,
    });

    renderDiagnosticsResult(items);
    setDiagnosticsMeta(items.some((item) => item.state === "error") ? "확인 필요" : "점검 완료");
  } catch (error) {
    items.push({
      state: "error",
      title: "점검 실패",
      detail: error.message || "API 점검 중 오류가 발생했다.",
    });
    renderDiagnosticsResult(items);
    setDiagnosticsMeta("실패");
  } finally {
    runDiagnosticsButton.disabled = false;
    runDiagnosticsButton.textContent = "상태 점검";
  }
}

function getContentExpansionCopyText(channel) {
  if (!isContentExpansionPackage(simpleBlogPackage)) return "";

  if (channel === "threads") return simpleBlogPackage.threadsPost?.copyText || "";
  if (channel === "google") return simpleBlogPackage.googleArticle?.copyText || "";
  if (channel === "blog") return simpleBlogPackage.blogPost?.copyText || "";
  if (channel === "source") return simpleBlogPackage.sourceCaptureGuide?.copyText || "";
  return simpleBlogPackage.copyText || "";
}

async function copyThreadsPost(button = null) {
  const text = getContentExpansionCopyText("threads");
  if (!text) return;
  await writeClipboardText(text, { button });
  setNewsStatus("스레드용 글을 복사했습니다.");
}

async function copyGoogleArticle(button = null) {
  const text = getContentExpansionCopyText("google");
  if (!text) return;
  await writeClipboardText(text, { button });
  setNewsStatus("구글 검색용 글을 복사했습니다.");
}

async function copyBlogPost(button = null) {
  const text = getContentExpansionCopyText("blog");
  if (!text) return;
  await writeClipboardText(text, { button });
  setNewsStatus("블로그 원고를 복사했습니다.");
}

async function copySourceCaptureGuide(button = null) {
  const text = getContentExpansionCopyText("source");
  if (!text) return;
  await writeClipboardText(text, { button });
  setNewsStatus("출처와 캡처 후보를 복사했습니다.");
}

async function copySimpleBlogPackage(button = null) {
  if (!simpleBlogPackage) return;
  if (isContentExpansionPackage(simpleBlogPackage)) {
    await writeClipboardText(simpleBlogPackage.copyText || "", { button });
    setNewsStatus("네이버, 구글 검색용, 스레드용 전체 원고를 복사했습니다.");
    return;
  }
  await writeClipboardText(buildPublishReadyBodyCopy(simpleBlogPackage), { button });
  setNewsStatus("바로 붙여넣을 완성 원고를 복사했다.");
}

async function copyNaverCleanPost(button = null) {
  if (!simpleBlogPackage) return;
  if (isContentExpansionPackage(simpleBlogPackage)) {
    await copyBlogPost(button);
    return;
  }
  await writeClipboardText(formatNaverPlainPost(simpleBlogPackage), { button });
  setNewsStatus("네이버에 바로 올릴 수 있는 순수 텍스트 원고를 복사했다.");
}

async function copySimpleTitle(button = null) {
  if (!simpleBlogPackage) return;
  if (isContentExpansionPackage(simpleBlogPackage)) {
    const titles = [
      simpleBlogPackage.blogPost?.title,
      ...(simpleBlogPackage.blogPost?.titleCandidates || []),
      simpleBlogPackage.googleArticle?.title,
    ].filter(Boolean);
    await writeClipboardText(titles.join("\n"), { button });
    setNewsStatus("제목 후보를 복사했습니다.");
    return;
  }
  const titles = [
    `대표 제목: ${removeBlogCategoryPrefixes(simpleBlogPackage.title || "").trim()}`,
    "",
    "제목 후보 10개",
    ...(simpleBlogPackage.titleCandidates || []).map((item, index) => `${index + 1}. ${removeBlogCategoryPrefixes(item || "").trim()}`),
  ].join("\n");
  await writeClipboardText(titles, { button });
  setNewsStatus("제목 후보를 복사했다.");
}

async function copySimpleBody(button = null) {
  if (!simpleBlogPackage) return;
  if (isContentExpansionPackage(simpleBlogPackage)) {
    await copyBlogPost(button);
    return;
  }
  await writeClipboardText(buildPublishReadyBodyCopy(simpleBlogPackage), { button });
  setNewsStatus("주의사항을 제외한 완성 본문을 복사했다.");
}

async function copySimpleImageSlots() {
  if (!simpleBlogPackage) return;
  const slots = (simpleBlogPackage.imageSlots || []).flatMap((item, index) => [
    `${index + 1}. ${item.label || `이미지 ${index + 1}`}`,
    `- 넣을 위치: ${item.afterSection || ""}`,
    `- 역할: ${item.purpose || ""}`,
    `- 캡션: ${item.caption || ""}`,
    `- alt: ${item.alt || ""}`,
    `- 프롬프트: ${item.prompt || ""}`,
    "",
  ]);
  await writeClipboardText(["## 이미지 삽입 위치", ...slots].join("\n"));
  setNewsStatus("이미지 삽입 위치를 복사했다.");
}

async function generateBlogImages() {
  if (!simpleBlogPackage || !selectedNewsItem) return;

  if (!canUseBrowserApi()) {
    setNewsStatus("로컬 파일로 열면 이미지 생성 API를 호출할 수 없다. node server.js로 실행해줘.", "warn");
    return;
  }

  const selectedImageMode = imageAssetMode?.value || "prompts";
  localStorage.setItem(STORAGE.imageAssetMode, selectedImageMode);

  setNewsBusy(true, selectedImageMode === "prompts" ? "이미지 프롬프트 정리 중" : "이미지 생성 중");

  try {
    const data = await postJson("/api/generate-images", simpleApiPayload({
      imageMode: selectedImageMode,
      newsItem: selectedNewsItem,
      blogPackage: simpleBlogPackage,
    }));
    updateUsageFromResponse(data);

    simpleBlogPackage = {
      ...simpleBlogPackage,
      imageAssets: Array.isArray(data.assets) ? data.assets : [],
      imageMode: data.mode || "prompt-fallback",
    };
    localStorage.setItem(STORAGE.simpleBlogPackage, JSON.stringify(simpleBlogPackage));
    renderBlogPackageResult(simpleBlogPackage);
    updateSimpleWorkflowButtons();

    const generatedCount = simpleBlogPackage.imageAssets.filter((asset) => asset.b64Json).length;
    const fallbackText = data.fallbackReason ? ` ${data.fallbackReason}` : "";
    const modeMessage =
      data.mode === "prompt-only"
        ? "이미지 API 비용 없이 프롬프트만 정리했습니다. ZIP에는 프롬프트와 manifest가 포함됩니다."
        : generatedCount
          ? `이미지 ${generatedCount}장을 생성했습니다. ZIP 다운로드에 이미지 파일까지 포함됩니다.`
          : "이미지 API를 쓰지 않고 프롬프트 fallback으로 정리했습니다. ZIP에는 프롬프트와 manifest가 포함됩니다.";
    setNewsStatus(`${modeMessage}${fallbackText}`);
  } catch (error) {
    setNewsStatus(error.message || "이미지를 생성하지 못했다.", "warn");
  } finally {
    setNewsBusy(false);
  }
}

async function copySimpleImagePrompts() {
  if (!simpleBlogPackage) return;
  const assets = getBlogPackageImageAssets(simpleBlogPackage);
  const prompts = [
    "## 관련 이미지 프롬프트",
    ...assets.map((item, index) => `${index + 1}. ${item.filename}\n- 프롬프트: ${item.prompt}`),
    "",
    "## 이미지 삽입 위치",
    ...assets.map((item, index) => `${index + 1}. ${item.label || `이미지 ${index + 1}`}\n- 파일명: ${item.filename}\n- 넣을 위치: ${item.afterSection || ""}\n- 캡션: ${item.caption || ""}\n- alt: ${item.alt || ""}`),
  ].join("\n");
  await writeClipboardText(prompts);
  setNewsStatus("이미지 프롬프트를 복사했다.");
}

async function downloadBlogPackage() {
  if (!simpleBlogPackage) return;
  const text = formatSimpleBlogPackage(simpleBlogPackage);
  const slug = simpleSlug(simpleBlogPackage.title || "ai-news-blog");
  const assets = getBlogPackageImageAssets(simpleBlogPackage);
  const promptText = formatImagePromptManifest(assets);
  const manifest = {
    title: simpleBlogPackage.title || "",
    generatedAt: new Date().toISOString(),
    imageMode: simpleBlogPackage.imageMode || "prompt-fallback",
    assets: assets.map(({ b64Json, ...asset }) => ({
      ...asset,
      includedFile: Boolean(b64Json),
    })),
  };
  const files = [
    { name: `${slug}/blog-post.md`, data: text },
    { name: `${slug}/image-prompts.md`, data: promptText },
    { name: `${slug}/image-manifest.json`, data: JSON.stringify(manifest, null, 2) },
    ...assets
      .filter((asset) => asset.b64Json)
      .map((asset) => ({
        name: `${slug}/images/${asset.filename}`,
        data: base64ToBytes(asset.b64Json),
      })),
  ];
  const blob = createZipBlob(files);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug}.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setNewsStatus("블로그 패키지 ZIP을 다운로드했다.");
}

function getBlogPackageImageAssets(blogPackage) {
  if (Array.isArray(blogPackage.imageAssets) && blogPackage.imageAssets.length) {
    return blogPackage.imageAssets.slice(0, 5);
  }

  const slots = (blogPackage.imageSlots || []).slice(0, 5);
  return slots.map((slot, index) => ({
    id: index === 0 ? "thumbnail" : `inline-${index}`,
    kind: index === 0 ? "thumbnail" : "inline",
    label: slot.label || `이미지 ${index + 1}`,
    filename: index === 0 ? "01-thumbnail.png" : `${String(index + 1).padStart(2, "0")}-inline-${index}.png`,
    afterSection: slot.afterSection || "",
    caption: slot.caption || "",
    alt: slot.alt || "",
    prompt: slot.prompt || blogPackage.imagePrompts?.[index] || "",
    mimeType: "image/png",
    status: "prompt-only",
  }));
}

function formatImagePromptManifest(assets = []) {
  return [
    "# 이미지 프롬프트",
    "",
    ...assets.flatMap((asset, index) => [
      `## ${index + 1}. ${asset.filename}`,
      `- 종류: ${asset.kind}`,
      `- 넣을 위치: ${asset.afterSection || ""}`,
      `- 캡션: ${asset.caption || ""}`,
      `- alt: ${asset.alt || ""}`,
      `- 생성 상태: ${asset.b64Json ? "generated" : "prompt-fallback"}`,
      "",
      asset.prompt || "",
      "",
    ]),
  ].join("\n");
}

function createZipBlob(files = []) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name.replace(/\\/g, "/"));
    const dataBytes = typeof file.data === "string" ? encoder.encode(file.data) : file.data;
    const crc = crc32(dataBytes);
    const localHeader = createZipLocalHeader(nameBytes, dataBytes.length, crc);
    const centralHeader = createZipCentralHeader(nameBytes, dataBytes.length, crc, offset);

    localParts.push(localHeader, nameBytes, dataBytes);
    centralParts.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const endRecord = createZipEndRecord(files.length, centralSize, offset);
  return new Blob([...localParts, ...centralParts, endRecord], { type: "application/zip" });
}

function createZipLocalHeader(nameBytes, size, crc) {
  const bytes = new Uint8Array(30);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, 0, true);
  view.setUint16(8, 0, true);
  view.setUint16(10, 0, true);
  view.setUint16(12, 0, true);
  view.setUint32(14, crc, true);
  view.setUint32(18, size, true);
  view.setUint32(22, size, true);
  view.setUint16(26, nameBytes.length, true);
  view.setUint16(28, 0, true);
  return bytes;
}

function createZipCentralHeader(nameBytes, size, crc, offset) {
  const bytes = new Uint8Array(46);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, 0x02014b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, 20, true);
  view.setUint16(8, 0, true);
  view.setUint16(10, 0, true);
  view.setUint16(12, 0, true);
  view.setUint16(14, 0, true);
  view.setUint32(16, crc, true);
  view.setUint32(20, size, true);
  view.setUint32(24, size, true);
  view.setUint16(28, nameBytes.length, true);
  view.setUint16(30, 0, true);
  view.setUint16(32, 0, true);
  view.setUint16(34, 0, true);
  view.setUint16(36, 0, true);
  view.setUint32(38, 0, true);
  view.setUint32(42, offset, true);
  return bytes;
}

function createZipEndRecord(fileCount, centralSize, centralOffset) {
  const bytes = new Uint8Array(22);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, 0x06054b50, true);
  view.setUint16(4, 0, true);
  view.setUint16(6, 0, true);
  view.setUint16(8, fileCount, true);
  view.setUint16(10, fileCount, true);
  view.setUint32(12, centralSize, true);
  view.setUint32(16, centralOffset, true);
  view.setUint16(20, 0, true);
  return bytes;
}

function crc32(bytes) {
  let crc = 0xffffffff;

  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}

function base64ToBytes(value) {
  const binary = atob(String(value || ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function formatSimpleBlogPackage(blogPackage) {
  const imageSlots = (blogPackage.imageSlots || []).flatMap((item, index) => [
    `${index + 1}. ${item.label || `이미지 ${index + 1}`}`,
    `- 넣을 위치: ${item.afterSection || ""}`,
    `- 역할: ${item.purpose || ""}`,
    `- 캡션: ${item.caption || ""}`,
    `- alt: ${item.alt || ""}`,
    `- 프롬프트: ${item.prompt || ""}`,
    "",
  ]);
  const imageAssets = getBlogPackageImageAssets(blogPackage).flatMap((item, index) => [
    `${index + 1}. ${item.filename}`,
    `- 종류: ${item.kind || ""}`,
    `- 넣을 위치: ${item.afterSection || ""}`,
    `- 캡션: ${item.caption || ""}`,
    `- alt: ${item.alt || ""}`,
    `- 생성 상태: ${item.b64Json ? "generated" : "prompt-fallback"}`,
    "",
  ]);
  const publishQuality = formatPublishQualityLines(blogPackage.publishQuality);

  return [
    `# ${blogPackage.title || ""}`,
    "",
    "## 제목 후보",
    ...(blogPackage.titleCandidates || []).map((item, index) => `${index + 1}. ${item}`),
    "",
    "## 메타 설명",
    blogPackage.metaDescription || "",
    "",
    "## 썸네일 문구",
    ...(blogPackage.thumbnailCopy || []).map((item, index) => `${index + 1}. ${item}`),
    "",
    "## 상단 요약",
    ...(blogPackage.summary || []).map((item) => `- ${item}`),
    "",
    "## 도입부",
    blogPackage.intro || "",
    "",
    "## 본문",
    blogPackage.body || "",
    "",
    "## Q&A",
    ...(blogPackage.qa || []).map((item) => `Q. ${item.question}\nA. ${item.answer}`),
    "",
    "## 출처",
    ...(blogPackage.sources || []).map((item) => `- ${item.name} (${item.date}): ${item.url}`),
    "",
    "## 관련 이미지 프롬프트",
    ...(blogPackage.imagePrompts || []).map((item, index) => `${index + 1}. ${item}`),
    "",
    "## 이미지 삽입 위치",
    ...imageSlots,
    "## 생성 이미지 파일",
    ...imageAssets,
    "## 검색 인용 준비 체크",
    ...(blogPackage.citationChecklist || []).map((item) => `- ${item}`),
    "",
    "## 발행 전 품질 점검",
    ...publishQuality,
  ].join("\n");
}

function formatPublishQualityLines(publishQuality) {
  if (!publishQuality) return ["총점: 점검 정보 없음"];

  const checks = (publishQuality.checks || []).map((check) => `- ${check.label}: ${check.score}점 (${check.detail || ""})`);
  const recommendations = (publishQuality.recommendations || []).map((item) => `- ${item.label}: ${item.fixText}`);

  return [
    `총점: ${publishQuality.score}점`,
    `요약: ${publishQuality.summary || ""}`,
    "",
    "### 항목별 점수",
    ...checks,
    "",
    "### 보완 문장",
    ...(recommendations.length ? recommendations : ["- 현재 필수 보완 문장은 없다. 공식 출처와 실제 경험만 한 번 더 확인한다."]),
  ];
}

function simpleSlug(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "ai-news-blog";
}

function getSimpleAccessCode() {
  return (newsAccessCode?.value || aiAccessCode?.value || "").trim();
}

function syncAccessCode(source, target) {
  if (!source || !target) return;
  target.value = source.value;
}

function canUseBrowserApi() {
  return location.protocol === "http:" || location.protocol === "https:";
}

function readableApiErrorMessage(message, fallback = "요청을 처리하지 못했습니다.") {
  const value = String(message || "").trim();
  if (!value) return fallback;

  if (/Inactivity Timeout|too much time has passed without sending/i.test(value)) {
    return "Netlify 함수 응답 시간이 초과되었습니다. OpenAI 응답이 너무 오래 걸린 상태입니다. 잠시 뒤 다시 시도하거나 글 주제를 조금 짧게 넣어주세요.";
  }

  if (/<\/?(html|head|body|title|font|hr)\b/i.test(value)) {
    return "서버가 HTML 오류 페이지를 반환했습니다. 원고 생성이 중간에 끊겼으니 잠시 뒤 다시 시도해주세요.";
  }

  return value;
}

async function postJson(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const text = await response.text();

  if (!response.ok) {
    let message = text || `${response.status} ${response.statusText}`;
    try {
      const parsed = JSON.parse(text);
      message = parsed.message || parsed.fallbackReason || parsed.error || message;
    } catch {
      // Plain text errors are already readable.
    }
    throw new Error(readableApiErrorMessage(message, `${response.status} ${response.statusText}`));
  }

  return text ? JSON.parse(text) : {};
}

function setNewsBusy(isBusy, label = "") {
  simpleWorkflowBusy = isBusy;
  if (generateBlogPackageButton) {
    generateBlogPackageButton.disabled = isBusy;
    generateBlogPackageButton.textContent = isBusy && label ? label : "선택한 글 생성";
  }
  if (fetchTopicsButton) {
    fetchTopicsButton.disabled = isBusy;
    fetchTopicsButton.textContent = isBusy ? label : "오늘 주제 10개 추천";
  }
  if (fetchNewsButton) {
    fetchNewsButton.disabled = isBusy;
    fetchNewsButton.textContent = isBusy ? label : "오늘 AI 뉴스 찾기";
  }
  updateSimpleWorkflowButtons();
}

function updateSimpleWorkflowButtons() {
  const hasSelected = Boolean(selectedNewsItem);
  const hasPackage = Boolean(simpleBlogPackage);
  const hasSeedText = Boolean(getSeedText());
  const hasContentPackage = isContentExpansionPackage(simpleBlogPackage);
  const canGenerateContent = Boolean(apiHealthState.ready);

  if (generateBlogPackageButton) {
    generateBlogPackageButton.disabled = simpleWorkflowBusy || !canGenerateContent || (seedTopicInput ? !hasSeedText : !hasSelected);
    generateBlogPackageButton.title = canGenerateContent ? "" : apiHealthState.message || "OpenAI API 연결이 필요합니다.";
  }
  if (copyTitleButton) copyTitleButton.disabled = simpleWorkflowBusy || !hasPackage;
  if (copyCleanBlogButton) copyCleanBlogButton.disabled = simpleWorkflowBusy || !hasPackage;
  if (copyBodyButton) copyBodyButton.disabled = simpleWorkflowBusy || !hasPackage;
  if (copyThreadsButton) copyThreadsButton.disabled = simpleWorkflowBusy || !hasContentPackage || !getContentExpansionCopyText("threads");
  if (copyGoogleButton) copyGoogleButton.disabled = simpleWorkflowBusy || !hasContentPackage || !getContentExpansionCopyText("google");
  if (copyBlogPostButton) copyBlogPostButton.disabled = simpleWorkflowBusy || !hasContentPackage || !getContentExpansionCopyText("blog");
  if (copySourceGuideButton) copySourceGuideButton.disabled = simpleWorkflowBusy || !hasContentPackage || !simpleBlogPackage?.sourceCaptureGuide?.copyText;
  if (copyImageSlotsButton) copyImageSlotsButton.disabled = simpleWorkflowBusy || !hasPackage;
  if (copyBlogPackageButton) copyBlogPackageButton.disabled = simpleWorkflowBusy || !hasPackage;
  if (generateImagesButton) generateImagesButton.disabled = simpleWorkflowBusy || !hasPackage || getAudienceMode() !== "admin";
  if (downloadBlogPackageButton) downloadBlogPackageButton.disabled = simpleWorkflowBusy || !hasPackage;
  if (copyImagePromptsButton) copyImagePromptsButton.disabled = simpleWorkflowBusy || !hasPackage;
}

function setNewsStatus(message, tone = "") {
  newsStatus.textContent = message;
  newsStatus.classList.toggle("warn-text", tone === "warn");
}

function generationModeIsAi() {
  return generationMode.value === "ai";
}

function shouldShowLongGenerationWarning() {
  const count = Number(dailyCount.value);
  const topicCountValue = splitTopics(topics.value).length;
  return contentMode.value === "naver-blog" || outputStyle.value === "thread" || count >= 3 || topicCountValue >= 3;
}

function updateGenerationSafety() {
  const usage = getAiUsageState();
  const modeText = generationModeIsAi()
    ? `공개 배포용 비용 주의: AI 생성은 연결된 OpenAI API 사용량을 소모한다. 관리자 코드와 하루 AI 생성 제한 ${usage.count}/${usage.limit}회를 확인해야 한다.`
    : "공개 배포용 비용 주의: 로컬 초안은 API 비용 없이 브라우저에서 만든다. 더 정교한 결과가 필요할 때만 AI 생성을 선택한다.";
  const warningText = shouldShowLongGenerationWarning()
    ? "긴 글 생성 경고: 블로그, 스레드, 여러 주제 생성은 토큰을 더 많이 쓸 수 있다."
    : "긴 글 생성 경고: 현재 설정은 비교적 가벼운 편이다.";

  generationSafety.textContent = `${modeText} ${warningText}`;
  generationSafety.classList.toggle("warn", generationModeIsAi() || shouldShowLongGenerationWarning());
}

function scrollToWorkbench() {
  document.querySelector(".layout")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function applyTemplatePreset(key) {
  const preset = templatePresets[key];
  if (!preset) return;

  voiceSamples.value = sampleData.samples;
  topics.value = preset.topics.join("\n");
  sourceLinks.value = preset.sources.join("\n");
  blogContext.value = preset.context;
  positioning.value = preset.positioning;
  contentMode.value = preset.contentMode;
  dailyCount.value = preset.dailyCount;
  hookMode.value = preset.hookMode;
  angleMode.value = preset.angleMode;
  outputStyle.value = preset.outputStyle;
  strictness.value = preset.strictness;
  generationMode.value = "local";

  saveAll();
  updateCounts();
  renderProfile(analyzeVoice());
  updateModeCopy();
  updateGenerationSafety();
  updateAiLimitStatus();
  setBackupMeta(`${preset.label} 템플릿 적용: 로컬 초안을 바로 생성한다`);
  await generateQueue();
  document.querySelector(".output-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getAiUsageState() {
  const today = todayDateKey();
  const stored = loadJson(STORAGE.aiUsage) || {};
  const count = stored.date === today ? Number(stored.count || 0) : 0;
  return {
    date: today,
    count,
    limit: AI_DAILY_LIMIT,
    remaining: Math.max(AI_DAILY_LIMIT - count, 0),
  };
}

function canUseAiGeneration() {
  return getAiUsageState().remaining > 0;
}

function recordAiGenerationUse() {
  const usage = getAiUsageState();
  localStorage.setItem(STORAGE.aiUsage, JSON.stringify({
    date: usage.date,
    count: Math.min(usage.count + 1, usage.limit),
  }));
  updateAiLimitStatus();
  updateGenerationSafety();
}

function updateAiLimitStatus() {
  const usage = getAiUsageState();
  aiLimitStatus.textContent = `하루 AI 생성 제한: 오늘 ${usage.count}/${usage.limit}회 사용, ${usage.remaining}회 남음`;
  aiLimitStatus.classList.toggle("warn-text", usage.remaining <= 0);
}

function splitSamples(value) {
  return value
    .split(/\n\s*\n|---+/)
    .map((sample) => cleanGeneratedText(sample))
    .filter((sample) => sample.length > 8);
}

function splitTopics(value) {
  return value
    .split(/\n+/)
    .map((topic) => cleanInline(topic))
    .filter(Boolean);
}

function splitSources(value) {
  return value
    .split(/\n+/)
    .map((source) => source.trim())
    .filter(Boolean);
}

function todayDateKey(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function currentModeLabel() {
  return contentModeLabels[contentMode.value] || "스레드 글";
}

function variationLabel(index) {
  return variationLabels[index % variationLabels.length];
}

function variationNoteForMode(mode, index) {
  const guide = modeVariationGuides[mode] || modeVariationGuides.x;
  return `${variationLabel(index)} 변형: ${guide[index % guide.length]}`;
}

function profileKeyword(profile, index, fallback) {
  const keywords = Array.isArray(profile?.keywords) ? profile.keywords.filter(Boolean) : [];
  return keywords[index % Math.max(keywords.length, 1)] || fallback;
}

function getWinnerPosts(mode = contentMode.value, limit = 3) {
  const archive = loadJson(STORAGE.archive) || [];
  const winners = archive
    .filter((post) => post?.winner && post.text)
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  const sameMode = winners.filter((post) => post.mode === mode);
  const otherModes = winners.filter((post) => post.mode !== mode);

  return [...sameMode, ...otherModes].slice(0, limit);
}

function winnerReferenceText(mode = contentMode.value) {
  const winners = getWinnerPosts(mode, 3);
  if (!winners.length) return "반응 좋았던 글 참고: 아직 저장된 우수 글 없음";

  return [
    "반응 좋았던 글 참고:",
    ...winners.map((post, index) => {
      const firstLine = cleanGeneratedText(post.text).split("\n").find(Boolean) || post.topic;
      return `${index + 1}. ${cleanInline(post.topic)} - ${cleanInline(firstLine).slice(0, 90)}`;
    }),
  ].join("\n");
}

function winnerReferenceLine(mode = contentMode.value) {
  const winners = getWinnerPosts(mode, 1);
  if (!winners.length) return "";

  const firstLine = cleanGeneratedText(winners[0].text).split("\n").find(Boolean) || winners[0].topic;
  return `반응 좋았던 글 참고: 이전에 잘 먹힌 흐름은 "${cleanInline(firstLine).slice(0, 52)}"처럼 바로 문제를 찍고 짧게 이어가는 방식`;
}

function cleanInline(value) {
  return value
    .replace(/[❌✅•·ㆍ]/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[.。]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanGeneratedText(value) {
  return value
    .split("\n")
    .map((line) => cleanInline(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function scoreClamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function analyzePostQuality(post, profile = loadJson(STORAGE.profile) || null) {
  const text = cleanGeneratedText(post?.text || "");
  const lines = text.split(/\n+/).map((line) => cleanInline(line)).filter(Boolean);
  const firstLine = lines[0] || "";
  const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / Math.max(lines.length, 1);
  const profileKeywords = Array.isArray(profile?.keywords) ? profile.keywords.filter(Boolean) : [];
  const keywordHits = profileKeywords.filter((keyword) => text.includes(keyword)).length;
  const hookTrigger = /왜|먼저|핵심|실수|모르면|줄어|바뀜|아직도|솔직히|처음|이유|가지|문제/.test(firstLine);
  const hasAction = /댓글|저장|복사|정리|골라|적어|선택|생각|어떰|같음|뭐|확인/.test(text);
  const cautionMatches = cautionChecks
    .filter((check) => check.regex.test(text))
    .map((check) => check.label);
  const uniqueCautions = [...new Set(cautionMatches)];

  const hookScore = scoreClamp(
    52 +
      (firstLine.length >= 8 && firstLine.length <= 58 ? 22 : -4) +
      (hookTrigger ? 18 : 0) +
      (/\d/.test(firstLine) ? 4 : 0) +
      (lines.length >= 3 ? 4 : 0),
  );
  const voiceScore = scoreClamp(
    58 +
      (avgLineLength <= 46 ? 12 : -6) +
      (lines.length >= 3 && lines.length <= 36 ? 10 : 0) +
      (!/[.!?。！？]/.test(text) ? 7 : 0) +
      (keywordHits ? Math.min(keywordHits * 4, 8) : 0) +
      (profile?.directness === "직설적" && /솔직히|결국|핵심|문제/.test(text) ? 5 : 0),
  );
  const copyScore = scoreClamp(
    55 +
      (text.length >= 45 && text.length <= 1800 ? 14 : -8) +
      (hasAction ? 12 : 0) +
      (uniqueCautions.length ? -18 : 8) +
      (!/```|JSON 배열|출력 형식/.test(text) ? 6 : -10),
  );

  return {
    hookScore,
    voiceScore,
    copyScore,
    cautions: uniqueCautions.length ? uniqueCautions : ["주의 표현 없음"],
    cautionStatus: uniqueCautions.length ? uniqueCautions.join(", ") : "없음",
  };
}

function diversifyGeneratedPosts(posts, mode = contentMode.value) {
  const seen = new Map();
  const reference = winnerReferenceLine(mode);

  return posts.map((post, index) => {
    let text = cleanGeneratedText(post.text || "");
    if (reference && !text.includes("반응 좋았던 글 참고")) {
      text = cleanGeneratedText(`${text}\n\n${reference}`);
    }

    const key = `${mode}|${text.toLowerCase()}`;
    const duplicateCount = seen.get(key) || 0;
    seen.set(key, duplicateCount + 1);

    if (!duplicateCount) {
      return { ...post, text, angle: cleanInline(post.angle || variationLabel(index)), quality: undefined };
    }

    return {
      ...post,
      angle: `${cleanInline(post.angle || variationLabel(index))} ${variationLabel(index + duplicateCount)}`,
      text: cleanGeneratedText(`${text}\n\n변형 포인트\n${variationNoteForMode(mode, index + duplicateCount)}`),
      quality: undefined,
    };
  });
}

function analyzeVoice() {
  const samples = splitSamples(voiceSamples.value);

  if (!samples.length) {
    const emptyProfile = null;
    localStorage.removeItem(STORAGE.profile);
    renderProfile(emptyProfile);
    return emptyProfile;
  }

  const fullText = samples.join("\n");
  const lines = fullText
    .split(/\n+/)
    .map((line) => cleanInline(line))
    .filter(Boolean);
  const avgChars = Math.round(lines.reduce((sum, line) => sum + line.length, 0) / Math.max(lines.length, 1));
  const questionRate = lines.filter((line) => /[?？]|뭐임|어떰|같음|까$|나$/.test(line)).length / Math.max(lines.length, 1);
  const directRate =
    countMatches(fullText, /솔직히|결국|답은|문제는|해야|하지 말|아니다|중요하다|핵심/g) /
    Math.max(lines.length, 1);
  const lineBreaks = Math.round(lines.length / Math.max(samples.length, 1));
  const keywords = extractKeywords(fullText);

  const profile = {
    sampleTotal: samples.length,
    avgChars,
    lineBreaks,
    questionStyle: questionRate > 0.22 ? "질문형 마무리를 자주 씀" : "단정형으로 끝낸 뒤 가끔 질문함",
    directness: directRate > 0.18 ? "직설적" : "담백함",
    rhythm: avgChars <= 24 ? "짧게 끊는 리듬" : avgChars <= 42 ? "중간 길이 문장" : "긴 설명형 문장",
    keywords,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE.profile, JSON.stringify(profile));
  renderProfile(profile);
  return profile;
}

function extractKeywords(text) {
  const words = cleanInline(text)
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{Letter}\p{Number}]/gu, ""))
    .filter((word) => word.length >= 2 && !stopWords.has(word));
  const counts = new Map();

  words.forEach((word) => {
    counts.set(word, (counts.get(word) || 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);
}

function countMatches(value, regex) {
  return (value.match(regex) || []).length;
}

function renderProfile(profile) {
  if (!profile) {
    voiceProfile.innerHTML = "<p>샘플을 넣으면 문장 길이, 직설성, 줄바꿈, 댓글 유도 패턴을 뽑아낸다.</p>";
    return;
  }

  voiceProfile.innerHTML = `
    <p><strong>${profile.sampleTotal}개 샘플 분석 완료</strong></p>
    <p>리듬: ${profile.rhythm}</p>
    <p>문장 평균: ${profile.avgChars}자</p>
    <p>줄바꿈: 글당 ${profile.lineBreaks}줄</p>
    <p>톤: ${profile.directness}</p>
    <p>마무리: ${profile.questionStyle}</p>
    <p>반복 키워드: ${profile.keywords.join(", ") || "아직 부족함"}</p>
  `;
}

function buildPrompt() {
  const profile = loadJson(STORAGE.profile) || analyzeVoice();
  const topicList = splitTopics(topics.value);
  const samples = splitSamples(voiceSamples.value).slice(0, 8).join("\n\n---\n\n");
  const postCount = Number(dailyCount.value);
  const winnerReference = winnerReferenceText("x");

  return `너는 내 스레드 전용 글쓰기 자동화 엔진이다.

목표:
- 내가 원하는 주제별로 오늘 올릴 스레드 글 ${postCount}개를 작성한다
- 내 말투 샘플을 따라 하되 문장을 그대로 복사하지 않는다
- 후킹, 구조, 댓글 유도를 자동 적용한다
- 같은 주제라도 각 항목은 서로 다른 훅, 구조, 예시로 변형한다
- 마침표, 이모지, 가운뎃점은 쓰지 않는다
- 결과는 복붙 가능한 글만 출력한다

내 포지셔닝:
${positioning.value || "AI를 오래 굴리는 1인 사업자"}

내 말투 프로필:
${JSON.stringify(profile, null, 2)}

내 실제 글 샘플:
${samples || "아직 샘플 없음. 담백하고 직설적인 1인 사업자 말투로 쓴다"}

${winnerReference}

오늘 주제:
${topicList.map((topic, index) => `${index + 1}. ${topic}`).join("\n")}

생성 옵션:
- 후킹: ${hookLabels[hookMode.value]}
- 각도: ${angleLabels[angleMode.value]}
- 형식: ${outputStyle.value === "thread" ? "짧은 스레드" : "단문 스레드 글"}
- 내 말투 강도: ${strictness.value}/3

출력 형식:
JSON 배열만 출력한다
각 항목은 {"topic":"주제","hook":"후킹 유형","angle":"각도","text":"완성 글"} 형태다`;
}

function buildNaverBlogPrompt() {
  const profile = loadJson(STORAGE.profile) || analyzeVoice();
  const topicList = splitTopics(topics.value);
  const sources = splitSources(sourceLinks.value);
  const samples = splitSamples(voiceSamples.value).slice(0, 6).join("\n\n---\n\n");
  const winnerReference = winnerReferenceText("naver-blog");

  return [
    "너는 네이버 블로그 반자동 글 패키지 작성 엔진이다",
    "",
    "목표:",
    "- 네이버 AI 브리핑에 인용될 만한 정보성 글 초안을 만든다",
    "- 최종 수정과 발행은 사용자가 직접 한다",
    "- 공식자료/직접 캡처/사용자 실제 경험 기반으로만 쓴다",
    "- 남의 블로그 후기나 이미지를 사용자의 경험처럼 꾸미지 않는다",
    "- 같은 주제라도 제목, 소제목, 예시, 체크리스트를 다르게 변형한다",
    "",
    "내 포지셔닝:",
    positioning.value || "AI를 오래 굴리는 1인 사업자",
    "",
    "내 말투 프로필:",
    JSON.stringify(profile, null, 2),
    "",
    "내 실제 글 샘플:",
    samples || "아직 샘플 없음. 담백하고 직설적인 1인 사업자 말투로 쓴다",
    "",
    winnerReference,
    "",
    "오늘 블로그 주제:",
    topicList.map((topic, index) => String(index + 1) + ". " + topic).join("\n"),
    "",
    "공식 출처 링크:",
    sources.length ? sources.map((source) => "- " + source).join("\n") : "- 아직 없음. 초안에는 출처 추가 자리 표시",
    "",
    "직접 경험/캡처 메모:",
    blogContext.value || "[직접 경험 추가] 자리로 남겨둔다",
    "",
    "출력 형식:",
    "JSON 배열만 출력한다",
    "각 항목은 {\"topic\":\"주제\",\"hook\":\"네이버 블로그\",\"angle\":\"정보성 리뷰\",\"text\":\"완성 블로그 패키지\"} 형태다",
  ].join("\n");
}

function buildContentPrompt() {
  if (contentMode.value === "x") return buildPrompt();
  if (contentMode.value === "naver-blog") return buildNaverBlogPrompt();

  const profile = loadJson(STORAGE.profile) || analyzeVoice();
  const topicList = splitTopics(topics.value);
  const samples = splitSamples(voiceSamples.value).slice(0, 6).join("\n\n---\n\n");
  const modeLabel = currentModeLabel();
  const winnerReference = winnerReferenceText(contentMode.value);
  const modeGuide = {
    shorts: [
      "쇼츠 대본은 20~40초 분량으로 쓴다",
      "첫 2초 훅, 장면 구성, 내레이션, 자막, 마지막 행동 유도까지 포함한다",
    ],
    product: [
      "상품 추천 글은 문제 상황, 추천 이유, 맞는 사람, 조심할 점, 쿠팡 파트너스 고지를 포함한다",
      "근거 없는 효과 단정과 과장 수익 표현은 쓰지 않는다",
    ],
    "image-prompt": [
      "이미지 프롬프트는 주제, 장면, 피사체, 조명, 스타일, 비율, 금지 요소를 분리한다",
      "실제 인물/브랜드 사칭처럼 보이는 문장은 피한다",
    ],
    hook: [
      "강한 훅은 짧고 직접적으로 10개 만든다",
      "광고 카피처럼 과하게 매끄럽지 않게 쓴다",
    ],
    comment: [
      "댓글 유도 문장은 독자가 자기 경험을 남기기 쉽게 만든다",
      "억지 질문보다 선택지형, 경험형, 반박 유도형을 섞는다",
    ],
  };

  return [
    `너는 내 ${modeLabel} 자동화 엔진이다`,
    "",
    "목표:",
    ...(modeGuide[contentMode.value] || ["내 말투와 주제에 맞는 콘텐츠 초안을 만든다"]),
    "- 내 말투 샘플을 참고하되 그대로 복사하지 않는다",
    "- 문장은 짧고 직접적으로 쓴다",
    "- 같은 주제라도 각 항목은 훅, 구조, 예시를 다르게 만든다",
    "- 결과는 복사해서 바로 쓸 수 있게 만든다",
    "",
    "내 포지셔닝:",
    positioning.value || "AI를 오래 굴리는 1인 사업자",
    "",
    "내 말투 프로필:",
    JSON.stringify(profile, null, 2),
    "",
    "내 실제 글 샘플:",
    samples || "아직 샘플 없음. 담백하고 직설적인 1인 사업자 말투로 쓴다",
    "",
    winnerReference,
    "",
    "오늘 주제:",
    topicList.map((topic, index) => `${index + 1}. ${topic}`).join("\n"),
    "",
    "출력 형식:",
    "JSON 배열만 출력한다",
    "각 항목은 {\"topic\":\"주제\",\"hook\":\"콘텐츠 유형\",\"angle\":\"각도\",\"text\":\"완성 결과\"} 형태다",
  ].join("\n");
}

function generateLocalBlogArticles(topicList, profile) {
  const count = Number(dailyCount.value);
  const selectedTopics = cycle(topicList, count);
  const sources = splitSources(sourceLinks.value);

  return selectedTopics.map((topic, index) => ({
    topic,
    hook: "네이버 블로그",
    angle: variationLabel(index),
    text: cleanGeneratedText(buildBlogDraft(topic, profile, sources, index)),
  }));
}

function buildBlogDraft(topic, profile, sources, index = 0) {
  const sourceBlock = sources.length
    ? sources.map((source) => "- " + source).join("\n")
    : "- [공식 출처 추가]";
  const experience = blogContext.value || "[직접 경험 추가] 실제로 써본 화면, 느낀 점, 캡처 설명을 여기에 넣기";
  const keyword = profileKeyword(profile, index, "업무자동화");
  const variation = variationNoteForMode("naver-blog", index);
  const reference = winnerReferenceLine("naver-blog");

  return [
    "제목 후보",
    "1. " + topic + " 처음 쓰는 사람이 먼저 확인할 기준",
    "2. " + topic + " 직접 써보기 전 알아야 할 장점과 한계",
    "3. " + topic + " 공식자료 기준으로 정리한 사용 체크리스트",
    "",
    "이번 변형",
    variation,
    reference,
    "",
    "검색 의도",
    "- " + topic + "이 뭔지 빠르게 알고 싶은 사람",
    "- 실제 업무나 부업에 쓸 수 있는지 확인하려는 사람",
    "- 공식자료와 직접 캡처 기준으로 판단하려는 사람",
    "",
    "공식 출처",
    sourceBlock,
    "",
    "캡처/이미지 계획",
    "- 공식 사이트 첫 화면",
    "- 기능 설명 또는 가격/문서 화면",
    "- 직접 테스트한 화면",
    "- 핵심 기능 비교표",
    "",
    "본문 초안",
    topic + "은 요즘 AI 업무 자동화 쪽에서 한 번쯤 볼 만한 도구임",
    "",
    "다만 이런 글은 그냥 좋다 나쁘다로 쓰면 별로 의미가 없음",
    "공식자료/직접 캡처/사용자 실제 경험을 기준으로 봐야 함",
    "",
    "내 기준에서 먼저 볼 부분은 " + keyword + "임",
    experience,
    "",
    "좋았던 점",
    "- 반복 작업을 줄일 가능성이 있음",
    "- 글, 자료 정리, 비교 작업에 붙이기 좋음",
    "- 혼자 일하는 사람 기준으로 테스트 가치가 있음",
    "",
    "아쉬운 점",
    "- 공식 정책이나 가격은 바뀔 수 있어서 발행 전 재확인 필요",
    "- 직접 써본 범위를 넘어선 성능 단정은 위험함",
    "- 자동화라고 해도 최종 검수는 사람이 해야 함",
    "",
    "결론",
    "완전 자동으로 맡긴다기보다, 자료 정리와 초안 생성까지 맡기고 마지막 판단은 사람이 하는 쪽이 현실적임",
    "",
    "태그",
    "#AI #AI툴 #업무자동화 #생산성 #네이버메이트",
    "",
    "발행 전 체크리스트",
    "- [ ] 출처 링크 확인",
    "- [ ] 직접 경험 문장 추가",
    "- [ ] 캡처 이미지 출처 확인",
    "- [ ] 과장된 수익 표현 제거",
    "- [ ] 네이버 블로그에서 직접 발행",
  ].join("\n");
}

function generateLocalShorts(topicList, profile) {
  const selectedTopics = cycle(topicList, Number(dailyCount.value));

  return selectedTopics.map((topic, index) => ({
    topic,
    hook: "쇼츠 대본",
    angle: pickAngle(index),
    text: cleanGeneratedText(buildShortsScript(topic, profile, index)),
  }));
}

function buildShortsScript(topic, profile, index) {
  const keyword = profileKeyword(profile, index, "자동화");
  const variation = variationNoteForMode("shorts", index);
  const reference = winnerReferenceLine("shorts");

  return [
    "0-2초 훅",
    index % 2
      ? `${topic} 해봤는데 계속 막히면 도구보다 순서 문제일 가능성이 큼`
      : `${topic} 아직도 손으로 하고 있으면 시간 너무 새고 있는 거임`,
    "",
    "이번 변형",
    variation,
    reference,
    "",
    "장면 1",
    index % 3 === 0 ? "화면: 작업 전 복잡한 메모와 탭 여러 개" : "화면: 빈 노트에 오늘 주제 하나만 적는 장면",
    index % 3 === 1 ? "내레이션: 처음부터 결과물을 만들려고 하면 오히려 더 막힘" : "내레이션: 문제는 도구가 없는 게 아니라 순서가 없는 거였음",
    "",
    "장면 2",
    `화면: ${keyword} 기준으로 입력값을 정리하는 모습`,
    index % 2 ? "내레이션: 먼저 실패하면 안 되는 조건부터 적어야 결과가 안정적임" : "내레이션: 먼저 주제, 목적, 금지할 표현을 한 줄씩 적는다",
    "",
    "장면 3",
    index % 3 === 2 ? "화면: 괜찮은 초안 하나를 고르고 필요 없는 문장을 지우는 모습" : "화면: 초안이 여러 개 나오는 모습",
    "내레이션: AI한테 완성품을 맡기기보다 초안 후보를 뽑게 하면 훨씬 안정적임",
    "",
    "마무리",
    "이 방식으로 하면 매일 콘텐츠 만드는 부담이 확 줄어든다",
    "댓글: 너는 어떤 작업을 제일 먼저 자동화하고 싶음",
  ].join("\n");
}

function generateLocalProductPosts(topicList, profile) {
  const selectedTopics = cycle(topicList, Number(dailyCount.value));

  return selectedTopics.map((topic, index) => ({
    topic,
    hook: "상품 추천",
    angle: pickAngle(index),
    text: cleanGeneratedText(buildProductPost(topic, profile, index)),
  }));
}

function buildProductPost(topic, profile, index) {
  const keyword = profileKeyword(profile, index, "실사용");
  const variation = variationNoteForMode("product", index);
  const reference = winnerReferenceLine("product");

  return [
    index % 2 ? `${topic} 추천받기 전에 먼저 정해야 할 게 있음` : `${topic} 살 때 제일 먼저 볼 건 스펙보다 내 상황임`,
    "",
    "이번 변형",
    variation,
    reference,
    "",
    "추천 포인트",
    `- ${keyword} 기준으로 매일 쓰기 쉬운지`,
    index % 3 === 0 ? "- 가격보다 반복해서 쓸 이유가 있는지" : "- 처음 쓰는 사람도 관리가 쉬운지",
    index % 3 === 1 ? "- 내 피부나 생활패턴처럼 개인 조건이 맞는지" : "- 후기보다 내가 해결하려는 문제가 맞는지",
    "",
    "이런 사람한테 맞음",
    "- 처음부터 비싼 걸 사기 부담스러운 사람",
    "- 여러 제품 비교하다가 선택이 멈춘 사람",
    "- 일단 무난한 후보부터 보고 싶은 사람",
    "",
    "조심할 점",
    "- 모든 사람한테 맞는 제품은 없음",
    "- 가격과 구성은 구매 전에 다시 확인해야 함",
    "- 쿠팡 파트너스 링크가 포함될 수 있음",
    "",
    "댓글로 네 상황 적어주면 어떤 기준으로 보면 좋을지 같이 정리해봄",
  ].join("\n");
}

function generateLocalImagePrompts(topicList, profile) {
  const selectedTopics = cycle(topicList, Number(dailyCount.value));

  return selectedTopics.map((topic, index) => ({
    topic,
    hook: "이미지 프롬프트",
    angle: variationLabel(index),
    text: cleanGeneratedText(buildImagePrompt(topic, profile, index)),
  }));
}

function buildImagePrompt(topic, profile, index) {
  const keyword = profileKeyword(profile, index, "AI 작업대");
  const variation = variationNoteForMode("image-prompt", index);
  const reference = winnerReferenceLine("image-prompt");

  return [
    "이미지 프롬프트",
    `${topic}을 주제로 한 현실적인 ${keyword} 작업 장면, ${index % 2 ? "모바일 화면과 손글씨 메모가 함께 보임" : "깔끔한 데스크, 노트북 화면에 콘텐츠 캘린더와 초안 카드가 보임"}, 자연광, 선명한 제품 사진 느낌, 과한 미래풍 제외`,
    "",
    "이번 변형",
    variation,
    reference,
    "",
    "비율",
    "16:9 또는 4:5",
    "",
    "스타일",
    "깔끔한 테크 블로그 썸네일, 실제 사용 장면 중심, 어두운 배경보다 읽기 쉬운 대비",
    "",
    "금지 요소",
    "브랜드 로고, 읽을 수 없는 긴 텍스트, 과한 네온, 가짜 수익 인증, 실제 인물 사칭",
    "",
    "캡션 후보",
    `${topic}을 콘텐츠로 바꾸는 가장 단순한 작업대`,
  ].join("\n");
}

function generateLocalHooks(topicList, profile) {
  const selectedTopics = cycle(topicList, Number(dailyCount.value));

  return selectedTopics.map((topic, index) => ({
    topic,
    hook: "강한 훅",
    angle: pickAngle(index),
    text: cleanGeneratedText(buildHookList(topic, index)),
  }));
}

function buildHookList(topic, index = 0) {
  const variation = variationNoteForMode("hook", index);
  const reference = winnerReferenceLine("hook");
  return [
    "이번 변형",
    variation,
    reference,
    "",
    `${topic} 이거 모르면 계속 시간 버림`,
    index % 2 ? `${topic} 처음부터 잘하려고 하면 더 오래 걸림` : `${topic} 처음부터 어렵게 볼 필요 없음`,
    `${topic}에서 제일 중요한 건 도구가 아니라 순서임`,
    `솔직히 ${topic}은 이렇게 봐야 함`,
    `${topic} 하면서 제일 많이 하는 실수`,
    `${topic}을 매일 못 하는 이유는 의지가 아님`,
    `${topic} 하나만 바꿔도 결과가 달라짐`,
    `${topic} 잘하는 사람들은 이걸 먼저 정함`,
    `${topic}을 자동화하려면 이 질문부터 해야 함`,
    `${topic} 지금 시작하면 제일 먼저 볼 것`,
  ].join("\n");
}

function generateLocalComments(topicList, profile) {
  const selectedTopics = cycle(topicList, Number(dailyCount.value));

  return selectedTopics.map((topic, index) => ({
    topic,
    hook: "댓글 유도",
    angle: pickAngle(index),
    text: cleanGeneratedText(buildCommentPrompts(topic, index)),
  }));
}

function buildCommentPrompts(topic, index = 0) {
  const variation = variationNoteForMode("comment", index);
  const reference = winnerReferenceLine("comment");
  return [
    "이번 변형",
    variation,
    reference,
    "",
    `너라면 ${topic}에서 뭐부터 자동화할 거 같음`,
    `${topic} 해본 사람은 어디서 제일 막혔음`,
    `${topic} 이거 공감됨 아니면 너무 과장 같음`,
    `지금 네 루틴에 ${topic} 넣으면 제일 먼저 줄어들 일 뭐임`,
    `${topic} 관련해서 내가 다음에 실제 예시로 보여줄 부분 뭐가 좋음`,
    `A는 빠른 초안 B는 꼼꼼한 검수라면 너는 뭐가 더 필요함`,
  ].join("\n");
}

async function generateQueue() {
  const topicList = splitTopics(topics.value);

  if (!topicList.length) {
    renderQueue([]);
    queue.innerHTML = '<div class="empty">주제를 먼저 넣어줘</div>';
    return;
  }

  saveAll();
  const profile = loadJson(STORAGE.profile) || analyzeVoice();
  setBusy(true);

  try {
    const localGenerator = getLocalGenerator();
    updateGenerationSafety();

    if (!generationModeIsAi()) {
      const posts = localGenerator(topicList, profile);
      persistAndRender(posts, "로컬");
      notice.textContent = "로컬 초안으로 생성했다. API 비용은 발생하지 않았다.";
      return;
    }

    if (!aiAccessCode.value.trim()) {
      notice.textContent = "AI 생성은 관리자 코드가 필요하다. 코드 없이 공개 방문자가 API 비용을 쓰지 못하게 막아뒀다.";
      aiAccessCode.focus();
      return;
    }

    if (!canUseAiGeneration()) {
      notice.textContent = "오늘 이 브라우저의 AI 생성 제한을 모두 사용했다. 로컬 초안은 계속 만들 수 있다.";
      updateAiLimitStatus();
      return;
    }

    if (shouldShowLongGenerationWarning()) {
      notice.textContent = "AI 생성 선택됨. 긴 글 설정이라 OpenAI API 사용량이 늘 수 있다.";
    }

    const aiPosts = await generateWithServer(topicList, profile);
    recordAiGenerationUse();
    const posts = aiPosts.length ? aiPosts : localGenerator(topicList, profile);
    persistAndRender(posts, aiPosts.length ? "AI" : "로컬");
  } catch (error) {
    const localGenerator = getLocalGenerator();
    const posts = localGenerator(topicList, profile);
    persistAndRender(posts, "로컬");
    notice.textContent = `AI 연결이 안 돼서 로컬 초안으로 만들었다. 이유: ${error.message}`;
  } finally {
    setBusy(false);
  }
}

function getLocalGenerator() {
  const generators = {
    x: generateLocalPosts,
    shorts: generateLocalShorts,
    "naver-blog": generateLocalBlogArticles,
    product: generateLocalProductPosts,
    "image-prompt": generateLocalImagePrompts,
    hook: generateLocalHooks,
    comment: generateLocalComments,
  };

  return generators[contentMode.value] || generateLocalPosts;
}

async function generateWithServer(topicList, profile) {
  if (location.protocol !== "http:" && location.protocol !== "https:") {
    return [];
  }

  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: buildContentPrompt(),
      topics: topicList,
      profile,
      count: Number(dailyCount.value),
      accessCode: aiAccessCode.value.trim(),
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "서버 응답 실패");
  }

  const data = await response.json();
  return Array.isArray(data.posts) ? normalizePosts(data.posts) : [];
}

function generateLocalPosts(topicList, profile) {
  const count = Number(dailyCount.value);
  const selectedTopics = cycle(topicList, count);

  return selectedTopics.map((topic, index) => {
    const hook = pickHook(topic, index);
    const angle = pickAngle(index);
    const text = outputStyle.value === "thread"
      ? buildThread(topic, hook, angle, profile, index)
      : buildShortPost(topic, hook, angle, profile, index);

    return {
      topic,
      hook: hook.label,
      angle,
      text: cleanGeneratedText(text),
    };
  });
}

function cycle(items, count) {
  return Array.from({ length: count }, (_, index) => items[index % items.length]);
}

function pickHook(topic, index) {
  const mode = hookMode.value;
  const keys = ["number", "confession", "twist", "empathy"];
  const key = mode === "auto" ? keys[index % keys.length] : mode;
  const builders = {
    number: () => `${topic}에서 먼저 봐야 할 ${index + 3}가지`,
    confession: () => `솔직히 ${topic}을 너무 어렵게 봤다`,
    twist: () => `${topic}의 핵심은 더 열심히가 아니다`,
    empathy: () => `${topic} 해본 사람은 이 느낌 알 거다`,
  };

  return {
    key,
    label: hookLabels[key],
    text: builders[key](),
  };
}

function pickAngle(index) {
  if (angleMode.value !== "auto") return angleLabels[angleMode.value];
  return ["문제 제기", "배운 점", "반대 관점"][index % 3];
}

function buildShortPost(topic, hook, angle, profile, index) {
  const direct = profile?.directness === "직설적" || Number(strictness.value) >= 3;
  const keyword = profileKeyword(profile, index, "루틴");
  const opener = cleanInline(hook.text);
  const lineTwo = angle === "반대 관점"
    ? "다들 방법을 찾는데 나는 순서가 먼저라고 본다"
    : angle === "배운 점"
      ? "오래 굴려보면 결국 남는 건 반복 가능한 구조다"
      : "막히는 이유는 재능이 아니라 입력값이 흐려서다";
  const punch = direct
    ? "대충 쓰면 대충 반응 온다"
    : "처음부터 완벽한 글을 만들 필요는 없다";
  const action = `${topic}을 글로 만들 때는 후킹부터 정하고 관찰 하나만 남겨라`;
  const closer = profile?.questionStyle?.includes("자주")
    ? "너라면 여기서 어떤 문장을 제일 먼저 고칠 거 같음"
    : "이거 지금 네 루틴에 넣으면 뭐가 제일 먼저 달라질까";
  const reference = winnerReferenceLine("x");

  return [
    opener,
    "",
    variationNoteForMode("x", index),
    reference,
    "",
    lineTwo,
    punch,
    "",
    `내 기준은 ${keyword}보다 구조다`,
    action,
    "",
    closer,
  ].join("\n");
}

function buildThread(topic, hook, angle, profile, index) {
  const keyword = profileKeyword(profile, index, "반복");
  const reference = winnerReferenceLine("x");
  return [
    `1/ ${cleanInline(hook.text)}`,
    reference ? `참고/ ${reference}` : "",
    "",
    `2/ ${topic}이 어려운 이유는 아이디어가 없어서가 아니다`,
    "생각은 있는데 글로 바꾸는 구조가 없어서다",
    "",
    `3/ 내가 보는 핵심은 ${keyword}`,
    angle === "반대 관점"
      ? "많이 쓰기보다 먼저 버릴 문장을 정해야 한다"
      : "주제 하나에 후킹 하나 관찰 하나만 붙여도 글은 훨씬 선명해진다",
    "",
    "4/ 오늘 할 일은 단순하다",
    "주제를 한 줄로 쓰고",
    "반대되는 문장을 하나 붙이고",
    "마지막에 질문 하나를 남기는 것",
    "",
    "5/ 너라면 이 주제로 어떤 후킹을 먼저 써볼 거 같음",
  ].join("\n");
}

function normalizePosts(posts) {
  return posts
    .map((post) => withPostDefaults({
      topic: cleanInline(post.topic || "주제"),
      hook: cleanInline(post.hook || "AI"),
      angle: cleanInline(post.angle || "자동"),
      text: cleanGeneratedText(post.text || ""),
    }))
    .filter((post) => post.text.length > 10);
}

function persistAndRender(posts, source) {
  const diversified = diversifyGeneratedPosts(posts, contentMode.value);
  const normalized = diversified.map((post) => withPostDefaults(post));
  localStorage.setItem(STORAGE.queue, JSON.stringify(normalized));
  saveGeneratedToArchive(normalized, source);
  addPostsToCalendar(normalized, source);
  renderQueue(normalized, source);
  renderSavedLibrary();
}

function renderQueue(posts, source = "저장됨") {
  const preparedPosts = posts.map((post) => withPostDefaults(post));
  renderQuickActions(preparedPosts);
  renderComparisonPanel(preparedPosts);
  renderNaverBlogPack(preparedPosts);

  if (!preparedPosts.length) {
    queueMeta.textContent = "대기 중";
    queue.innerHTML = '<div class="empty">주제와 말투 샘플을 넣고 오늘 글을 생성해줘</div>';
    return;
  }

  queueMeta.textContent = `${preparedPosts.length}개 생성`;
  queue.innerHTML = preparedPosts
    .map(
      (post, index) => `
        <article class="post-card">
          <div class="post-head">
            <strong>${index + 1}. ${escapeHtml(post.topic)}</strong>
            <div class="post-actions">
              <button class="copy-button" type="button" data-copy="${index}">복사</button>
              <button class="flag-button ${post.published ? "active" : ""}" type="button" data-published="${index}">발행 완료</button>
              <button class="flag-button ${post.winner ? "active" : ""}" type="button" data-winner="${index}">반응 좋음</button>
            </div>
          </div>
          <pre><code>${escapeHtml(post.text)}</code></pre>
          <div class="refine-actions" aria-label="결과 다듬기">
            <button class="refine-button" type="button" data-refine="shorten" data-refine-index="${index}">짧게</button>
            <button class="refine-button" type="button" data-refine="stronger-hook" data-refine-index="${index}">훅 강하게</button>
            <button class="refine-button" type="button" data-refine="less-ad" data-refine-index="${index}">덜 광고처럼</button>
          </div>
          ${renderQualityGrid(post.quality)}
          <div class="meta">
            <span class="pill ${source === "AI" ? "ok" : "warn"}">${source} 생성</span>
            <span class="pill">${escapeHtml(contentModeLabels[post.mode] || currentModeLabel())}</span>
            <span class="pill">후킹 ${escapeHtml(post.hook)}</span>
            <span class="pill">각도 ${escapeHtml(post.angle)}</span>
            <span class="pill">${post.text.length}자</span>
          </div>
        </article>
      `,
    )
    .join("");

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const index = Number(button.dataset.copy);
      await navigator.clipboard.writeText(preparedPosts[index].text);
      button.textContent = "완료";
      setTimeout(() => {
        button.textContent = "복사";
      }, 1100);
    });
  });

  document.querySelectorAll("[data-published]").forEach((button) => {
    button.addEventListener("click", () => {
      toggleQueueFlag(Number(button.dataset.published), "published");
    });
  });

  document.querySelectorAll("[data-winner]").forEach((button) => {
    button.addEventListener("click", () => {
      toggleQueueFlag(Number(button.dataset.winner), "winner");
    });
  });

  document.querySelectorAll("[data-refine]").forEach((button) => {
    button.addEventListener("click", () => {
      refineQueuePost(Number(button.dataset.refineIndex), button.dataset.refine);
    });
  });
}

function renderQuickActions(posts = loadJson(STORAGE.queue) || []) {
  const preparedPosts = posts.map((post) => withPostDefaults(post));
  const hasPosts = preparedPosts.length > 0;

  [copyAllButton, copyBestButton, showCompareButton, viewSavedButton, feedbackPromptButton].forEach((button) => {
    button.disabled = !hasPosts;
  });

  quickResultBar.classList.toggle("ready", hasPosts);
  showCompareButton.textContent = comparisonPanel.classList.contains("collapsed") ? "비교 보기" : "비교 닫기";

  if (!hasPosts) {
    feedbackPromptPreview.textContent = "결과를 만들면 스레드에 올릴 피드백 요청 문구가 여기 준비된다.";
    return;
  }

  const best = bestQueuePost(preparedPosts);
  feedbackPromptPreview.textContent = buildFeedbackPrompt(best.post, preparedPosts);
}

function renderComparisonPanel(posts = loadJson(STORAGE.queue) || []) {
  const preparedPosts = posts.map((post) => withPostDefaults(post));

  if (!preparedPosts.length) {
    comparisonList.innerHTML = '<div class="empty compact-empty">결과를 만들면 비교표가 열린다</div>';
    return;
  }

  const rankedPosts = preparedPosts
    .map((post, index) => ({ post, index, score: postQualityTotal(post) }))
    .sort((a, b) => b.score - a.score);

  comparisonList.innerHTML = rankedPosts
    .map(
      ({ post, index, score }, rank) => `
        <article class="comparison-item">
          <div>
            <span class="pill ${rank === 0 ? "ok" : ""}">${rank === 0 ? "추천안" : `${rank + 1}순위`}</span>
            <strong>${escapeHtml(post.topic)}</strong>
            <p>${escapeHtml((post.text || "").slice(0, 110))}${post.text.length > 110 ? "..." : ""}</p>
          </div>
          <div class="comparison-score">
            <strong>${score}</strong>
            <span>종합</span>
          </div>
          <div class="comparison-actions">
            <button class="copy-button" type="button" data-compare-copy="${index}">복사</button>
            <button class="flag-button ${post.winner ? "active" : ""}" type="button" data-compare-winner="${index}">반응 좋음</button>
          </div>
        </article>
      `,
    )
    .join("");

  document.querySelectorAll("[data-compare-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      await copyComparePost(Number(button.dataset.compareCopy));
      button.textContent = "완료";
      setTimeout(() => {
        button.textContent = "복사";
      }, 1100);
    });
  });

  document.querySelectorAll("[data-compare-winner]").forEach((button) => {
    button.addEventListener("click", () => selectComparisonWinner(Number(button.dataset.compareWinner)));
  });
}

function renderNaverBlogPack(posts = loadJson(STORAGE.queue) || []) {
  const preparedPosts = posts.map((post) => withPostDefaults(post));
  const blogPost = preparedPosts.find((post) => post.mode === "naver-blog");

  if (!blogPost) {
    naverBlogPackPanel.classList.add("collapsed");
    localStorage.removeItem(STORAGE.blogPack);
    return;
  }

  const pack = buildNaverBlogPack(blogPost);
  localStorage.setItem(STORAGE.blogPack, JSON.stringify(pack));
  naverBlogPackPanel.classList.remove("collapsed");

  renderTextList(blogHookTitles, pack.hookTitles);
  renderTextList(blogSeoTitles, pack.seoTitles);
  renderTextList(blogOutline, pack.outline);
  renderTextList(blogExperienceSlot, pack.experienceSlots);
  renderTextList(blogThumbnailCopy, pack.thumbnailCopy);
  renderTextList(blogImagePrompts, pack.imagePrompts);
  renderTextList(blogKeywordStrategy, pack.keywordStrategy);
  renderTextList(blogSearchIntent, pack.searchIntent);
  renderTextList(blogTitleStrategy, pack.titleStrategy);
  renderTextList(blogImageSlots, pack.imageSlots);
  renderTextList(blogTrustChecks, pack.trustChecks);
  renderCitationScore(pack.citationReadiness);
  renderTextList(blogSummaryLines, pack.summaryLines);
  renderTextList(blogQaSection, pack.qaSection);
  renderComparisonTable(pack.comparisonTable);
  renderTextList(blogEvidenceBox, pack.evidenceBox);
  renderTextList(blogExperienceBox, pack.experienceBox);
  blogUpdateDate.textContent = pack.updateDate;
  renderTextList(blogSevenDayCalendar, pack.sevenDayCalendar);
  renderNaverPreview(pack);
  blogDraft.textContent = pack.draft;
}

function renderTextList(node, items) {
  node.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderCitationScore(readiness) {
  blogCitationScore.innerHTML = `
    <strong>${readiness.score}점</strong>
    <p>${escapeHtml(readiness.summary)}</p>
    <ul>
      ${readiness.checks.map((item) => `<li class="${item.ok ? "ok" : "warn"}">${escapeHtml(item.label)}: ${escapeHtml(item.status)}</li>`).join("")}
    </ul>
  `;
}

function renderComparisonTable(rows) {
  blogComparisonTable.innerHTML = `
    <table class="blog-comparison-table">
      <thead>
        <tr><th>구분</th><th>추천 방향</th><th>주의점</th></tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (row) => `
              <tr>
                <td>${escapeHtml(row.type)}</td>
                <td>${escapeHtml(row.recommendation)}</td>
                <td>${escapeHtml(row.caution)}</td>
              </tr>
            `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function buildNaverBlogPack(post) {
  const normalized = withPostDefaults(post);
  const topic = normalized.topic || splitTopics(topics.value)[0] || "블로그 주제";
  const sources = splitSources(sourceLinks.value);
  const draft = cleanGeneratedText(normalized.text || buildBlogDraft(topic, loadJson(STORAGE.profile) || analyzeVoice(), sources, 0));
  const experienceText = blogContext.value || "";

  return {
    topic,
    hookTitles: buildBlogHookTitles(topic),
    seoTitles: buildBlogSeoTitles(topic),
    outline: buildBlogOutline(topic),
    draft,
    experienceSlots: buildBlogExperienceSlot(topic),
    thumbnailCopy: buildThumbnailCopy(topic),
    imagePrompts: buildBlogImagePrompts(topic),
    keywordStrategy: buildKeywordStrategy(topic),
    searchIntent: buildSearchIntent(topic),
    titleStrategy: buildTitleStrategy(topic),
    preview: buildNaverPreview(topic, { ...normalized, text: draft }),
    imageSlots: buildImageInsertionSlots(topic),
    trustChecks: buildTrustChecks(topic, sources, experienceText),
    citationReadiness: buildCitationReadiness({ topic, draft, sources, experienceText }),
    summaryLines: buildBlogSummaryLines(topic, draft),
    qaSection: buildBlogQaSection(topic),
    comparisonTable: buildBlogComparisonTable(topic),
    evidenceBox: buildEvidenceBox(topic, sources),
    experienceBox: buildExperienceBox(topic, experienceText),
    updateDate: buildUpdateDate(),
    sevenDayCalendar: buildSevenDayBlogCalendar(topic),
    checklist: [
      "네이버 블로그에 직접 붙여넣고 발행 전 맞춤법을 확인한다",
      "직접 경험 입력 자리에 실제 사용 화면, 캡처 설명, 느낀 점을 채운다",
      "공식 출처 링크와 업데이트 날짜를 본문 근처에 표시한다",
      "사용자가 최종 검수 후 수동으로 발행한다",
    ],
    updatedAt: new Date().toISOString(),
  };
}

function buildBlogHookTitles(topic) {
  return [
    `${topic}, 직접 해보니 먼저 봐야 할 3가지`,
    `${topic} 시작 전에 놓치기 쉬운 기준`,
    `${topic} 괜히 시간 쓰기 전에 확인할 점`,
    `${topic} 초보자가 처음에 막히는 이유`,
    `${topic} 써보고 바로 느낀 장점과 단점`,
  ];
}

function buildBlogSeoTitles(topic) {
  return [
    `${topic} 검색 유입용 사용법과 실제 후기 정리`,
    `${topic} 검색자가 궁금해하는 장점 단점 비교`,
    `${topic} 초보자 검색 기준 체크리스트`,
    `${topic} 직접 써보고 정리한 검색 핵심 포인트`,
    `${topic} 시작 전 검색해봐야 할 주의사항`,
  ];
}

function buildBlogOutline(topic) {
  return [
    `${topic}을 찾는 사람이 궁금해하는 것`,
    "직접 써본 상황과 첫인상",
    "핵심 기능 또는 선택 기준",
    "좋았던 점과 아쉬웠던 점",
    "추천 대상과 비추천 대상",
    "발행 전 확인할 출처와 주의 문구",
  ];
}

function buildBlogExperienceSlot(topic) {
  return [
    `[직접 경험 입력] ${topic}을 실제로 사용한 날짜와 상황`,
    "[캡처 설명 입력] 첫 화면, 설정 화면, 결과 화면 중 보여줄 장면",
    "[느낀 점 입력] 기대와 달랐던 부분, 막힌 부분, 다시 쓸지 여부",
    "[비교 입력] 기존 방식과 비교했을 때 시간, 품질, 편의성 차이",
  ];
}

function buildThumbnailCopy(topic) {
  return [
    `${topic} 직접 써봄`,
    "처음 쓰기 전 확인",
    "장점보다 중요한 기준",
    "초보자용 체크리스트",
  ];
}

function buildBlogImagePrompts(topic) {
  return [
    `네이버 블로그 대표 이미지, 검정 배경의 깔끔한 데스크 위 노트북 화면, 큰 제목 "${topic}", 흰색 타이포그래피, 16:9 비율`,
    `${topic} 사용 과정을 보여주는 카드뉴스 스타일 이미지, 1단계 주제 입력, 2단계 초안 생성, 3단계 직접 경험 추가, 밝은 UI 캡처 느낌`,
    `블로그 본문 중간 삽입용 비교표 이미지, ${topic}의 장점과 주의할 점을 좌우로 나눈 정보형 카드, 한글 가독성 높은 구성`,
    `썸네일용 미니멀 이미지, "직접 써본 후기" 문구, 과장 없는 리뷰 분위기, 선명한 대비, 모바일에서도 읽히는 큰 글자`,
  ];
}

function buildKeywordStrategy(topic) {
  return [
    `메인 키워드: ${topic}`,
    `서브 키워드: ${topic} 후기, ${topic} 사용법, ${topic} 장단점, ${topic} 체크리스트`,
    `제목 필수 단어: 직접 써봄, 초보자, 기준, 후기, 주의사항 중 1~2개만 선택`,
    `본문 반복 단어: ${topic}, 사용법, 후기, 장점, 단점, 추천 대상`,
    "피해야 할 표현: 무조건, 완벽, 100%, 수익 보장, 검수 없이 바로 발행",
  ];
}

function buildSearchIntent(topic) {
  return [
    `${topic}이 무엇인지 빠르게 이해하려는 정보 탐색`,
    `직접 사용 후기와 장단점을 보고 판단하려는 비교 탐색`,
    `네이버 블로그에 넣을 캡처, 이미지, 체크리스트를 찾는 실전 탐색`,
    "업데이트 날짜, 정책, 기능 변경처럼 발행 전에 다시 확인해야 하는 검증 탐색",
  ];
}

function buildTitleStrategy(topic) {
  return [
    `초보자형: ${topic} 처음 쓰기 전 확인할 것`,
    `후기형: ${topic} 직접 써보고 느낀 장점과 단점`,
    `비교형: ${topic} 기존 방식과 비교해 달라진 점`,
    `체크리스트형: ${topic} 발행 전 체크리스트`,
    "제목은 28~38자 안에서 핵심 키워드를 앞쪽에 둔다",
  ];
}

function buildNaverPreview(topic, post) {
  const text = cleanGeneratedText(post.text || "");
  const lines = text.split("\n").filter(Boolean);
  const title = buildBlogSeoTitles(topic)[0];
  const intro = lines.find((line) => line.length > 24) || `${topic}을 직접 써본 기준으로 정리했다.`;

  return {
    title,
    intro,
    tags: ["AI", "네이버블로그", "블로그자동화", "생산성", topic.replace(/\s+/g, "")].slice(0, 5),
    sections: buildBlogOutline(topic).slice(0, 4),
  };
}

function buildImageInsertionSlots(topic) {
  return [
    `대표 이미지: 글 시작 전, "${topic} 직접 써봄" 썸네일과 alt 문구`,
    "본문 초반: 문제 상황 또는 검색 의도 설명 뒤 첫 캡처와 캡션",
    "본문 중간: 장점/단점 비교표 이미지와 요약 캡션",
    "본문 후반: 직접 경험 입력 자리 옆 실제 화면 캡처와 alt 문구",
    "마무리 전: 추천 대상/비추천 대상 카드 이미지와 캡션",
  ];
}

function buildTrustChecks(topic, sources = [], experienceText = "") {
  const sourceText = sources.length ? sources.join(", ") : "공식 출처 링크 추가 필요";
  const experienceStatus = hasDirectExperience(experienceText)
    ? "직접 경험 메모 있음"
    : "직접 테스트 화면, 실패한 부분, 느낀 점 입력 필요";

  return [
    `출처 신뢰도 체크: ${sourceText}`,
    `최신성 체크: 업데이트 날짜 ${buildUpdateDate()} 기준으로 기능/정책 변경 여부 재확인`,
    `직접 경험 체크: ${experienceStatus}`,
    `검색 의도 체크: ${topic}을 처음 검색한 사람이 바로 답을 얻는 Q&A 소제목 포함`,
    "표기 체크: 공식 출처 링크, 캡처 출처, 이미지 alt/캡션 자리를 본문에 남긴다",
  ];
}

function hasDirectExperience(value = "") {
  const text = cleanInline(value);
  return text.length >= 8 && !text.includes("[직접 경험 추가]");
}

function buildCitationReadiness({ topic, draft, sources = [], experienceText = "" }) {
  const checks = [
    {
      label: "공식 출처",
      ok: sources.length > 0,
      status: sources.length ? "링크 입력됨" : "공식 문서/공지 링크 추가 필요",
    },
    {
      label: "최신 날짜",
      ok: true,
      status: `${buildUpdateDate()} 표시`,
    },
    {
      label: "직접 경험",
      ok: hasDirectExperience(experienceText),
      status: hasDirectExperience(experienceText) ? "메모 있음" : "직접 캡처/느낀 점 입력 필요",
    },
    {
      label: "질문형 소제목",
      ok: true,
      status: `${topic} 핵심 질문 3개 포함`,
    },
    {
      label: "표/리스트 구조",
      ok: true,
      status: "비교표와 체크리스트 포함",
    },
    {
      label: "과장 표현 없음",
      ok: !cautionChecks.some((check) => check.regex.test(draft)),
      status: "보장/확정/수익 과장 표현 점검",
    },
    {
      label: "이미지 alt/캡션 자리",
      ok: true,
      status: "대표/본문/비교표 이미지마다 자리 포함",
    },
  ];
  const score = scoreClamp((checks.filter((item) => item.ok).length / checks.length) * 100);

  return {
    score,
    checks,
    summary: score >= 86 ? "발행 전 사실 확인만 남은 상태" : "부족한 근거를 채우면 더 안정적",
  };
}

function buildBlogSummaryLines(topic, draft = "") {
  const firstUsefulLine = draft
    .split("\n")
    .map((line) => cleanInline(line))
    .find((line) => line.length > 18 && !/^제목|^\d/.test(line));

  return [
    `${topic}을 처음 보는 사람이 먼저 확인할 핵심 기준을 정리한다.`,
    firstUsefulLine || "공식 출처, 직접 경험, 한계를 분리해 정보성 글로 만든다.",
    `업데이트 날짜 ${buildUpdateDate()} 기준으로 기능/정책 변경 여부를 다시 확인한다.`,
  ];
}

function buildBlogQaSection(topic) {
  return [
    `Q. ${topic}은 무엇을 해결하는가? A. 반복되는 콘텐츠 조사와 초안 정리를 줄이는 용도로 본다.`,
    `Q. 누가 먼저 써볼 만한가? A. 공식 출처와 직접 테스트 화면을 남기며 글을 쌓는 사람에게 맞다.`,
    `Q. 발행 전에 무엇을 확인해야 하나? A. 최신 날짜, 공식 문서, 직접 캡처, 과장 표현 여부를 확인한다.`,
  ];
}

function buildBlogComparisonTable(topic) {
  return [
    {
      type: "공식 출처",
      recommendation: `${topic} 공식 문서/공지 링크를 본문 초반에 배치`,
      caution: "확인 전 기능, 정책, 가격을 단정하지 않기",
    },
    {
      type: "직접 경험",
      recommendation: "직접 써본 화면, 막힌 부분, 다시 쓸지 여부를 분리",
      caution: "남의 후기나 이미지처럼 보이는 자료를 내 경험처럼 쓰지 않기",
    },
    {
      type: "검색 의도",
      recommendation: "질문형 소제목과 짧은 답변을 먼저 배치",
      caution: "키워드 반복보다 실제 답변 밀도 우선",
    },
  ];
}

function buildEvidenceBox(topic, sources = []) {
  const sourceItems = sources.length ? sources : ["공식 출처 추가 필요"];
  return [
    `주제: ${topic}`,
    `확인한 공식 출처: ${sourceItems.join(", ")}`,
    `근거 배치: 본문 초반 요약 아래에 출처 링크와 확인 날짜 ${buildUpdateDate()} 표시`,
    "주의: 공식 출처로 확인하지 않은 기능/정책은 추정으로 쓰지 않는다",
  ];
}

function buildExperienceBox(topic, experienceText = "") {
  return [
    `직접 경험 주제: ${topic}`,
    hasDirectExperience(experienceText) ? `메모: ${cleanInline(experienceText)}` : "메모: 직접 테스트 화면, 사용 날짜, 막힌 부분을 입력한다",
    "캡처: 첫 화면, 설정 화면, 결과 화면 중 최소 1개를 본문에 넣는다",
    "느낀 점: 기대와 달랐던 부분과 다시 쓸지 여부를 한 문단으로 적는다",
  ];
}

function buildUpdateDate(date = new Date()) {
  return todayDateKey(date);
}

function buildSevenDayBlogCalendar(topic) {
  const formats = [
    ["1일차", "정보 글", `${topic} 처음 보는 사람을 위한 기본 정리`],
    ["2일차", "후기 글", `${topic} 직접 써보고 느낀 장점과 단점`],
    ["3일차", "비교 글", `${topic} 기존 방식과 비교한 차이`],
    ["4일차", "체크리스트", `${topic} 시작 전 확인할 체크리스트`],
    ["5일차", "이미지 글", `${topic} 캡처와 이미지로 보는 사용 흐름`],
    ["6일차", "한계/오류 글", `${topic} 사용 전 확인해야 할 한계와 오류 대응`],
    ["7일차", "정리 글", `${topic} 일주일 운영 후 다음 액션`],
  ];

  return formats.map(([day, type, title]) => `${day} · ${type} · ${title}`);
}

function renderNaverPreview(pack) {
  const preview = pack.preview || buildNaverPreview(pack.topic, { text: pack.draft });
  blogNaverPreview.innerHTML = `
    <article class="naver-preview-card">
      <div class="naver-preview-thumb">${escapeHtml(pack.thumbnailCopy[0] || "대표 이미지")}</div>
      <div class="naver-preview-body">
        <strong>${escapeHtml(preview.title)}</strong>
        <p>${escapeHtml(preview.intro)}</p>
        <ol>
          ${preview.sections.map((section) => `<li>${escapeHtml(section)}</li>`).join("")}
        </ol>
        <div class="naver-preview-tags">
          ${preview.tags.map((tag) => `<span>#${escapeHtml(tag)}</span>`).join("")}
        </div>
      </div>
    </article>
  `;
}

function formatNaverBlogPack(pack) {
  const topic = pack.topic || "블로그 주제";
  const preview = pack.preview || buildNaverPreview(topic, { text: pack.draft || "" });
  const keywordStrategy = pack.keywordStrategy || buildKeywordStrategy(topic);
  const searchIntent = pack.searchIntent || buildSearchIntent(topic);
  const titleStrategy = pack.titleStrategy || buildTitleStrategy(topic);
  const imageSlots = pack.imageSlots || buildImageInsertionSlots(topic);
  const trustChecks = pack.trustChecks || buildTrustChecks(topic);
  const citationReadiness = pack.citationReadiness || buildCitationReadiness({ topic, draft: pack.draft || "" });
  const summaryLines = pack.summaryLines || buildBlogSummaryLines(topic, pack.draft || "");
  const qaSection = pack.qaSection || buildBlogQaSection(topic);
  const comparisonTable = pack.comparisonTable || buildBlogComparisonTable(topic);
  const evidenceBox = pack.evidenceBox || buildEvidenceBox(topic);
  const experienceBox = pack.experienceBox || buildExperienceBox(topic);
  const updateDate = pack.updateDate || buildUpdateDate();
  const sevenDayCalendar = pack.sevenDayCalendar || buildSevenDayBlogCalendar(topic);

  return [
    `[네이버 블로그 패키지] ${topic}`,
    "",
    "업데이트 날짜",
    updateDate,
    "",
    "상단 3줄 요약",
    ...summaryLines.map((item, index) => `${index + 1}. ${item}`),
    "",
    "인용 준비 점수",
    `${citationReadiness.score}점 - ${citationReadiness.summary}`,
    ...citationReadiness.checks.map((item) => `- ${item.label}: ${item.status}`),
    "",
    "훅 제목",
    ...pack.hookTitles.map((item, index) => `${index + 1}. ${item}`),
    "",
    "검색 유입용 제목",
    ...pack.seoTitles.map((item, index) => `${index + 1}. ${item}`),
    "",
    "블로그 목차",
    ...pack.outline.map((item, index) => `${index + 1}. ${item}`),
    "",
    "본문 초안",
    pack.draft,
    "",
    "Q&A 섹션",
    ...qaSection.map((item) => `- ${item}`),
    "",
    "비교표",
    "| 구분 | 추천 방향 | 주의점 |",
    "| --- | --- | --- |",
    ...comparisonTable.map((row) => `| ${row.type} | ${row.recommendation} | ${row.caution} |`),
    "",
    "공식 출처 근거 박스",
    ...evidenceBox.map((item) => `- ${item}`),
    "",
    "직접 경험 박스",
    ...experienceBox.map((item) => `- ${item}`),
    "",
    "직접 경험 입력 자리",
    ...pack.experienceSlots.map((item) => `- ${item}`),
    "",
    "썸네일 문구",
    ...pack.thumbnailCopy.map((item) => `- ${item}`),
    "",
    "블로그 이미지 프롬프트",
    ...pack.imagePrompts.map((item, index) => `${index + 1}. ${item}`),
    "",
    "키워드 전략",
    ...keywordStrategy.map((item) => `- ${item}`),
    "",
    "검색 의도",
    ...searchIntent.map((item) => `- ${item}`),
    "",
    "제목 전략",
    ...titleStrategy.map((item) => `- ${item}`),
    "",
    "이미지 삽입 위치",
    ...imageSlots.map((item, index) => `${index + 1}. ${item}`),
    "",
    "출처 신뢰도 체크",
    ...trustChecks.map((item) => `- ${item}`),
    "",
    "7일 블로그 캘린더",
    ...sevenDayCalendar.map((item, index) => `${index + 1}. ${item}`),
    "",
    "네이버 블로그 미리보기",
    `제목: ${preview.title}`,
    `소개: ${preview.intro}`,
    `태그: ${preview.tags.map((tag) => `#${tag}`).join(" ")}`,
    ...preview.sections.map((item, index) => `${index + 1}. ${item}`),
    "",
    "발행 전 체크",
    ...pack.checklist.map((item) => `- ${item}`),
  ].join("\n");
}

async function copyNaverBlogPack() {
  const storedPack = loadJson(STORAGE.blogPack);
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  const pack = storedPack || buildNaverBlogPack(posts.find((post) => post.mode === "naver-blog") || posts[0] || {});

  await writeClipboardText(formatNaverBlogPack(pack));
  notice.textContent = "네이버 블로그 패키지를 복사했다. 네이버 블로그에 붙여넣고 직접 검수해서 발행하면 된다.";
}

function bestQueuePost(posts = loadJson(STORAGE.queue) || []) {
  const preparedPosts = posts.map((post) => withPostDefaults(post));
  const fallback = preparedPosts[0] || withPostDefaults({ text: "", topic: "결과" });

  return preparedPosts.reduce(
    (best, post, index) => {
      const score = postQualityTotal(post);
      return score > best.score ? { post, index, score } : best;
    },
    { post: fallback, index: 0, score: postQualityTotal(fallback) },
  );
}

function postQualityTotal(post) {
  const quality = post.quality || analyzePostQuality(post);
  const cautionPenalty = quality.cautions?.some((item) => item !== "주의 표현 없음") ? 8 : 0;
  return Math.max(0, quality.hookScore + quality.voiceScore + quality.copyScore - cautionPenalty);
}

async function copyAllQueuePosts() {
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  if (!posts.length) return;

  const text = posts.map((post, index) => `[${index + 1}] ${post.topic}\n${post.text}`).join("\n\n---\n\n");
  await writeClipboardText(text);
  storeFeedbackLog("copy_all", posts[0], text);
  notice.textContent = `전체 결과 ${posts.length}개를 복사했다.`;
}

async function copyBestQueuePost() {
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  if (!posts.length) return;

  const best = bestQueuePost(posts);
  await writeClipboardText(best.post.text);
  storeFeedbackLog("copy_best", best.post, best.post.text);
  notice.textContent = `최고 점수 결과를 복사했다. 종합 ${best.score}점.`;
}

async function copyComparePost(index) {
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  const post = posts[index];
  if (!post) return;

  await writeClipboardText(post.text);
  storeFeedbackLog("copy_compare", post, post.text);
  notice.textContent = "비교표에서 선택한 결과를 복사했다.";
}

async function copyFeedbackPrompt() {
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  if (!posts.length) return;

  const best = bestQueuePost(posts);
  const prompt = buildFeedbackPrompt(best.post, posts);
  await writeClipboardText(prompt);
  storeFeedbackLog("feedback_prompt", best.post, prompt);
  feedbackPromptPreview.textContent = prompt;
  notice.textContent = "스레드에 올릴 피드백 요청 문구를 복사했다.";
}

function buildFeedbackPrompt(post, posts = []) {
  const count = posts.length || 1;
  return [
    "이 앱으로 콘텐츠 초안을 만들어봤는데,",
    `총 ${count}개 결과 중 이 안이 제일 좋아 보입니다.`,
    "",
    post.text,
    "",
    "이 글에서 훅, 말투, 정보 신뢰도 중 뭐가 제일 아쉬운지 댓글로 알려주세요.",
  ].join("\n");
}

function scrollToSavedLibrary() {
  savedLibrary.scrollIntoView({ behavior: "smooth", block: "start" });
  savedLibrary.classList.add("pulse");
  setTimeout(() => savedLibrary.classList.remove("pulse"), 1200);
}

function selectComparisonWinner(index) {
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  if (!posts[index]) return;
  if (!posts[index].winner) {
    toggleQueueFlag(index, "winner");
    return;
  }

  notice.textContent = "이미 반응 좋음으로 표시된 결과다.";
}

function storeFeedbackLog(action, post, text) {
  const log = loadJson(STORAGE.feedback) || [];
  const entry = {
    id: `feedback-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    postId: post?.id || "",
    topic: post?.topic || "",
    mode: post?.mode || contentMode.value,
    text: cleanGeneratedText(text || ""),
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE.feedback, JSON.stringify([entry, ...log].slice(0, 80)));
}

function selectPlainTextForCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.inset = "0 auto auto 0";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);
  const copied = document.execCommand("copy");
  textarea.remove();

  if (!copied) {
    throw new Error("copy command failed");
  }
}

async function copyTextWithFallback(text) {
  const value = String(text || "");
  if (!value.trim()) {
    throw new Error("copy text is empty");
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch (error) {
    console.warn("navigator.clipboard.writeText failed, using fallback copy", error);
  }

  selectPlainTextForCopy(value);
  return true;
}

function markCopyButton(button, state) {
  if (!button) return;
  const originalText = button.dataset.originalText || button.textContent;
  button.dataset.originalText = originalText;
  button.classList.remove("copy-success", "copy-failed");
  if (state === "success") {
    button.classList.add("copy-success");
    button.textContent = "복사됨";
  } else {
    button.classList.add("copy-failed");
    button.textContent = "복사 실패";
  }

  window.setTimeout(() => {
    button.classList.remove("copy-success", "copy-failed");
    button.textContent = originalText;
  }, 1400);
}

async function writeClipboardText(text, options = {}) {
  try {
    await copyTextWithFallback(text);
    markCopyButton(options.button, "success");
    return true;
  } catch (error) {
    markCopyButton(options.button, "failed");
    console.error("Clipboard copy failed", error);
    throw error;
  }
}

function quickJumpTo(target) {
  const node = target === "output" ? document.querySelector(".output-panel") : document.querySelector(".generator-panel");
  node?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function refineQueuePost(index, mode) {
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  const post = posts[index];
  if (!post) return;

  const updatedPost = {
    ...post,
    text: rewritePostText(post, mode),
    hook: mode === "stronger-hook" ? "강한 훅" : post.hook,
    angle: mode === "less-ad" ? "신뢰 보강" : post.angle,
    updatedAt: new Date().toISOString(),
  };
  updatedPost.quality = analyzePostQuality(updatedPost);
  posts[index] = updatedPost;

  localStorage.setItem(STORAGE.queue, JSON.stringify(posts));
  syncArchivePost(updatedPost);
  syncCalendarPost(updatedPost);
  renderQueue(posts);
  renderSavedLibrary();
  renderContentCalendar();
  notice.textContent = `결과를 ${refineLabel(mode)} 다듬었다.`;
}

function rewritePostText(post, mode) {
  if (mode === "shorten") return shortenPostText(post.text);
  if (mode === "stronger-hook") return strengthenPostHook(post);
  if (mode === "less-ad") return softenPromotionalText(post.text);
  return post.text;
}

function shortenPostText(text) {
  const lines = cleanGeneratedText(text).split("\n").map((line) => line.trim()).filter(Boolean);
  const shortened = lines.slice(0, 6).join("\n");
  if (shortened.length <= 420) return shortened;
  return shortened.slice(0, 420).replace(/\s+\S*$/, "").trim();
}

function strengthenPostHook(post) {
  const lines = cleanGeneratedText(post.text).split("\n").map((line) => line.trim()).filter(Boolean);
  const hook = `${post.topic}, 지금 안 잡으면 계속 밀린다`;
  const rest = lines.slice(1, 8);
  return [hook, "", ...rest].join("\n");
}

function softenPromotionalText(text) {
  const softened = cleanGeneratedText(text)
    .replace(/무조건|반드시|100%|백퍼/g, "상황에 따라")
    .replace(/최고|역대급|필수템/g, "검토할 만한 선택지")
    .replace(/안 사면 손해|강추|구매하세요|사야 함/g, "확인해볼 만함")
    .replace(/완벽하게 해결|보장/g, "도움이 될 수 있음");
  const caution = "추천이라도 최종 선택은 예산, 사용 목적, 공식 정보를 다시 확인하고 판단하는 게 좋다.";

  return softened.includes(caution) ? softened : `${softened}\n\n${caution}`;
}

function refineLabel(mode) {
  return {
    shorten: "짧게",
    "stronger-hook": "훅 강하게",
    "less-ad": "덜 광고처럼",
  }[mode] || "다시";
}

function withPostDefaults(post) {
  const now = new Date().toISOString();
  const mode = post.mode || contentMode.value || "x";
  const id = post.id || `${mode}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const basePost = {
    id,
    mode,
    topic: cleanInline(post.topic || "주제"),
    hook: cleanInline(post.hook || contentModeLabels[mode] || "콘텐츠"),
    angle: cleanInline(post.angle || "자동"),
    text: cleanGeneratedText(post.text || ""),
    published: Boolean(post.published),
    winner: Boolean(post.winner),
    createdAt: post.createdAt || now,
    updatedAt: post.updatedAt || now,
  };

  return {
    ...basePost,
    quality: post.quality || analyzePostQuality(basePost),
  };
}

function renderQualityGrid(quality) {
  const fallback = analyzePostQuality({ text: "" });
  const safeQuality = { ...fallback, ...(quality || {}) };
  safeQuality.cautions = Array.isArray(safeQuality.cautions) ? safeQuality.cautions : fallback.cautions;
  safeQuality.cautionStatus = safeQuality.cautionStatus || fallback.cautionStatus;
  const hasCaution = safeQuality.cautions?.some((item) => item !== "주의 표현 없음");

  return `
    <div class="quality-grid" aria-label="콘텐츠 품질 점수">
      <span class="quality-pill">훅 점수 <strong>${safeQuality.hookScore}</strong></span>
      <span class="quality-pill">내 말투 점수 <strong>${safeQuality.voiceScore}</strong></span>
      <span class="quality-pill">복붙 가능 점수 <strong>${safeQuality.copyScore}</strong></span>
      <span class="quality-pill ${hasCaution ? "warn" : "ok"}">주의 표현 ${escapeHtml(safeQuality.cautionStatus)}</span>
    </div>
  `;
}

function saveGeneratedToArchive(posts, source) {
  const archive = loadJson(STORAGE.archive) || [];
  const existingKeys = new Set(archive.map((post) => postKey(post)));
  const next = [...archive];

  for (const post of posts) {
    const item = { ...withPostDefaults(post), source };
    const key = postKey(item);
    if (!existingKeys.has(key)) {
      next.unshift(item);
      existingKeys.add(key);
    }
  }

  localStorage.setItem(STORAGE.archive, JSON.stringify(next.slice(0, 120)));
}

function postKey(post) {
  return `${post.mode}|${post.topic}|${post.text}`;
}

function renderSavedLibrary() {
  const archive = (loadJson(STORAGE.archive) || []).map((post) => withPostDefaults(post));
  const query = cleanInline(savedSearch.value).toLowerCase();
  const filtered = archive.filter((post) => {
    const haystack = `${contentModeLabels[post.mode] || ""} ${post.topic} ${post.hook} ${post.angle} ${post.text}`.toLowerCase();
    return !query || haystack.includes(query);
  });

  savedMeta.textContent = `저장 ${archive.length}개`;

  if (!filtered.length) {
    savedLibrary.innerHTML = '<div class="empty">저장한 글이 아직 없음</div>';
    return;
  }

  savedLibrary.innerHTML = filtered
    .slice(0, 24)
    .map(
      (post) => `
        <article class="saved-item">
          <strong>${escapeHtml(post.topic)}</strong>
          <p>${escapeHtml(contentModeLabels[post.mode] || "콘텐츠")} · ${escapeHtml(post.hook)} · ${escapeHtml(post.angle)}</p>
          <p>${escapeHtml(post.text.slice(0, 140))}${post.text.length > 140 ? "..." : ""}</p>
          <div class="library-actions">
            <button class="copy-button" type="button" data-saved-copy="${escapeHtml(post.id)}">복사</button>
            <button class="flag-button ${post.published ? "active" : ""}" type="button" data-saved-published="${escapeHtml(post.id)}">발행 완료</button>
            <button class="flag-button ${post.winner ? "active" : ""}" type="button" data-saved-winner="${escapeHtml(post.id)}">반응 좋음</button>
          </div>
        </article>
      `,
    )
    .join("");

  document.querySelectorAll("[data-saved-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const post = archive.find((item) => item.id === button.dataset.savedCopy);
      if (!post) return;
      await navigator.clipboard.writeText(post.text);
      button.textContent = "완료";
      setTimeout(() => {
        button.textContent = "복사";
      }, 1100);
    });
  });

  document.querySelectorAll("[data-saved-published]").forEach((button) => {
    button.addEventListener("click", () => toggleSavedFlag(button.dataset.savedPublished, "published"));
  });

  document.querySelectorAll("[data-saved-winner]").forEach((button) => {
    button.addEventListener("click", () => toggleSavedFlag(button.dataset.savedWinner, "winner"));
  });
}

function buildResearchPlan(topicList = splitTopics(topics.value)) {
  const sources = splitSources(sourceLinks.value);
  const mode = contentMode.value;

  return topicList.map((topic, index) =>
    withResearchItemDefaults({
      topic,
      mode,
      officialSources: inferOfficialSources(topic, sources),
      keyEvidence: keyEvidenceForTopic(topic, mode),
      cautions: researchCautionsForTopic(topic, mode),
      contentPoints: contentPointsForTopic(topic, mode, index),
    }),
  );
}

function inferOfficialSources(topic, explicitSources = []) {
  const lower = topic.toLowerCase();
  const inferred = [];

  if (/openai|chatgpt|codex|gpt/.test(lower)) {
    inferred.push("OpenAI 공식 문서 또는 공식 블로그");
  }
  if (/claude|anthropic/.test(lower)) {
    inferred.push("Anthropic 공식 문서 또는 공식 뉴스");
  }
  if (/gemini|google/.test(lower)) {
    inferred.push("Google AI 공식 문서 또는 공식 블로그");
  }
  if (/naver|네이버|블로그|메이트/.test(lower)) {
    inferred.push("네이버 공식 공지, 도움말, 네이버 메이트 안내");
  }
  if (/coupang|쿠팡|파트너스|상품/.test(lower)) {
    inferred.push("쿠팡 파트너스 공식 안내와 상품 상세 페이지");
  }
  if (/x |스레드|threads|쇼츠|youtube|유튜브/.test(lower)) {
    inferred.push("플랫폼 공식 도움말, 크리에이터 정책, 광고/제휴 표시 기준");
  }

  return [
    ...explicitSources,
    ...inferred,
    `공식 사이트 검색: ${topic}`,
    `공식 문서 또는 가격/정책 페이지: ${topic}`,
  ].filter(Boolean).slice(0, 5);
}

function keyEvidenceForTopic(topic, mode) {
  const evidence = [
    `${topic}의 공식 설명, 가격, 정책이 현재도 같은지 확인`,
    "직접 테스트 화면, 사용 전후 비교, 실패한 부분을 기록",
    "최신 업데이트 날짜와 출처 링크를 본문 근처에 표시",
  ];

  if (mode === "product") {
    evidence.push("상품 상세 정보, 성분/스펙, 구매 전 확인 항목을 분리");
  }
  if (mode === "naver-blog") {
    evidence.push("검색자가 실제로 궁금해할 질문을 소제목으로 정리");
  }
  if (mode === "shorts") {
    evidence.push("첫 장면에서 보여줄 화면과 마지막 CTA를 미리 정함");
  }

  return evidence.slice(0, 4);
}

function researchCautionsForTopic(topic, mode) {
  const cautions = [
    "수익, 효과, 순위, 성장률을 보장처럼 쓰지 않기",
    "공식 출처 확인 전 날짜, 가격, 기능을 단정하지 않기",
    "직접 경험이 아닌 내용을 내가 겪은 일처럼 쓰지 않기",
  ];

  if (mode === "product") {
    cautions.push("쿠팡 파트너스 또는 제휴 링크가 있으면 고지 문구 넣기");
  }
  if (mode === "image-prompt") {
    cautions.push("실제 인물, 브랜드, 로고 사칭처럼 보이는 표현 피하기");
  }
  if (/건강|피부|영양|병원|의료/.test(topic)) {
    cautions.push("치료, 완치, 부작용 없음 같은 의학 단정 표현 피하기");
  }

  return cautions.slice(0, 5);
}

function contentPointsForTopic(topic, mode, index) {
  const modePoint = {
    x: "마지막 줄은 경험 질문으로 끝내기",
    shorts: "0-2초 훅, 화면 3개, 마지막 댓글 유도를 분리",
    "naver-blog": "제목 후보, 검색 의도, 직접 경험 자리, 체크리스트 포함",
    product: "맞는 사람, 안 맞는 사람, 구매 전 확인 항목 포함",
    "image-prompt": "장면, 피사체, 조명, 비율, 금지 요소를 분리",
    hook: "손실 회피형과 반대 관점형을 섞기",
    comment: "A/B 선택지형 질문과 경험 공유 질문 섞기",
  };

  return [
    `${topic}을 처음 보는 사람이 겪는 문제를 한 줄로 시작`,
    `${variationLabel(index)} 관점으로 사례 또는 체크리스트를 붙임`,
    modePoint[mode] || "복사해서 바로 쓸 수 있게 짧은 문단으로 정리",
    "한계와 재확인 항목을 넣어 신뢰감 만들기",
  ];
}

function withResearchItemDefaults(item) {
  const now = new Date().toISOString();
  const mode = item.mode || contentMode.value || "x";

  return {
    id: item.id || `research-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    mode,
    topic: cleanInline(item.topic || "주제"),
    officialSources: normalizeTextList(item.officialSources),
    keyEvidence: normalizeTextList(item.keyEvidence),
    cautions: normalizeTextList(item.cautions),
    contentPoints: normalizeTextList(item.contentPoints),
    createdAt: item.createdAt || now,
    updatedAt: item.updatedAt || now,
  };
}

function normalizeTextList(items) {
  return (Array.isArray(items) ? items : [items])
    .map((item) => cleanInline(item || ""))
    .filter(Boolean);
}

function saveResearchBoard() {
  const plan = buildResearchPlan();
  localStorage.setItem(STORAGE.research, JSON.stringify(plan));
  renderResearchBoard(plan);
}

function clearResearchBoard() {
  localStorage.removeItem(STORAGE.research);
  renderResearchBoard([]);
}

function renderResearchBoard(items = loadJson(STORAGE.research) || []) {
  const preparedItems = items.map((item) => withResearchItemDefaults(item));
  researchMeta.textContent = preparedItems.length ? `주제 ${preparedItems.length}개` : "대기 중";

  if (!preparedItems.length) {
    researchBoard.innerHTML = '<div class="empty compact-empty">주제를 넣고 리서치 보드를 만들어줘</div>';
    return;
  }

  researchBoard.innerHTML = preparedItems
    .map(
      (item) => `
        <article class="research-card">
          <div class="research-card-head">
            <strong>${escapeHtml(item.topic)}</strong>
            <span class="pill">${escapeHtml(contentModeLabels[item.mode] || "콘텐츠")}</span>
          </div>
          ${renderResearchSection("공식 출처 후보", item.officialSources)}
          ${renderResearchSection("핵심 근거", item.keyEvidence)}
          ${renderResearchSection("주의 표현", item.cautions, "warn")}
          ${renderResearchSection("글에 넣을 포인트", item.contentPoints)}
        </article>
      `,
    )
    .join("");
}

function renderResearchSection(title, items, tone = "") {
  return `
    <section class="research-section ${tone}">
      <h3>${escapeHtml(title)}</h3>
      <ul>
        ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </section>
  `;
}

function getCalendarItems() {
  return (loadJson(STORAGE.calendar) || []).map((item) => withCalendarDefaults(item));
}

function addPostsToCalendar(posts, source = "저장됨") {
  const currentItems = getCalendarItems();
  const byPostId = new Map(currentItems.map((item) => [item.postId, item]));
  const now = new Date().toISOString();

  posts.map((post) => withPostDefaults(post)).forEach((post) => {
    const existing = byPostId.get(post.id);
    if (existing) {
      byPostId.set(post.id, withCalendarDefaults({
        ...existing,
        post,
        status: statusFromPost(post, existing.status),
        source,
        updatedAt: now,
      }));
      return;
    }

    byPostId.set(post.id, withCalendarDefaults({
      id: `calendar-${post.id}`,
      postId: post.id,
      date: todayDateKey(),
      status: statusFromPost(post),
      source,
      post,
      createdAt: now,
      updatedAt: now,
    }));
  });

  const nextItems = [...byPostId.values()]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 180);

  localStorage.setItem(STORAGE.calendar, JSON.stringify(nextItems));
  renderContentCalendar(nextItems);
}

function withCalendarDefaults(item) {
  const now = new Date().toISOString();
  const post = withPostDefaults(item.post || item);
  const status = calendarStatusLabels[item.status] ? item.status : statusFromPost(post);

  return {
    id: item.id || `calendar-${post.id}`,
    postId: item.postId || post.id,
    date: item.date || todayDateKey(new Date(item.createdAt || now)),
    status,
    source: item.source || "저장됨",
    post,
    createdAt: item.createdAt || post.createdAt || now,
    updatedAt: item.updatedAt || post.updatedAt || now,
  };
}

function statusFromPost(post, fallback = "draft") {
  if (post.winner) return "winner";
  if (post.published) return "published";
  return fallback === "ready" ? "ready" : "draft";
}

function renderContentCalendar(items = getCalendarItems()) {
  const preparedItems = items.map((item) => withCalendarDefaults(item));
  calendarMeta.textContent = `일정 ${preparedItems.length}개`;

  if (!preparedItems.length) {
    contentCalendar.innerHTML = '<div class="empty compact-empty">생성한 글이 날짜별로 여기에 쌓인다</div>';
    return;
  }

  const groups = preparedItems.reduce((grouped, item) => {
    grouped[item.date] = grouped[item.date] || [];
    grouped[item.date].push(item);
    return grouped;
  }, {});

  contentCalendar.innerHTML = Object.entries(groups)
    .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
    .map(
      ([date, dateItems]) => `
        <section class="calendar-day">
          <div class="calendar-day-head">
            <strong>${escapeHtml(date)}</strong>
            <span>${dateItems.length}개</span>
          </div>
          ${dateItems.map(renderCalendarItem).join("")}
        </section>
      `,
    )
    .join("");

  document.querySelectorAll("[data-calendar-status-button]").forEach((button) => {
    button.addEventListener("click", () => {
      updateCalendarStatus(button.dataset.calendarStatusButton, button.dataset.status);
    });
  });
}

function renderCalendarItem(item) {
  return `
    <article class="calendar-item">
      <div class="calendar-item-head">
        <strong>${escapeHtml(item.post.topic)}</strong>
        <span class="pill">${escapeHtml(calendarStatusLabels[item.status])}</span>
      </div>
      <p>${escapeHtml(contentModeLabels[item.post.mode] || "콘텐츠")} · ${escapeHtml(item.source)} 생성 · ${item.post.text.length}자</p>
      <p>${escapeHtml(item.post.text.slice(0, 120))}${item.post.text.length > 120 ? "..." : ""}</p>
      <div class="calendar-status-buttons">
        ${Object.entries(calendarStatusLabels)
          .map(
            ([status, label]) => `
              <button
                class="flag-button ${item.status === status ? "active" : ""}"
                type="button"
                data-calendar-status-button="${escapeHtml(item.id)}"
                data-status="${escapeHtml(status)}"
              >${escapeHtml(label)}</button>
            `,
          )
          .join("")}
      </div>
    </article>
  `;
}

function updateCalendarStatus(id, status) {
  if (!calendarStatusLabels[status]) return;

  const now = new Date().toISOString();
  const nextItems = getCalendarItems().map((item) =>
    item.id === id
      ? {
          ...item,
          status,
          post: applyCalendarStatusToPost(item.post, status),
          updatedAt: now,
        }
      : item,
  );
  const changed = nextItems.find((item) => item.id === id);

  localStorage.setItem(STORAGE.calendar, JSON.stringify(nextItems));
  if (changed) {
    syncArchivePost(changed.post);
    syncQueuePost(changed.post);
  }

  renderContentCalendar(nextItems);
  renderSavedLibrary();
  renderQueue(loadJson(STORAGE.queue) || []);
}

function applyCalendarStatusToPost(post, status) {
  const updatedPost = withPostDefaults(post);
  const isPublished = status === "published" || status === "winner";

  return {
    ...updatedPost,
    published: isPublished,
    winner: status === "winner",
    updatedAt: new Date().toISOString(),
  };
}

function syncCalendarPost(post) {
  const calendarItems = getCalendarItems();
  let changed = false;
  const nextItems = calendarItems.map((item) => {
    if (item.postId !== post.id) return item;
    changed = true;
    return {
      ...item,
      status: statusFromPost(post),
      post: withPostDefaults(post),
      updatedAt: new Date().toISOString(),
    };
  });

  if (!changed) return;
  localStorage.setItem(STORAGE.calendar, JSON.stringify(nextItems));
}

function toggleQueueFlag(index, flag) {
  const posts = (loadJson(STORAGE.queue) || []).map((post) => withPostDefaults(post));
  if (!posts[index]) return;

  posts[index] = {
    ...posts[index],
    [flag]: !posts[index][flag],
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE.queue, JSON.stringify(posts));
  syncArchivePost(posts[index]);
  syncCalendarPost(posts[index]);
  renderQueue(posts);
  renderSavedLibrary();
  renderContentCalendar();
}

function toggleSavedFlag(id, flag) {
  const archive = loadJson(STORAGE.archive) || [];
  const next = archive.map((post) =>
    post.id === id
      ? {
          ...post,
          [flag]: !post[flag],
          updatedAt: new Date().toISOString(),
        }
      : post,
  );
  const changed = next.find((post) => post.id === id);

  localStorage.setItem(STORAGE.archive, JSON.stringify(next));
  if (changed) {
    syncQueuePost(changed);
    syncCalendarPost(withPostDefaults(changed));
  }
  renderSavedLibrary();
  renderQueue(loadJson(STORAGE.queue) || []);
  renderContentCalendar();
}

function syncArchivePost(post) {
  const archive = loadJson(STORAGE.archive) || [];
  const normalized = withPostDefaults(post);
  let found = false;
  const next = archive.map((item) => {
    if (item.id !== normalized.id) return item;
    found = true;
    return { ...item, ...normalized };
  });

  if (!found) {
    next.unshift({ ...normalized, source: "저장됨" });
  }

  localStorage.setItem(STORAGE.archive, JSON.stringify(next.slice(0, 120)));
}

function syncQueuePost(post) {
  const queuePosts = loadJson(STORAGE.queue) || [];
  const next = queuePosts.map((item) => (item.id === post.id ? { ...item, ...post } : item));
  localStorage.setItem(STORAGE.queue, JSON.stringify(next));
}

function buildBackupPayload() {
  const archive = (loadJson(STORAGE.archive) || []).map((post) => withPostDefaults(post));
  const research = (loadJson(STORAGE.research) || []).map((item) => withResearchItemDefaults(item));
  const calendar = getCalendarItems();
  const presets = getVoicePresets();

  return {
    app: "content-automation-workbench",
    file: "content-workbench-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    labels: backupCollectionLabels,
    data: {
      archive,
      research,
      calendar,
      presets,
    },
  };
}

function exportBackupData() {
  const payload = buildBackupPayload();
  const fileName = `content-workbench-backup-${todayDateKey()}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  setBackupMeta(
    `JSON 백업 생성: 저장 글 ${payload.data.archive.length}개, 리서치 ${payload.data.research.length}개, 일정 ${payload.data.calendar.length}개, 프리셋 ${payload.data.presets.length}개`,
  );
}

async function importBackupData(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const payload = JSON.parse(await file.text());
    const counts = restoreBackupPayload(payload);
    setBackupMeta(
      `JSON 가져오기 완료: 저장 글 ${counts.archive}개, 리서치 ${counts.research}개, 일정 ${counts.calendar}개, 프리셋 ${counts.presets}개`,
    );
  } catch (error) {
    setBackupMeta(`JSON 가져오기 실패: ${error.message}`, "warn");
  } finally {
    importFile.value = "";
  }
}

function restoreBackupPayload(payload) {
  const data = payload?.data || payload;
  if (!data || typeof data !== "object") {
    throw new Error("백업 데이터 형식이 맞지 않음");
  }

  const archive = normalizeBackupArray(data.archive).map((post) => withPostDefaults(post));
  const research = normalizeBackupArray(data.research).map((item) => withResearchItemDefaults(item));
  const calendar = normalizeBackupArray(data.calendar).map((item) => withCalendarDefaults(item));
  const presets = normalizeBackupArray(data.presets).map((preset, index) => ({
    id: cleanInline(preset.id || `preset-import-${Date.now()}-${index}`),
    name: cleanInline(preset.name || `가져온 프리셋 ${index + 1}`),
    samples: String(preset.samples || ""),
    positioning: String(preset.positioning || ""),
    strictness: String(preset.strictness || "2"),
    profile: preset.profile || null,
    createdAt: preset.createdAt || new Date().toISOString(),
  }));

  localStorage.setItem(STORAGE.archive, JSON.stringify(archive.slice(0, 120)));
  localStorage.setItem(STORAGE.research, JSON.stringify(research.slice(0, 80)));
  localStorage.setItem(STORAGE.calendar, JSON.stringify(calendar.slice(0, 180)));
  localStorage.setItem(STORAGE.presets, JSON.stringify(presets.slice(0, 20)));

  renderPresetOptions();
  renderSavedLibrary();
  renderResearchBoard(research);
  renderContentCalendar(calendar);
  renderQueue(loadJson(STORAGE.queue) || []);

  return {
    archive: archive.length,
    research: research.length,
    calendar: calendar.length,
    presets: presets.length,
  };
}

function normalizeBackupArray(value) {
  return Array.isArray(value) ? value : [];
}

function applySampleData() {
  voiceSamples.value = sampleData.samples;
  topics.value = sampleData.topics;
  sourceLinks.value = sampleData.sources;
  blogContext.value = sampleData.context;
  positioning.value = sampleData.positioning;
  contentMode.value = "x";
  dailyCount.value = "2";
  hookMode.value = "auto";
  angleMode.value = "auto";
  outputStyle.value = "short";
  strictness.value = "2";
  generationMode.value = "local";

  saveAll();
  updateCounts();
  renderProfile(analyzeVoice());
  updateModeCopy();
  updateGenerationSafety();
  updateAiLimitStatus();
  setBackupMeta("예시 데이터 채움: 예시 말투 샘플, 예시 주제, 예시 출처가 입력됐다");
}

function setBackupMeta(message, tone = "") {
  backupMeta.textContent = message;
  backupMeta.classList.toggle("warn-text", tone === "warn");
}

async function copyPrompt() {
  saveAll();
  const prompt = buildContentPrompt();
  await navigator.clipboard.writeText(prompt);
  promptButton.textContent = "복사 완료";
  setTimeout(() => {
    updateModeCopy();
  }, 1200);
}

function saveAll() {
  localStorage.setItem(STORAGE.samples, voiceSamples.value);
  localStorage.setItem(STORAGE.topics, topics.value);
  localStorage.setItem(STORAGE.contentMode, contentMode.value);
  localStorage.setItem(STORAGE.sourceLinks, sourceLinks.value);
  localStorage.setItem(STORAGE.blogContext, blogContext.value);
  localStorage.setItem(STORAGE.positioning, positioning.value);
  localStorage.setItem(STORAGE.dailyCount, dailyCount.value);
  localStorage.setItem(STORAGE.hookMode, hookMode.value);
  localStorage.setItem(STORAGE.angleMode, angleMode.value);
  localStorage.setItem(STORAGE.outputStyle, outputStyle.value);
  localStorage.setItem(STORAGE.strictness, strictness.value);
  localStorage.setItem(STORAGE.generationMode, generationMode.value);
}

function updateCounts() {
  sampleCount.textContent = `샘플 ${splitSamples(voiceSamples.value).length}개`;
  topicCount.textContent = `${currentModeLabel()} 주제 ${splitTopics(topics.value).length}개`;
}

function setBusy(isBusy) {
  generateButton.disabled = isBusy;
  if (isBusy) {
    generateButton.textContent = "생성 중";
    return;
  }
  updateModeCopy();
}

function updateModeCopy() {
  const label = currentModeLabel();
  generateButton.textContent = `${label} 생성`;
  promptButton.textContent = `${label} 프롬프트 복사`;
}

function loadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getVoicePresets() {
  return loadJson(STORAGE.presets) || [];
}

function renderPresetOptions() {
  const presets = getVoicePresets();

  if (!presets.length) {
    presetSelect.innerHTML = '<option value="">저장된 프리셋 없음</option>';
    return;
  }

  presetSelect.innerHTML = presets
    .map((preset) => `<option value="${escapeHtml(preset.id)}">${escapeHtml(preset.name)}</option>`)
    .join("");
}

function saveVoicePreset() {
  const name = cleanInline(presetName.value) || `${currentModeLabel()} 프리셋`;
  const presets = getVoicePresets();
  const profile = loadJson(STORAGE.profile) || analyzeVoice();
  const preset = {
    id: `preset-${Date.now()}`,
    name,
    samples: voiceSamples.value,
    positioning: positioning.value,
    strictness: strictness.value,
    profile,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE.presets, JSON.stringify([preset, ...presets].slice(0, 20)));
  presetName.value = "";
  renderPresetOptions();
  presetSelect.value = preset.id;
}

function loadVoicePreset() {
  const preset = getVoicePresets().find((item) => item.id === presetSelect.value);
  if (!preset) return;

  voiceSamples.value = preset.samples || "";
  positioning.value = preset.positioning || "";
  strictness.value = preset.strictness || "2";
  if (preset.profile) localStorage.setItem(STORAGE.profile, JSON.stringify(preset.profile));
  renderProfile(preset.profile || null);
  updateCounts();
  saveAll();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function reset() {
  Object.values(STORAGE).forEach((key) => localStorage.removeItem(key));
  voiceSamples.value = "";
  topics.value = "";
  contentMode.value = "x";
  sourceLinks.value = "";
  blogContext.value = "";
  positioning.value = "";
  presetName.value = "";
  savedSearch.value = "";
  dailyCount.value = "2";
  hookMode.value = "auto";
  angleMode.value = "auto";
  outputStyle.value = "short";
  strictness.value = "2";
  generationMode.value = "local";
  if (newsAccessCode) newsAccessCode.value = "";
  if (imageAssetMode) imageAssetMode.value = "prompts";
  if (audienceMode) audienceMode.value = "subscriber";
  if (categorySelect) categorySelect.value = "ai-news";
  if (seedTopicInput) seedTopicInput.value = "";
  localStorage.removeItem(STORAGE.seedText);
  getSimpleClientId();
  simpleUsageState = {
    userDailyAiLimit: 3,
    serverDailyAiLimit: 20,
    userRemaining: null,
    globalRemaining: null,
  };
  simpleNewsItems = [];
  selectedNewsItem = null;
  simpleBlogPackage = null;
  usedTopicKeys = new Set();
  updateCounts();
  renderPresetOptions();
  renderTopicCards([]);
  renderSelectedTopic();
  renderBlogPackageResult(null);
  applyAudienceMode();
  renderUsageStatus();
  updateSimpleWorkflowButtons();
  renderProfile(null);
  renderQueue([]);
  renderSavedLibrary();
  renderResearchBoard([]);
  renderContentCalendar([]);
  setBackupMeta("대기 중");
  updateModeCopy();
  updateGenerationSafety();
  updateAiLimitStatus();
}

[voiceSamples, topics, sourceLinks, blogContext].forEach((field) => {
  field.addEventListener("input", () => {
    updateCounts();
    saveAll();
    updateGenerationSafety();
  });
});

savedSearch.addEventListener("input", renderSavedLibrary);

[positioning, contentMode, dailyCount, hookMode, angleMode, outputStyle, strictness, generationMode].forEach((field) => {
  field.addEventListener("input", saveAll);
  field.addEventListener("change", () => {
    saveAll();
    updateCounts();
    updateModeCopy();
    updateGenerationSafety();
  });
});

analyzeButton.addEventListener("click", () => {
  saveAll();
  analyzeVoice();
});
fetchTopicsButton?.addEventListener("click", fetchTodayTopics);
fetchNewsButton?.addEventListener("click", fetchTodayAiNews);
seedTopicInput?.addEventListener("input", () => {
  localStorage.setItem(STORAGE.seedText, getSeedText());
  simpleBlogPackage = null;
  localStorage.removeItem(STORAGE.simpleBlogPackage);
  renderBlogPackageResult(null);
  updateSimpleWorkflowButtons();
  setNewsStatus("입력이 바뀌어서 이전 생성 결과를 비웠다. 만들 글을 선택한 뒤 하나씩 생성하세요.");
});
targetChannelSelect?.addEventListener("change", () => {
  updateSimpleWorkflowButtons();
  setNewsStatus(`${targetChannelLabel()}을 선택했습니다. 생성 버튼을 누르면 이 글만 만듭니다.`);
});
categorySelect?.addEventListener("change", () => {
  localStorage.setItem(STORAGE.categoryId, categorySelect.value);
  simpleNewsItems = [];
  selectedNewsItem = null;
  simpleBlogPackage = null;
  localStorage.removeItem(STORAGE.aiNews);
  localStorage.removeItem(STORAGE.selectedNews);
  localStorage.removeItem(STORAGE.simpleBlogPackage);
  renderTopicCards([]);
  renderSelectedTopic();
  renderBlogPackageResult(null);
  updateSimpleWorkflowButtons();
  setNewsStatus("카테고리를 바꿨다. 오늘 주제 10개 추천을 눌러 새 주제를 받아오면 된다.");
});
generateBlogPackageButton?.addEventListener("click", generateContentExpansionPackage);
copyTitleButton?.addEventListener("click", () => copySimpleTitle(copyTitleButton));
copyCleanBlogButton?.addEventListener("click", () => copyNaverCleanPost(copyCleanBlogButton));
blogPackageResult?.addEventListener("click", (event) => {
  const copyButton = event.target.closest("[data-action]");
  if (!copyButton) return;
  const action = copyButton.dataset.action;
  if (action === "copy-threads") copyThreadsPost(copyButton);
  if (action === "copy-google") copyGoogleArticle(copyButton);
  if (action === "copy-blog-post") copyBlogPost(copyButton);
  if (action === "copy-source-guide") copySourceCaptureGuide(copyButton);
  if (action === "copy-clean-blog") copyNaverCleanPost(copyButton);
});
copyBodyButton?.addEventListener("click", () => copySimpleBody(copyBodyButton));
copyThreadsButton?.addEventListener("click", () => copyThreadsPost(copyThreadsButton));
copyGoogleButton?.addEventListener("click", () => copyGoogleArticle(copyGoogleButton));
copyBlogPostButton?.addEventListener("click", () => copyBlogPost(copyBlogPostButton));
copySourceGuideButton?.addEventListener("click", () => copySourceCaptureGuide(copySourceGuideButton));
copyImageSlotsButton?.addEventListener("click", copySimpleImageSlots);
copyBlogPackageButton?.addEventListener("click", () => copySimpleBlogPackage(copyBlogPackageButton));
generateImagesButton?.addEventListener("click", generateBlogImages);
downloadBlogPackageButton?.addEventListener("click", downloadBlogPackage);
copyImagePromptsButton?.addEventListener("click", copySimpleImagePrompts);
runDiagnosticsButton?.addEventListener("click", runDeploymentDiagnostics);
audienceMode?.addEventListener("change", applyAudienceMode);
imageAssetMode?.addEventListener("change", () => {
  localStorage.setItem(STORAGE.imageAssetMode, imageAssetMode.value);
});
newsAccessCode?.addEventListener("input", () => syncAccessCode(newsAccessCode, aiAccessCode));
aiAccessCode.addEventListener("input", () => {
  if (newsAccessCode) syncAccessCode(aiAccessCode, newsAccessCode);
});
generateButton.addEventListener("click", generateQueue);
promptButton.addEventListener("click", copyPrompt);
resetButton.addEventListener("click", reset);
savePresetButton.addEventListener("click", saveVoicePreset);
loadPresetButton.addEventListener("click", loadVoicePreset);
researchButton.addEventListener("click", saveResearchBoard);
clearResearchButton.addEventListener("click", clearResearchBoard);
sampleDataButton.addEventListener("click", applySampleData);
templateButtons.forEach((button) => {
  button.addEventListener("click", () => applyTemplatePreset(button.dataset.template));
});
quickJumpButtons.forEach((button) => {
  button.addEventListener("click", () => quickJumpTo(button.dataset.quickJump));
});
startWorkbenchButton.addEventListener("click", scrollToWorkbench);
copyAllButton.addEventListener("click", copyAllQueuePosts);
copyBestButton.addEventListener("click", copyBestQueuePost);
showCompareButton.addEventListener("click", () => {
  comparisonPanel.classList.toggle("collapsed");
  showCompareButton.textContent = comparisonPanel.classList.contains("collapsed") ? "비교 보기" : "비교 닫기";
});
viewSavedButton.addEventListener("click", scrollToSavedLibrary);
feedbackPromptButton.addEventListener("click", copyFeedbackPrompt);
copyBlogPackButton.addEventListener("click", copyNaverBlogPack);
exportDataButton.addEventListener("click", exportBackupData);
importDataButton.addEventListener("click", () => importFile.click());
importFile.addEventListener("change", importBackupData);

init();
