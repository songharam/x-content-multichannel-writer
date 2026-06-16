const fs = require("node:fs");
const path = require("node:path");

const OPENAI_NEWS_TIMEOUT_MS = 7500;
const OPENAI_BLOG_TIMEOUT_MS = 20000;
const OPENAI_IMAGE_TIMEOUT_MS = 30000;
const DEFAULT_SERVER_DAILY_AI_LIMIT = 20;
const DEFAULT_USER_DAILY_AI_LIMIT = 3;
const defaultUsageStore = new Map();
const OFFICIAL_SOURCE_DOMAINS = [
  "openai.com",
  "anthropic.com",
  "deepmind.google",
  "ai.google.dev",
  "blog.google",
  "microsoft.com",
  "blogs.microsoft.com",
  "nvidia.com",
  "blogs.nvidia.com",
  "meta.ai",
  "ai.meta.com",
  "github.blog",
];
const REPUTABLE_SOURCE_DOMAINS = [
  "theverge.com",
  "techcrunch.com",
  "wired.com",
  "venturebeat.com",
  "reuters.com",
  "bloomberg.com",
  "forbes.com",
];
const BLOG_TOPIC_CATEGORIES = [
  {
    id: "ai-news",
    name: "AI 뉴스",
    prompt: "OpenAI, Anthropic, Google, Meta, Microsoft, NVIDIA 등 오늘 AI 업계에서 블로그 소재로 좋은 핵심 뉴스",
  },
  {
    id: "ai-money",
    name: "돈 되는 AI 활용",
    prompt: "개인, 프리랜서, 1인 사업자가 AI로 시간을 줄이거나 수익 기회를 찾을 수 있는 실전 주제",
  },
  {
    id: "youtube-shorts",
    name: "유튜브/쇼츠",
    prompt: "유튜브, 쇼츠, 릴스 제작자가 바로 적용할 수 있는 편집, 자막, 썸네일, 알고리즘 주제",
  },
  {
    id: "naver-blog",
    name: "네이버 블로그",
    prompt: "네이버 블로그 글쓰기, 검색 의도, 인용 가능성, 제목, 본문 구성, 발행 전 체크 주제",
  },
  {
    id: "productivity",
    name: "생산성 자동화",
    prompt: "업무 자동화, 반복 작업 절감, 노코드, 에이전트, 개인 생산성 도구 관련 주제",
  },
  {
    id: "side-hustle",
    name: "부업/창업",
    prompt: "초보자가 작게 시작할 수 있는 부업, 1인 창업, 디지털 상품, 서비스 아이디어 주제",
  },
  {
    id: "app-ideas",
    name: "앱/웹서비스 아이디어",
    prompt: "가볍게 만들 수 있고 구독자에게 도움이 되는 AI 앱, 웹앱, 도구 아이디어 주제",
  },
  {
    id: "marketing",
    name: "마케팅/브랜딩",
    prompt: "개인 브랜드, 스레드 운영, 블로그 노출, 콘텐츠 퍼널, 후킹, 댓글 유도 관련 주제",
  },
  {
    id: "creator-tools",
    name: "크리에이터 도구",
    prompt: "콘텐츠 제작자가 쓰기 좋은 AI 도구, 영상 도구, 글쓰기 도구, 디자인 도구 주제",
  },
  {
    id: "trend-analysis",
    name: "트렌드 분석",
    prompt: "오늘 사람들이 관심 갖는 기술, 콘텐츠, 소비, 플랫폼 변화와 블로그로 풀기 좋은 트렌드 주제",
  },
];
const BLOG_CATEGORY_PREFIX_PATTERN =
  /^(AI\s*뉴스|돈\s*되는\s*AI\s*활용|유튜브\/쇼츠|네이버\s*블로그|생산성\s*자동화|부업\/창업|앱\/웹서비스\s*아이디어|마케팅\/브랜딩|크리에이터\s*도구|트렌드\s*분석)\s*[:：]\s*/;
const POPULAR_NAVER_BLOG_PATTERN = [
  "첫 3문장 안에 왜 지금 읽어야 하는지와 독자 이득을 바로 말한다.",
  "상단에 핵심 답을 먼저 주고, 이후 이유와 실제 활용 장면을 문단형 소제목으로 풀어낸다.",
  "본문 중간에는 목록 대신 사례형 문단을 넣어 독자가 자연스럽게 읽게 만든다.",
  "검색자가 묻는 질문도 별도 체크리스트가 아니라 본문 문단 안에서 답한다.",
  "과장된 단정 대신 직접 확인한 기준, 실제 적용 팁, 개인 의견을 넣어 체류 시간을 만든다.",
];
const DEFAULT_BLOG_SAFETY_NOTES = [
  "발행 전 공식 출처와 날짜를 직접 한 번 더 확인한다.",
  "검색 노출, 인용, 수익, 조회수 보장 표현은 쓰지 않는다.",
  "본문에는 직접 확인한 화면, 사용 경험, 구독자에게 해줄 조언을 자연스럽게 3~5문장 추가한다.",
  "제목은 강하게 쓰되 본문에서는 확인된 내용과 추정 내용을 분리한다.",
];
const HYPE_TERMS = [
  "guaranteed",
  "guarantee",
  "replaces all",
  "everyone must",
  "100%",
  "완벽",
  "무조건",
  "확정",
  "대체한다",
  "필수",
  "수익 보장",
  "성공 보장",
];

function loadEnvFile(root = process.cwd()) {
  const envPath = path.join(root, ".env");

  if (!fs.existsSync(envPath)) return false;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;

    if (Object.hasOwn(process.env, key)) continue;

    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }

  return true;
}

function getConfig() {
  const serverDailyAiLimit = Number(process.env.CONTENT_DAILY_AI_LIMIT || process.env.AI_DAILY_LIMIT || DEFAULT_SERVER_DAILY_AI_LIMIT);
  const userDailyAiLimit = Number(process.env.CONTENT_USER_DAILY_AI_LIMIT || process.env.AI_USER_DAILY_LIMIT || DEFAULT_USER_DAILY_AI_LIMIT);

  return {
    port: Number(process.env.PORT || 5177),
    model: process.env.OPENAI_MODEL || "gpt-5",
    imageModel: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
    openaiApiKey: process.env.OPENAI_API_KEY || "",
    contentAdminCode: process.env.CONTENT_ADMIN_CODE || process.env.AI_ADMIN_CODE || "",
    serverDailyAiLimit: Number.isFinite(serverDailyAiLimit) ? serverDailyAiLimit : DEFAULT_SERVER_DAILY_AI_LIMIT,
    userDailyAiLimit: Number.isFinite(userDailyAiLimit) ? userDailyAiLimit : DEFAULT_USER_DAILY_AI_LIMIT,
  };
}

function createHealthResult(config = getConfig()) {
  return jsonResult(200, {
    ready: Boolean(config.openaiApiKey),
    model: config.model,
    protected: Boolean(config.openaiApiKey && config.contentAdminCode),
    requiresAdminCode: Boolean(config.openaiApiKey),
    serverDailyAiLimit: Number(config.serverDailyAiLimit || 0),
    userDailyAiLimit: Number(config.userDailyAiLimit || 0),
    publicMode: "subscriber-safe",
    status:
      !config.openaiApiKey
        ? "sample"
        : config.contentAdminCode
          ? "ready"
          : "admin-code-required",
  });
}

function normalizeAudienceMode(value) {
  const mode = String(value || "admin").trim().toLowerCase();
  return ["subscriber", "public", "reader", "demo"].includes(mode) ? "subscriber" : "admin";
}

function isSubscriberMode(payload = {}) {
  return normalizeAudienceMode(payload.audienceMode || payload.accessMode || payload.viewerMode) === "subscriber";
}

function normalizeClientId(value) {
  const text = String(value || "").trim();
  if (!text) return "anonymous";
  return text.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80) || "anonymous";
}

async function createGenerateResult(payload, options = {}) {
  const config = options.config || getConfig();
  const fetchImpl = options.fetchImpl || fetch;

  if (!config.openaiApiKey) {
    return jsonResult(200, { posts: [] });
  }

  const prompt = String(payload?.prompt || "").trim();

  if (!prompt) {
    return textResult(400, "Prompt is required");
  }

  const accessResult = validateGenerateAccess(payload, config);
  if (!accessResult.ok) {
    return textResult(accessResult.statusCode, accessResult.message);
  }

  const usageResult = consumeServerAiUsage(payload, config, options, 1);
  if (!usageResult.ok) {
    return textResult(usageResult.statusCode, usageResult.message);
  }

  const openaiResponse = await fetchImpl("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      input: prompt,
      max_output_tokens: 2200,
    }),
  });

  const body = await openaiResponse.text();

  if (!openaiResponse.ok) {
    return textResult(openaiResponse.status, body);
  }

  const data = JSON.parse(body);
  const text = extractResponseText(data);
  const parsed = parseJsonText(text);
  const posts = Array.isArray(parsed) ? parsed : parsed.posts;

  return jsonResult(200, {
    posts: Array.isArray(posts) ? posts : [],
    model: config.model,
  });
}

async function createNewsResult(payload = {}, options = {}) {
  const config = options.config || getConfig();
  const fetchImpl = options.fetchImpl || fetch;
  const today = dateKey(payload.date ? new Date(payload.date) : new Date());

  if (!config.openaiApiKey) {
    return jsonResult(200, {
      mode: "sample",
      generatedAt: today,
      news: sampleAiNewsItems(today),
    });
  }

  if (isSubscriberMode(payload)) {
    return jsonResult(200, {
      mode: "sample",
      audienceMode: "subscriber",
      generatedAt: today,
      fallbackReason: "구독자 체험 모드는 API 비용 보호를 위해 샘플 뉴스로 동작합니다. 관리자는 관리자 모드에서 실시간 검색을 실행할 수 있습니다.",
      news: sampleAiNewsItems(today),
    });
  }

  const accessResult = validateGenerateAccess(payload, config);
  if (!accessResult.ok) {
    return textResult(accessResult.statusCode, accessResult.message);
  }

  const usageResult = consumeServerAiUsage(payload, config, options, 1);
  if (!usageResult.ok) {
    return textResult(usageResult.statusCode, usageResult.message);
  }

  let openaiResponse;

  try {
    openaiResponse = await fetchWithTimeout(
      fetchImpl,
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          reasoning: { effort: "low" },
          tools: [{ type: "web_search" }],
          tool_choice: "auto",
          input: buildNewsPrompt(today),
          max_output_tokens: 1300,
        }),
      },
      OPENAI_NEWS_TIMEOUT_MS,
    );
  } catch (error) {
    return jsonResult(200, {
      mode: "fallback",
      generatedAt: today,
      fallbackReason: `실시간 AI 뉴스 검색이 너무 오래 걸려 예시 카드로 전환했다: ${error.message}`,
      news: sampleAiNewsItems(today),
    });
  }

  const body = await openaiResponse.text();

  if (!openaiResponse.ok) {
    return textResult(openaiResponse.status, body);
  }

  const data = JSON.parse(body);
  const parsed = parseJsonText(extractResponseText(data));
  const news = normalizeNewsItems(parsed.news || parsed.items || parsed, today);

  if (!news.length) {
    return textResult(502, "OpenAI did not return usable AI news items");
  }

  return jsonResult(200, {
    mode: "live",
    generatedAt: today,
    news,
    model: config.model,
    usage: usageResult,
  });
}

async function createTopicIdeasResult(payload = {}, options = {}) {
  const config = options.config || getConfig();
  const fetchImpl = options.fetchImpl || fetch;
  const today = dateKey(payload.date ? new Date(payload.date) : new Date());
  const category = findBlogTopicCategory(payload.categoryId || payload.category || "ai-news");

  if (!config.openaiApiKey) {
    return jsonResult(200, {
      mode: "sample",
      generatedAt: today,
      category,
      topics: sampleTopicIdeas(category, today),
      userDailyAiLimit: config.userDailyAiLimit,
      serverDailyAiLimit: config.serverDailyAiLimit,
    });
  }

  const usageResult = consumeServerAiUsage(payload, config, options, 1);
  if (!usageResult.ok) {
    return jsonResult(200, {
      mode: "limit-fallback",
      generatedAt: today,
      category,
      fallbackReason:
        usageResult.scope === "user"
          ? "오늘 내 브라우저 AI 생성 3회를 모두 사용해 샘플 주제로 전환했다."
          : "오늘 서버 전체 AI 생성 한도를 모두 사용해 샘플 주제로 전환했다.",
      topics: sampleTopicIdeas(category, today),
      usage: usagePayloadFromLimitResult(usageResult),
      userDailyAiLimit: config.userDailyAiLimit,
      serverDailyAiLimit: config.serverDailyAiLimit,
    });
  }

  let openaiResponse;

  try {
    openaiResponse = await fetchWithTimeout(
      fetchImpl,
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          reasoning: { effort: "low" },
          tools: [{ type: "web_search" }],
          tool_choice: "auto",
          input: buildTopicIdeasPrompt(category, today),
          max_output_tokens: 1800,
        }),
      },
      OPENAI_NEWS_TIMEOUT_MS,
    );
  } catch (error) {
    return jsonResult(200, {
      mode: "fallback",
      generatedAt: today,
      category,
      fallbackReason: `오늘 주제 추천이 너무 오래 걸려 샘플 주제로 전환했다: ${error.message}`,
      topics: sampleTopicIdeas(category, today),
      usage: usageResult,
      userDailyAiLimit: config.userDailyAiLimit,
      serverDailyAiLimit: config.serverDailyAiLimit,
    });
  }

  const body = await openaiResponse.text();

  if (!openaiResponse.ok) {
    return jsonResult(200, {
      mode: "fallback",
      generatedAt: today,
      category,
      fallbackReason: "OpenAI 주제 추천 응답이 실패해 샘플 주제로 전환했다.",
      topics: sampleTopicIdeas(category, today),
      usage: usageResult,
      userDailyAiLimit: config.userDailyAiLimit,
      serverDailyAiLimit: config.serverDailyAiLimit,
    });
  }

  const data = JSON.parse(body);
  const parsed = parseJsonText(extractResponseText(data));
  const topics = normalizeTopicIdeas(parsed.topics || parsed.items || parsed, category, today);

  return jsonResult(200, {
    mode: topics.length ? "live" : "fallback",
    generatedAt: today,
    category,
    fallbackReason: topics.length ? "" : "OpenAI 응답에서 주제 10개를 찾지 못해 샘플 주제로 전환했다.",
    topics: topics.length ? topics : sampleTopicIdeas(category, today),
    usage: usageResult,
    userDailyAiLimit: config.userDailyAiLimit,
    serverDailyAiLimit: config.serverDailyAiLimit,
  });
}

async function createBlogPackageResult(payload = {}, options = {}) {
  const config = options.config || getConfig();
  const fetchImpl = options.fetchImpl || fetch;
  const seedText = normalizeContentSeedText(payload.seedText || payload.xTopic || payload.xPostTopic || payload.sourceText || payload.memo);

  if (seedText) {
    return createContentExpansionPackageResult(seedText, payload, { ...options, config, fetchImpl });
  }

  const topicMode = Boolean(payload.topicIdea || payload.topic);
  const newsItem = topicMode
    ? newsItemFromTopicIdea(payload.topicIdea || payload.topic, payload.categoryId || payload.category, payload.date)
    : normalizeNewsItem(payload.newsItem || payload.item || {}, 0);

  if (!newsItem.title || !newsItem.sourceUrl) {
    return textResult(400, "A selected topic or news item with title is required");
  }

  if (!config.openaiApiKey) {
    return jsonResult(200, {
      mode: "local",
      package: buildLocalBlogPackage(newsItem, { includeImages: !topicMode }),
    });
  }

  if (!topicMode && isSubscriberMode(payload)) {
    return jsonResult(200, {
      mode: "local",
      audienceMode: "subscriber",
      fallbackReason: "구독자 체험 모드는 API 비용 보호를 위해 로컬 블로그 패키지로 동작합니다. 관리자는 관리자 모드에서 AI 생성 결과를 만들 수 있습니다.",
      package: buildLocalBlogPackage(newsItem),
    });
  }

  if (!topicMode) {
    const accessResult = validateGenerateAccess(payload, config);
    if (!accessResult.ok) {
      return textResult(accessResult.statusCode, accessResult.message);
    }
  }

  const usageResult = consumeServerAiUsage(payload, config, options, 1);
  if (!usageResult.ok) {
    return jsonResult(200, {
      mode: "limit-fallback",
      fallbackReason:
        usageResult.scope === "user"
          ? "오늘 내 브라우저 AI 생성 3회를 모두 사용해 샘플 블로그 글로 전환했다."
          : "오늘 서버 전체 AI 생성 한도를 모두 사용해 샘플 블로그 글로 전환했다.",
      package: buildLocalBlogPackage(newsItem, { includeImages: !topicMode }),
      usage: usagePayloadFromLimitResult(usageResult),
    });
  }

  let openaiResponse;

  try {
    openaiResponse = await fetchWithTimeout(
      fetchImpl,
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          reasoning: { effort: "low" },
          input: buildBlogPackagePrompt(newsItem, { includeImages: !topicMode, topicMode }),
          max_output_tokens: 5200,
        }),
      },
      OPENAI_BLOG_TIMEOUT_MS,
    );
  } catch (error) {
    return jsonResult(200, {
      mode: "fallback",
      fallbackReason: `OpenAI 블로그 패키지 생성이 너무 오래 걸려 로컬 패키지로 전환했다: ${error.message}`,
      package: buildLocalBlogPackage(newsItem, { includeImages: !topicMode }),
      usage: usageResult,
    });
  }

  const body = await openaiResponse.text();

  if (!openaiResponse.ok) {
    return textResult(openaiResponse.status, body);
  }

  const data = JSON.parse(body);
  const parsed = parseJsonText(extractResponseText(data));
  const blogPackage = normalizeBlogPackage(parsed.package || parsed, newsItem, { includeImages: !topicMode });

  return jsonResult(200, {
    mode: "live",
    package: blogPackage,
    model: config.model,
    usage: usageResult,
  });
}

async function createContentExpansionPackageResult(seedText, payload = {}, options = {}) {
  const config = options.config || getConfig();
  const fetchImpl = options.fetchImpl || fetch;

  if (!config.openaiApiKey) {
    return jsonResult(200, {
      mode: "local",
      package: buildLocalContentExpansionPackage(seedText),
      userDailyAiLimit: config.userDailyAiLimit,
      serverDailyAiLimit: config.serverDailyAiLimit,
    });
  }

  const usageResult = consumeServerAiUsage(payload, config, options, 1);
  if (!usageResult.ok) {
    return jsonResult(200, {
      mode: "limit-fallback",
      fallbackReason:
        usageResult.scope === "user"
          ? "오늘 이 브라우저의 AI 생성 3회를 모두 사용해 로컬 3채널 원고로 전환합니다."
          : "오늘 서버 전체 AI 생성 한도를 모두 사용해 로컬 3채널 원고로 전환합니다.",
      package: buildLocalContentExpansionPackage(seedText),
      usage: usagePayloadFromLimitResult(usageResult),
    });
  }

  let openaiResponse;

  try {
    openaiResponse = await fetchWithTimeout(
      fetchImpl,
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          reasoning: { effort: "low" },
          input: buildContentExpansionPrompt(seedText),
          max_output_tokens: 6500,
        }),
      },
      OPENAI_BLOG_TIMEOUT_MS,
    );
  } catch (error) {
    return jsonResult(200, {
      mode: "fallback",
      fallbackReason: `OpenAI 생성이 너무 오래 걸려 로컬 3채널 원고로 전환합니다: ${error.message}`,
      package: buildLocalContentExpansionPackage(seedText),
      usage: usageResult,
    });
  }

  const body = await openaiResponse.text();

  if (!openaiResponse.ok) {
    const failureReason = summarizeOpenAiError(body);
    return jsonResult(200, {
      mode: "fallback",
      fallbackReason: `OpenAI 응답이 실패해 로컬 3채널 원고로 전환합니다.${failureReason ? ` (${failureReason})` : ""}`,
      package: buildLocalContentExpansionPackage(seedText),
      usage: usageResult,
    });
  }

  const data = JSON.parse(body);
  const parsed = parseJsonText(extractResponseText(data));
  const contentPackage = normalizeContentExpansionPackage(parsed.package || parsed, seedText);

  return jsonResult(200, {
    mode: "live",
    package: contentPackage,
    model: config.model,
    usage: usageResult,
  });
}

async function createImageAssetsResult(payload = {}, options = {}) {
  const config = options.config || getConfig();
  const fetchImpl = options.fetchImpl || fetch;
  const newsItem = normalizeNewsItem(payload.newsItem || payload.item || {}, 0);

  if (!newsItem.title || !newsItem.sourceUrl) {
    return textResult(400, "A selected news item with title and sourceUrl is required");
  }

  const blogPackage = normalizeImageAssetBlogPackage(payload.blogPackage || payload.package, newsItem);
  const assetPlan = buildImageAssetPlan(blogPackage, newsItem);
  const imageMode = normalizeImageMode(payload.imageMode || payload.mode || payload.assetMode);
  const selectedAssetPlan = imageMode === "thumbnail" ? assetPlan.slice(0, 1) : assetPlan;

  if (isSubscriberMode(payload) || imageMode === "prompts") {
    return jsonResult(200, {
      mode: "prompt-only",
      assets: assetPlan,
      fallbackReason: isSubscriberMode(payload)
        ? "구독자 체험 모드는 이미지 API 비용 보호를 위해 프롬프트만 반환합니다."
        : "Image generation was skipped by request, so only prompts are returned.",
    });
  }

  if (!config.openaiApiKey) {
    return jsonResult(200, {
      mode: "prompt-fallback",
      assets: selectedAssetPlan,
      fallbackReason: "OPENAI_API_KEY is not configured, so image prompts are provided without generated image files.",
    });
  }

  const accessResult = validateGenerateAccess(payload, config);
  if (!accessResult.ok) {
    return textResult(accessResult.statusCode, accessResult.message);
  }

  const usageResult = consumeServerAiUsage(payload, config, options, selectedAssetPlan.length);
  if (!usageResult.ok) {
    return textResult(usageResult.statusCode, usageResult.message);
  }

  try {
    const generatedAssets = await Promise.all(
      selectedAssetPlan.map(async (asset) => {
        const openaiResponse = await fetchWithTimeout(
          fetchImpl,
          "https://api.openai.com/v1/images/generations",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${config.openaiApiKey}`,
            },
            body: JSON.stringify({
              model: config.imageModel || "gpt-image-1",
              prompt: asset.prompt,
              size: asset.kind === "thumbnail" ? "1536x1024" : "1024x1024",
              quality: "low",
              n: 1,
            }),
          },
          OPENAI_IMAGE_TIMEOUT_MS,
        );
        const body = await openaiResponse.text();

        if (!openaiResponse.ok) {
          throw new Error(body || `${openaiResponse.status} ${openaiResponse.statusText}`);
        }

        const data = JSON.parse(body);
        const b64Json = data?.data?.[0]?.b64_json || data?.data?.[0]?.b64Json || "";
        if (!b64Json) throw new Error("OpenAI image response did not include b64_json");

        return {
          ...asset,
          b64Json,
          mimeType: "image/png",
          status: "generated",
        };
      }),
    );

    return jsonResult(200, {
      mode: "generated",
      model: config.imageModel || "gpt-image-1",
      assets: generatedAssets,
      usage: usageResult,
    });
  } catch (error) {
    return jsonResult(200, {
      mode: "prompt-fallback",
      fallbackReason: `OpenAI image generation fell back to prompts: ${error.message}`,
      assets: assetPlan,
    });
  }
}

function validateGenerateAccess(payload, config) {
  if (!config.openaiApiKey) {
    return { ok: true };
  }

  const expectedCode = String(config.contentAdminCode || "").trim();
  if (!expectedCode) {
    return {
      ok: false,
      statusCode: 403,
      message: "CONTENT_ADMIN_CODE is required for AI generation",
    };
  }

  const providedCode = String(payload?.accessCode || payload?.adminCode || "").trim();
  if (providedCode !== expectedCode) {
    return {
      ok: false,
      statusCode: 401,
      message: "AI generation requires the admin code",
    };
  }

  return { ok: true };
}

function consumeServerAiUsage(payload = {}, config = {}, options = {}, units = 1) {
  const globalLimit = Number(config.serverDailyAiLimit ?? DEFAULT_SERVER_DAILY_AI_LIMIT);
  const userLimit = Number(config.userDailyAiLimit ?? DEFAULT_USER_DAILY_AI_LIMIT);
  const amount = Math.max(1, Number(units) || 1);

  if ((!Number.isFinite(globalLimit) || globalLimit <= 0) && (!Number.isFinite(userLimit) || userLimit <= 0)) {
    return {
      ok: true,
      used: 0,
      remaining: Infinity,
      globalUsed: 0,
      globalRemaining: Infinity,
      globalLimit,
      userUsed: 0,
      userRemaining: Infinity,
      userLimit,
    };
  }

  const usageStore = options.usageStore || defaultUsageStore;
  const date = dateKey(payload.date ? new Date(payload.date) : new Date());
  const rawClientId = payload.clientId || payload.visitorId || payload.sessionId;
  const hasClientId = Boolean(String(rawClientId || "").trim());
  const clientId = normalizeClientId(rawClientId);
  const userLimitApplies = hasClientId && Number.isFinite(userLimit) && userLimit > 0;
  const globalKey = `${date}:global`;
  const userKey = `${date}:user:${clientId}`;
  const globalUsed = Number(usageStore.get(globalKey) || 0);
  const userUsed = Number(usageStore.get(userKey) || 0);

  if (Number.isFinite(globalLimit) && globalLimit > 0 && globalUsed + amount > globalLimit) {
    return {
      ok: false,
      statusCode: 429,
      message: "Daily AI generation limit reached",
      scope: "global",
      used: globalUsed,
      limit: globalLimit,
      requested: amount,
      globalUsed,
      globalLimit,
      globalRemaining: Math.max(0, globalLimit - globalUsed),
      userUsed,
      userLimit,
      userRemaining: userLimitApplies ? Math.max(0, userLimit - userUsed) : Infinity,
    };
  }

  if (userLimitApplies && userUsed + amount > userLimit) {
    return {
      ok: false,
      statusCode: 429,
      message: "Daily AI generation limit reached",
      scope: "user",
      used: userUsed,
      limit: userLimit,
      requested: amount,
      globalUsed,
      globalLimit,
      globalRemaining: Number.isFinite(globalLimit) && globalLimit > 0 ? Math.max(0, globalLimit - globalUsed) : Infinity,
      userUsed,
      userLimit,
      userRemaining: Math.max(0, userLimit - userUsed),
    };
  }

  const nextGlobalUsed = globalUsed + amount;
  const nextUserUsed = userUsed + amount;
  if (Number.isFinite(globalLimit) && globalLimit > 0) usageStore.set(globalKey, nextGlobalUsed);
  if (userLimitApplies) usageStore.set(userKey, nextUserUsed);

  return {
    ok: true,
    used: nextGlobalUsed,
    remaining: Number.isFinite(globalLimit) && globalLimit > 0 ? Math.max(0, globalLimit - nextGlobalUsed) : Infinity,
    limit: globalLimit,
    requested: amount,
    clientId,
    globalUsed: nextGlobalUsed,
    globalLimit,
    globalRemaining: Number.isFinite(globalLimit) && globalLimit > 0 ? Math.max(0, globalLimit - nextGlobalUsed) : Infinity,
    userUsed: userLimitApplies ? nextUserUsed : 0,
    userLimit,
    userRemaining: userLimitApplies ? Math.max(0, userLimit - nextUserUsed) : Infinity,
  };
}

function usagePayloadFromLimitResult(result = {}) {
  return {
    ok: false,
    scope: result.scope || "unknown",
    used: result.used,
    limit: result.limit,
    requested: result.requested,
    globalUsed: result.globalUsed,
    globalLimit: result.globalLimit,
    globalRemaining: result.globalRemaining,
    userUsed: result.userUsed,
    userLimit: result.userLimit,
    userRemaining: result.userRemaining,
    clientId: result.clientId,
  };
}

function findBlogTopicCategory(value) {
  const id = String(value || "").trim().toLowerCase();
  return BLOG_TOPIC_CATEGORIES.find((category) => category.id === id) || BLOG_TOPIC_CATEGORIES[0];
}

function buildTopicIdeasPrompt(category, today) {
  return [
    "오늘 기준으로 네이버 블로그 글감으로 쓸 수 있는 핫한 주제 10개를 추천해줘.",
    `오늘 날짜는 ${today}이다.`,
    `카테고리: ${category.name}`,
    `카테고리 설명: ${category.prompt}`,
    "각 주제는 너무 넓지 않게, 바로 블로그 글 1개로 쓸 수 있는 구체적인 제목이어야 한다.",
    "공식 자료, 신뢰 가능한 보도, 플랫폼 공지, 실제 사용자 관심이 확인 가능한 주제를 우선한다.",
    "클릭을 유도하되 수익, 조회수, 검색 노출을 보장하는 표현은 쓰지 않는다.",
    "반드시 JSON만 반환한다. 마크다운과 설명 문장은 쓰지 않는다.",
    JSON.stringify({
      topics: [
        {
          id: "short-id",
          title: "오늘 블로그로 쓰기 좋은 주제",
          hook: "독자가 클릭하고 싶은 한 줄 훅",
          whyHot: "왜 오늘 관심 받을 만한지",
          blogAngle: "네이버 블로그에서 풀어낼 관점",
          sourceHint: "확인하면 좋은 출처나 검색 키워드",
          caution: "글에 쓰면 안 되는 단정 표현",
        },
      ],
    }),
  ].join("\n");
}

function normalizeTopicIdeas(value, category, today = dateKey()) {
  const list = Array.isArray(value) ? value : [];
  const normalized = list
    .map((item, index) => normalizeTopicIdea(item, index, category, today))
    .filter((item) => item.title)
    .slice(0, 10);

  return normalized.length >= 10 ? normalized : [];
}

function normalizeTopicIdea(item = {}, index = 0, category = BLOG_TOPIC_CATEGORIES[0], today = dateKey()) {
  const title = cleanText(item.title || item.topic || item.name || "");

  return {
    id: cleanText(item.id || `${category.id}-${index + 1}`).replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 80),
    categoryId: category.id,
    categoryName: category.name,
    date: normalizeDate(item.date || today),
    title,
    hook: cleanText(item.hook || item.catchphrase || item.summary || ""),
    whyHot: cleanText(item.whyHot || item.why_hot || item.reason || ""),
    blogAngle: cleanText(item.blogAngle || item.blog_angle || item.angle || ""),
    sourceHint: cleanText(item.sourceHint || item.source_hint || item.source || ""),
    caution: cleanText(item.caution || item.avoid || item.warning || ""),
  };
}

function sampleTopicIdeas(category = BLOG_TOPIC_CATEGORIES[0], today = dateKey()) {
  const base = [
    ["오늘 AI 도구를 쓰는 사람이 먼저 확인해야 할 변화", "AI 도구 선택 기준이 바뀔 수 있는 주제다."],
    ["초보자가 바로 따라 할 수 있는 AI 활용 루틴", "어려운 기술보다 실전 루틴으로 풀기 좋다."],
    ["콘텐츠 제작 시간을 줄이는 자동화 체크리스트", "반복 작업을 줄이고 싶은 독자에게 바로 도움이 된다."],
    ["블로그 글감으로 바꾸기 좋은 최신 플랫폼 변화", "뉴스를 실전 글감으로 연결하기 쉽다."],
    ["실패하지 않으려면 피해야 할 AI 사용 실수", "주의점 중심 글은 저장 가치가 높다."],
    ["무료 도구와 유료 도구를 나눠 봐야 하는 이유", "비용을 고민하는 독자에게 실용적이다."],
    ["작은 웹앱으로 만들기 좋은 AI 아이디어", "구독자에게 직접 써볼 수 있는 앱 아이디어를 준다."],
    ["조회수보다 먼저 봐야 할 콘텐츠 구조", "과장 없이 콘텐츠 품질을 높이는 관점이다."],
    ["1인 창작자가 오늘 적용할 수 있는 생산성 팁", "바로 실행 가능한 글로 만들기 좋다."],
    ["AI 트렌드를 블로그 글로 풀 때 필요한 출처 확인법", "검색 노출을 장담하지 않고 신뢰도를 높이는 주제다."],
  ];

  return base.map(([title, whyHot], index) =>
    normalizeTopicIdea(
      {
        id: `${category.id}-${index + 1}`,
        title: `${category.name}: ${title}`,
        hook: `${category.name} 독자가 오늘 바로 확인할 만한 포인트`,
        whyHot,
        blogAngle: "초보자도 이해할 수 있게 문제, 확인 방법, 내 생각 추가 자리 순서로 정리한다.",
        sourceHint: "공식 발표, 플랫폼 도움말, 신뢰 가능한 보도, 실제 검색 결과를 발행 전에 확인한다.",
        caution: "수익, 조회수, 검색 노출을 보장하지 않는다.",
        date: today,
      },
      index,
      category,
      today,
    ),
  );
}

function newsItemFromTopicIdea(topicIdea = {}, categoryId, date) {
  const category = findBlogTopicCategory(categoryId || topicIdea.categoryId);
  const topic = normalizeTopicIdea(topicIdea, 0, category, dateKey(date ? new Date(date) : new Date()));

  return normalizeNewsItem(
    {
      title: topic.title,
      sourceName: topic.sourceHint || category.name,
      sourceUrl: "https://www.google.com/search?q=" + encodeURIComponent(`${topic.title} ${category.name}`),
      sourceType: "reputable",
      date: topic.date,
      summary: topic.hook || topic.title,
      whyHot: topic.whyHot,
      blogAngle: topic.blogAngle,
      avoidClaims: [topic.caution || "확인되지 않은 효과를 단정하지 않기"],
      qualityScores: {
        officialSource: 70,
        publishedDate: 92,
        hotness: 88,
        blogValue: 92,
        lowHypeRisk: 86,
      },
    },
    0,
    topic.date,
  );
}

function normalizeImageMode(value) {
  const mode = String(value || "all").trim().toLowerCase();
  if (["prompt", "prompts", "prompt-only", "prompt_only"].includes(mode)) return "prompts";
  if (["thumbnail", "thumbnail-only", "thumbnail_only", "cover"].includes(mode)) return "thumbnail";
  return "all";
}

async function fetchWithTimeout(fetchImpl, url, request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetchImpl(url, { ...request, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function jsonResult(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  };
}

function textResult(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
    body,
  };
}

function summarizeOpenAiError(body) {
  try {
    const parsed = JSON.parse(String(body || ""));
    const message = parsed?.error?.message || parsed?.message || "";
    const code = parsed?.error?.code || parsed?.error?.type || "";
    return [code, message].filter(Boolean).join(": ").slice(0, 220);
  } catch {
    return cleanText(body).slice(0, 220);
  }
}

function extractResponseText(data) {
  if (typeof data.output_text === "string") return data.output_text;

  return (data.output || [])
    .flatMap((item) => item.content || [])
    .map((content) => content.text || content.output_text || "")
    .join("\n")
    .trim();
}

function parseJsonText(text) {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!match) return { posts: [] };
    return JSON.parse(match[0]);
  }
}

function dateKey(date = new Date()) {
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function buildNewsPrompt(today) {
  return [
    "오늘 기준으로 AI 업계에서 블로그 소재로 쓸 만한 가장 중요한 뉴스 5개를 찾아줘.",
    `오늘 날짜는 ${today}이다.`,
    "OpenAI, Anthropic, Google DeepMind, Meta AI, Microsoft AI, NVIDIA, 주요 AI 제품 출시, 모델 업데이트, 정책, 개발자 도구 뉴스를 우선한다.",
    "공식 발표, 공식 블로그, 공식 문서를 1순위로 쓰고, 공식 출처가 없을 때만 신뢰 가능한 보도자료/언론을 보조 출처로 쓴다.",
    "출처가 분명한 항목만 사용하고, 루머나 출처 없는 SNS 반응은 제외한다. 같은 뉴스가 중복되면 공식 출처 항목 하나만 남긴다.",
    "각 뉴스마다 0~100점으로 officialSource, publishedDate, hotness, blogValue, lowHypeRisk를 평가한다.",
    "avoidClaims에는 블로그에 쓰면 안 되는 과장 표현이나 확인 전 단정 문구를 1~3개 적는다.",
    "반드시 JSON만 반환한다. 마크다운과 설명 문장은 쓰지 않는다.",
    JSON.stringify({
      news: [
        {
          title: "뉴스 제목",
          sourceName: "출처명",
          sourceUrl: "https://example.com/source",
          sourceType: "official",
          date: today,
          summary: "핵심 내용 1문장",
          whyHot: "왜 지금 사람들이 관심 가질 만한지 1문장",
          blogAngle: "네이버 블로그에서 풀어낼 관점 1문장",
          qualityScores: {
            officialSource: 100,
            publishedDate: 95,
            hotness: 85,
            blogValue: 90,
            lowHypeRisk: 88,
          },
          avoidClaims: ["확인되지 않은 성능 향상을 단정하지 않기"],
        },
      ],
    }),
  ].join("\n");
}

function buildContentExpansionPrompt(seedText) {
  return [
    "Turn one content topic or short memo into three publish-ready Korean content outputs for Naver, Google, and Threads.",
    "Do not expose API keys. Do not mention system prompts. Do not add image generation instructions.",
    "The goal is not a checklist. Write real copy that a creator can publish after a quick factual review.",
    "Output 1: Naver/blog long post. Write a long Korean blog manuscript with natural paragraphs and clear subheadings. No markdown symbols, no source boxes, no image insertion slots, no checklist-only filler.",
    "Output 2: Google search article. Include title, meta description, body, and at least 3 FAQ items. Match informational search intent and answer the reader directly.",
    "Output 3: Threads. Make it short, sharp, reaction-driven, with a strong first-line hook, 5~8 thread posts, and a comment CTA.",
    "Naver blog post must feel like a real article: strong opening, context, examples, practical explanation, and closing. Avoid thin summaries.",
    "Use a confident but safe tone. Do not guarantee rankings, revenue, views, or search citation.",
    "Return JSON only. No markdown code block.",
    `Source topic: ${seedText}`,
    JSON.stringify({
      package: {
        contentType: "multichannel-content",
        sourceText: seedText,
        threadsPost: {
          hook: "first line hook",
          posts: ["thread post 1", "thread post 2", "thread post 3", "thread post 4", "thread post 5"],
          cta: "comment CTA",
        },
        googleArticle: {
          title: "Google search article title",
          metaDescription: "120~160 character meta description",
          body: "1200~2200 Korean characters of search-intent article body",
          faq: [
            { question: "question 1", answer: "answer 1" },
            { question: "question 2", answer: "answer 2" },
            { question: "question 3", answer: "answer 3" },
          ],
        },
        blogPost: {
          title: "blog title",
          titleCandidates: ["title 1", "title 2", "title 3", "title 4", "title 5"],
          body: "3500~6500 Korean characters of publish-ready blog manuscript",
        },
        safetyNotes: ["check factual claims before publishing", "add personal experience if possible", "avoid ranking guarantees"],
      },
    }),
  ].join("\n");
}

function normalizeContentSeedText(value) {
  return cleanText(value).slice(0, 2000);
}

function cleanLongText(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildLocalContentExpansionPackage(seedText) {
  const topic = normalizeContentSeedText(seedText) || "AI 콘텐츠 아이디어";
  const shortTopic = topic.length > 80 ? `${topic.slice(0, 80)}...` : topic;
  const threadsPost = {
    hook: `이 주제는 한 번만 올리기엔 아깝습니다: ${shortTopic}`,
    posts: [
      "스레드에 짧게 올린 아이디어는 반응을 보는 출발점으로 쓰는 게 좋습니다.",
      "스레드에서는 첫 줄 훅과 공감 포인트가 먼저 보여야 댓글이 붙습니다.",
      "구글 검색용 글은 제목보다 검색자가 실제로 궁금해할 질문에 바로 답해야 합니다.",
      "블로그 글은 요약이 아니라 맥락, 예시, 내 생각이 들어가야 오래 읽힙니다.",
      "같은 소재라도 플랫폼마다 독자가 기대하는 깊이와 속도가 다릅니다.",
      "그래서 한 가지 주제를 그대로 복붙하기보다 채널별 목적에 맞게 다시 포장하는 게 핵심입니다.",
    ],
    cta: "이 주제라면 여러분은 네이버, 구글, 스레드 중 어디에 먼저 올릴 건가요?",
  };

  const googleArticle = {
    title: `${shortTopic} 활용법: 한 가지 주제를 검색용 콘텐츠로 확장하는 방법`,
    metaDescription: "짧은 콘텐츠 주제를 네이버 블로그, 구글 검색용 글, 스레드 글로 나누어 활용하는 실전 콘텐츠 확장 방법입니다.",
    body: [
      `${topic} 이 주제는 단순히 짧은 글 하나로 끝내기보다, 검색자가 이해하기 쉬운 정보 글로 확장했을 때 활용도가 높아집니다.`,
      "검색용 콘텐츠에서 중요한 것은 멋있는 표현보다 명확한 답입니다. 사용자가 어떤 문제를 해결하려고 검색했는지 먼저 잡고, 그 질문에 바로 답하는 흐름으로 글을 구성해야 합니다.",
      "첫 문단에서는 이 주제가 왜 지금 확인할 만한지 설명하고, 다음 문단에서는 실제로 어떤 상황에서 도움이 되는지 풀어주는 방식이 좋습니다. 이후에는 적용 방법, 주의할 점, 자주 묻는 질문을 순서대로 배치하면 검색자가 글 안에서 필요한 답을 빠르게 찾을 수 있습니다.",
      "특히 AI나 콘텐츠 자동화처럼 변화가 빠른 주제는 과장된 결론을 피해야 합니다. 대신 직접 확인한 내용, 실제 사용 장면, 독자가 바로 따라 할 수 있는 기준을 함께 제시하면 정보성 글로서 신뢰도가 올라갑니다.",
      "결론적으로 짧은 스레드 글은 아이디어 검증용이고, 구글 검색용 글은 그 아이디어를 처음 보는 사람이 이해할 수 있도록 정리하는 설명서 역할을 해야 합니다.",
    ].join("\n\n"),
    faq: [
      { question: "짧은 스레드 글 하나로 검색용 글을 만들 수 있나요?", answer: "가능합니다. 다만 그대로 늘리는 것이 아니라 검색 의도, 배경 설명, 적용 방법, 주의점을 추가해야 합니다." },
      { question: "구글 검색용 글에서 가장 중요한 부분은 무엇인가요?", answer: "제목, 첫 문단의 직접 답변, 본문 구조, FAQ입니다. 독자가 원하는 답을 빠르게 찾을 수 있어야 합니다." },
      { question: "AI가 만든 글을 바로 올려도 되나요?", answer: "최종 발행 전 사실 확인과 본인 경험 추가가 필요합니다. 특히 최신 정보나 수치가 들어가면 반드시 다시 확인해야 합니다." },
    ],
  };

  const blogSections = [
    `${shortTopic} 이 주제를 처음 봤을 때 중요한 건 단순히 “좋은 아이디어다”에서 멈추지 않는 것입니다. 요즘 콘텐츠를 만드는 사람에게 더 필요한 건 하나의 생각을 어디에, 어떤 길이로, 어떤 흐름으로 다시 풀어낼지 정하는 능력입니다.`,
    "스레드에서는 짧고 강한 문장이 반응을 만듭니다. 하지만 그 문장 하나만으로는 검색 유입이나 블로그 체류 시간을 만들기 어렵습니다. 반대로 블로그에 너무 짧은 생각만 올리면 글이 얕아 보이고, 독자는 금방 이탈합니다. 그래서 같은 주제라도 플랫폼에 따라 글의 역할을 다르게 나눠야 합니다.",
    `이번 주제의 출발점은 다음 문장입니다. ${topic} 이 짧은 메모를 콘텐츠로 확장한다면 먼저 독자가 왜 이 내용을 봐야 하는지부터 잡아야 합니다. 단순히 기능이나 방법을 설명하는 글보다, 지금 이걸 모르면 어떤 기회를 놓치는지 알려주는 글이 더 잘 읽힙니다.`,
    "스레드용 글은 첫 줄에서 멈춰 서게 만들어야 합니다. 예를 들어 “이 주제는 한 번만 올리기엔 아깝습니다”처럼 독자가 바로 상황을 떠올릴 수 있는 문장이 좋습니다. 그 다음에는 짧은 문장으로 문제, 이유, 적용 방법, 질문을 이어가면 됩니다.",
    "구글 검색용 글은 조금 다릅니다. 검색자는 이미 궁금한 것이 있어서 들어옵니다. 그래서 감정적인 훅보다 정확한 제목과 빠른 답이 중요합니다. 첫 문단에서 핵심 답을 먼저 주고, 이후에 배경과 방법을 설명해야 합니다. 글 중간에는 독자가 실제로 따라 할 수 있는 예시를 넣으면 좋습니다.",
    "블로그용 글은 가장 깊게 풀어야 합니다. 블로그 독자는 글쓴이의 관점과 경험을 함께 기대합니다. 그래서 본문에는 왜 이 주제를 선택했는지, 어떤 사람이 활용하면 좋은지, 실제로 적용할 때 무엇을 조심해야 하는지가 자연스럽게 들어가야 합니다.",
    "여기서 흔한 실수는 AI가 만든 요약문을 그대로 붙여넣는 것입니다. 요약은 빠르지만, 블로그 글로는 부족합니다. 독자는 이미 비슷한 요약을 많이 봤기 때문에, 글쓴이가 어떤 기준으로 판단했는지와 어떤 순서로 적용하면 좋은지를 보고 싶어 합니다.",
    "실제로 발행할 때는 먼저 스레드 글로 반응을 확인하고, 반응이 괜찮은 소재를 구글 검색용 글과 네이버 블로그 원고로 깊게 정리하는 흐름이 좋습니다. 이렇게 하면 한 번 떠오른 아이디어를 여러 번 반복하는 것이 아니라, 각 채널에 맞는 역할로 다시 쓰게 됩니다.",
    "이 방식의 장점은 제작 시간이 줄어든다는 점입니다. 매번 새로운 주제를 억지로 찾는 대신, 이미 반응이 있거나 내가 중요하다고 느낀 주제를 더 깊게 확장할 수 있습니다. 콘텐츠의 질도 안정됩니다. 하나의 소재를 여러 각도에서 다루기 때문에 메시지가 흔들리지 않습니다.",
    "다만 주의할 점도 있습니다. 같은 문장을 그대로 복사해서 모든 채널에 올리면 오히려 지루해 보입니다. 스레드는 대화가 목적이고, 검색용 글은 답변이 목적이며, 네이버 블로그는 신뢰와 체류 시간이 목적입니다. 목적이 다르면 문장 길이, 소제목, 예시의 밀도도 달라져야 합니다.",
    "결국 핵심은 자동화가 아니라 정리 방식입니다. AI는 초안을 빠르게 만들 수 있지만, 마지막 판단은 사람이 해야 합니다. 특히 최신 정보, 수치, 수익, 성과 같은 표현은 발행 전 다시 확인해야 합니다. 과장된 문장보다 직접 확인한 기준을 적는 편이 훨씬 오래 갑니다.",
    "마무리하면, 짧은 콘텐츠 주제 하나는 콘텐츠의 씨앗입니다. 그 씨앗을 스레드에서는 대화로 만들고, 구글 검색용 글에서는 답변으로 만들고, 네이버 블로그에서는 깊이 있는 원고로 키우면 됩니다. 이렇게 쓰면 매번 새 주제를 찾는 부담은 줄고, 하나의 아이디어에서 더 많은 결과물을 만들 수 있습니다.",
  ];
  const blogPost = {
    title: `${shortTopic} 하나로 콘텐츠 3개를 만드는 방법`,
    titleCandidates: [
      `${shortTopic} 하나로 콘텐츠 3개를 만드는 방법`,
      "콘텐츠 주제 하나를 네이버와 스레드 글로 확장하는 실전 흐름",
      "짧은 아이디어를 검색용 글과 블로그 원고로 바꾸는 방법",
      "콘텐츠를 매번 새로 만들지 않고 확장하는 법",
      "AI 콘텐츠 자동화를 쓸 때 가장 먼저 정해야 할 글 구조",
    ],
    body: blogSections.join("\n\n"),
  };

  return normalizeContentExpansionPackage(
    {
      contentType: "multichannel-content",
      sourceText: topic,
      threadsPost,
      googleArticle,
      blogPost,
      safetyNotes: [
        "발행 전 최신 정보와 수치를 직접 확인하세요.",
        "검색 노출, 조회수, 수익을 보장하는 표현은 피하세요.",
        "블로그에는 본인 경험이나 실제 캡처 설명을 한두 문단 추가하면 더 자연스럽습니다.",
      ],
    },
    topic,
  );
}

function normalizeContentExpansionPackage(value = {}, seedText = "") {
  const fallback = buildLocalContentExpansionPackageBase(seedText);
  const sourceText = normalizeContentSeedText(value.sourceText || value.source_text || seedText || fallback.sourceText);
  const threadsSource = value.threadsPost || value.threads || value.thread || {};
  const googleSource = value.googleArticle || value.google || value.searchArticle || value.search || {};
  const blogSource = value.blogPost || value.blog || value.blogArticle || {};

  const threadsPost = {
    hook: cleanText(threadsSource.hook || fallback.threadsPost.hook),
    posts: normalizeStringList(threadsSource.posts || threadsSource.items || threadsSource.thread).slice(0, 10),
    cta: cleanText(threadsSource.cta || threadsSource.commentCta || threadsSource.comment_cta || fallback.threadsPost.cta),
  };
  if (threadsPost.posts.length < 5) threadsPost.posts = fallback.threadsPost.posts;
  threadsPost.copyText = cleanLongText(threadsSource.copyText || threadsSource.copy_text || formatThreadsCopyText(threadsPost));

  const googleArticle = {
    title: cleanText(googleSource.title || fallback.googleArticle.title),
    metaDescription: cleanText(googleSource.metaDescription || googleSource.meta_description || googleSource.description || fallback.googleArticle.metaDescription),
    body: cleanLongText(googleSource.body || googleSource.article || fallback.googleArticle.body),
    faq: normalizeQaList(googleSource.faq || googleSource.qa || googleSource.questions).slice(0, 6),
  };
  if (googleArticle.body.length < 700) googleArticle.body = fallback.googleArticle.body;
  if (googleArticle.faq.length < 3) googleArticle.faq = fallback.googleArticle.faq;
  googleArticle.copyText = cleanLongText(googleSource.copyText || googleSource.copy_text || formatGoogleArticleCopyText(googleArticle));

  const blogPost = {
    title: cleanText(blogSource.title || fallback.blogPost.title),
    titleCandidates: normalizeStringList(blogSource.titleCandidates || blogSource.title_candidates || blogSource.titles).slice(0, 10),
    body: cleanLongText(blogSource.body || blogSource.article || fallback.blogPost.body),
  };
  if (blogPost.titleCandidates.length < 3) blogPost.titleCandidates = fallback.blogPost.titleCandidates;
  if (blogPost.body.length < 2500) blogPost.body = fallback.blogPost.body;
  blogPost.copyText = cleanLongText(blogSource.copyText || blogSource.copy_text || formatBlogPostCopyText(blogPost));

  const safetyNotes = normalizeStringList(value.safetyNotes || value.safety_notes || value.cautions).slice(0, 6);
  const contentPackage = {
    contentType: "multichannel-content",
    sourceText,
    threadsPost,
    googleArticle,
    blogPost,
    safetyNotes: safetyNotes.length ? safetyNotes : fallback.safetyNotes,
  };

  return {
    ...contentPackage,
    copyText: formatContentExpansionCopyText(contentPackage),
  };
}

function buildLocalContentExpansionPackageBase(seedText) {
  const topic = normalizeContentSeedText(seedText) || "AI 콘텐츠 아이디어";
  const shortTopic = topic.length > 80 ? `${topic.slice(0, 80)}...` : topic;
  const paragraphs = Array.from({ length: 18 }, (_, index) =>
    `${index + 1}번째 관점은 ${shortTopic} 주제를 실제 발행용 글로 바꿀 때 필요한 흐름입니다. 짧은 메모를 그대로 늘리기보다 독자가 왜 이 내용을 봐야 하는지, 어떤 상황에서 도움이 되는지, 발행 전에 무엇을 확인해야 하는지를 자연스럽게 설명해야 합니다.`,
  );

  return {
    contentType: "multichannel-content",
    sourceText: topic,
    threadsPost: {
      hook: `이 주제는 그냥 스레드에 한 번 쓰고 끝내기엔 아깝습니다: ${shortTopic}`,
      posts: [
        "짧은 아이디어는 반응을 보는 출발점입니다.",
        "스레드에서는 첫 줄 훅과 댓글이 달릴 질문이 중요합니다.",
        "구글 검색용 글은 검색자가 묻는 질문에 바로 답해야 합니다.",
        "블로그 글은 맥락, 예시, 내 생각까지 들어가야 자연스럽습니다.",
        "같은 주제라도 채널마다 글의 역할이 다릅니다.",
        "핵심은 더 많이 쓰는 것이 아니라 더 정확하게 나누는 것입니다.",
      ],
      cta: "이 주제라면 어떤 채널부터 발행해보고 싶나요?",
    },
    googleArticle: {
      title: `${shortTopic} 활용법`,
      metaDescription: "짧은 콘텐츠 주제를 네이버 블로그, 구글 검색용 글, 스레드 글로 확장하는 실전 방법을 정리했습니다.",
      body: paragraphs.slice(0, 7).join("\n\n"),
      faq: [
        { question: "스레드 글 하나로 여러 콘텐츠를 만들 수 있나요?", answer: "가능합니다. 다만 플랫폼별 목적에 맞게 길이와 구조를 바꿔야 합니다." },
        { question: "블로그 글은 얼마나 길어야 하나요?", answer: "짧은 요약보다 맥락, 예시, 적용 방법이 들어간 긴 원고가 더 자연스럽습니다." },
        { question: "AI 초안을 바로 올려도 되나요?", answer: "발행 전 사실 확인과 본인 경험 추가를 권장합니다." },
      ],
    },
    blogPost: {
      title: `${shortTopic} 주제로 긴 블로그 글 만드는 법`,
      titleCandidates: [
        `${shortTopic} 주제로 긴 블로그 글 만드는 법`,
        "스레드 글 하나를 블로그 원고로 확장하는 방법",
        "짧은 메모를 검색용 콘텐츠로 바꾸는 흐름",
      ],
      body: paragraphs.join("\n\n"),
    },
    safetyNotes: [
      "발행 전 사실과 최신 정보를 다시 확인하세요.",
      "검색 노출이나 수익을 보장하는 표현은 피하세요.",
      "직접 경험을 한두 문단 추가하면 글이 더 자연스럽습니다.",
    ],
  };
}

function formatThreadsCopyText(threadsPost = {}) {
  return [
    threadsPost.hook || "",
    "",
    ...(threadsPost.posts || []).map((post, index) => `${index + 1}. ${post}`),
    "",
    threadsPost.cta || "",
  ]
    .filter((line) => line !== null && line !== undefined)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatGoogleArticleCopyText(googleArticle = {}) {
  const faq = (googleArticle.faq || []).map((item) => `Q. ${item.question}\nA. ${item.answer}`).join("\n\n");
  return [googleArticle.title, "", googleArticle.metaDescription, "", googleArticle.body, "", "FAQ", faq]
    .filter(Boolean)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatBlogPostCopyText(blogPost = {}) {
  return [blogPost.title || "", "", blogPost.body || ""]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatContentExpansionCopyText(contentPackage = {}) {
  return [
    "Naver",
    contentPackage.blogPost?.copyText || "",
    "",
    "Google",
    contentPackage.googleArticle?.copyText || "",
    "",
    "Threads",
    contentPackage.threadsPost?.copyText || "",
  ]
    .join("\n\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

function buildBlogPackagePrompt(newsItem, options = {}) {
  const includeImages = options.includeImages !== false;

  return [
    options.topicMode
      ? "선택한 오늘의 주제 1개를 네이버 블로그에 바로 옮기기 쉬운 발행 직전 글로 만들어줘."
      : "선택한 AI 뉴스 1개를 네이버 블로그에 바로 옮기기 쉬운 발행 직전 패키지로 만들어줘.",
    "자동 발행이나 로그인 자동화는 하지 않는다. 복사해서 사람이 직접 발행하는 원고다.",
    "출처 URL, 최신 확인 날짜, 발행 전 주의사항은 body 안에 넣지 말고 sources, safetyNotes, citationChecklist 필드에만 둔다.",
    includeImages
      ? "본문은 한국어 4500~7000자 분량으로 작성한다. 짧은 요약이 아니라 실제 네이버 블로그 본문처럼 소제목과 긴 문단 중심으로 채운다. 체크리스트, 작성 피드백, 발행 전 안내, 번호 목록은 body에 넣지 않는다."
      : "본문은 한국어 4500~7000자 분량으로 작성한다. 짧은 요약이 아니라 실제 네이버 블로그 본문처럼 소제목과 긴 문단 중심으로 채운다. 체크리스트, 작성 피드백, 발행 전 안내, 번호 목록, 이미지 생성, 이미지 프롬프트, 이미지 삽입 위치는 body에 넣지 않는다.",
    "인기 블로그형 구조를 따른다. 첫 3문장 안에 강한 훅과 독자 이득을 제시하고, 상단에 핵심 답을 먼저 준 뒤, 실제 활용 장면과 해석을 문단으로 이어간다.",
    `인기 블로그 패턴 참고: ${POPULAR_NAVER_BLOG_PATTERN.join(" / ")}`,
    "훅 점검 기준: 첫 문단은 왜 지금 봐야 하는지, 누가 바로 써먹을 수 있는지, 읽고 나면 무엇을 얻는지가 드러나야 한다. 막연한 인사말이나 '이 글에서는'으로 시작하지 않는다.",
    "제목과 본문 첫 문장 앞에 'AI 뉴스:', '유튜브/쇼츠:' 같은 카테고리 라벨을 붙이지 않는다.",
    "본문은 네이버에 바로 올릴 순수 원고처럼 쓴다. '#', '##' 같은 마크다운 제목 기호, URL, 출처 박스, 발행 전 체크, 검색 인용 안내, 체크리스트, 번호 목록, 이미지 위치, 대괄호 자리표시자, '초안'이라는 단어를 body에 넣지 않는다.",
    "소제목은 기호 없이 일반 문장 한 줄로만 쓴다. 주의사항과 출처 확인 안내는 safetyNotes와 citationChecklist에만 넣고 body에는 넣지 않는다. body는 독자에게 보여줄 글 문단만 채운다.",
    includeImages
      ? "관련 이미지는 실제 이미지를 만들지 말고, 이미지 생성에 넣을 프롬프트와 본문 중간 삽입 위치, 캡션, alt 문구를 제안한다."
      : "imagePrompts와 imageSlots는 빈 배열로 둔다.",
    "검색 인용 준비 항목은 citationChecklist에만 정리한다. body에는 검색 노출이나 인용 결과를 장담하는 표현을 쓰지 않는다.",
    "반드시 JSON만 반환한다. 마크다운 코드블록은 쓰지 않는다.",
    `${options.topicMode ? "주제" : "뉴스"}: ${JSON.stringify(newsItem)}`,
    JSON.stringify({
      title: "블로그 제목",
      titleCandidates: [
        "블로그 제목 후보 1",
        "블로그 제목 후보 2",
        "블로그 제목 후보 3",
        "블로그 제목 후보 4",
        "블로그 제목 후보 5",
        "블로그 제목 후보 6",
        "블로그 제목 후보 7",
        "블로그 제목 후보 8",
        "블로그 제목 후보 9",
        "블로그 제목 후보 10",
      ],
      metaDescription: "검색 결과에서 보여줄 80~150자 요약 문장",
      thumbnailCopy: ["썸네일 위에 넣을 2~3줄 문구", "블로그 공유용 짧은 문구"],
      intro: "도입부 2~3문장",
      body: includeImages
        ? "4500~7000자 한국어 본문. 마크다운 기호, URL, 대괄호 자리표시자 없이 실제 블로그 글처럼 작성"
        : "4500~7000자 한국어 본문. 마크다운 기호, URL, 대괄호 자리표시자, 이미지 삽입 위치 문구 없이 실제 블로그 글처럼 작성",
      summary: ["상단 요약 1", "상단 요약 2", "상단 요약 3"],
      qa: [
        { question: "질문", answer: "답변" },
        { question: "질문", answer: "답변" },
        { question: "질문", answer: "답변" },
      ],
      sources: [{ name: newsItem.sourceName, url: newsItem.sourceUrl, date: newsItem.date }],
      safetyNotes: DEFAULT_BLOG_SAFETY_NOTES,
      imagePrompts: includeImages ? ["16:9 썸네일 이미지 프롬프트", "본문 삽입 이미지 프롬프트"] : [],
      imageSlots: includeImages
        ? [
            {
              label: "이미지 1",
              afterSection: "도입부 다음",
              purpose: "핵심 변화 한눈에 보기",
              caption: "캡션 문구",
              alt: "이미지 alt 문구",
              prompt: "이미지 생성 프롬프트",
            },
          ]
        : [],
      citationChecklist: [
        "공식 출처 URL과 날짜 표시",
        "최신 확인 날짜 표시",
        "질문형 소제목 포함",
        "직접 경험 추가 자리 표시",
        "이미지 삽입 위치 표시",
        "과장 표현 제거",
        "검색 노출 보장 표현 금지",
        "수동 발행 전 최종 검수",
      ],
    }),
  ].join("\n");
}

function sampleAiNewsItems(today = dateKey()) {
  return normalizeNewsItems([
    {
      title: "OpenAI 모델 업데이트 확인 포인트",
      sourceName: "OpenAI News",
      sourceUrl: "https://openai.com/news/",
      date: today,
      summary: "OpenAI 공식 뉴스룸에서 모델과 제품 업데이트를 확인하는 방식의 예시 카드다.",
      whyHot: "AI 도구를 쓰는 사람들은 모델 변화가 작업 속도와 비용에 바로 영향을 주기 때문이다.",
      blogAngle: "공식 발표를 읽을 때 가격, 기능, 제한사항을 나눠 보는 방법으로 풀기 좋다.",
    },
    {
      title: "Anthropic Claude 업데이트 체크리스트",
      sourceName: "Anthropic News",
      sourceUrl: "https://www.anthropic.com/news",
      date: today,
      summary: "Claude 관련 공식 발표를 블로그 소재로 바꾸는 예시 카드다.",
      whyHot: "글쓰기, 코딩, 긴 문서 처리에 관심 있는 독자에게 직접적인 비교 소재가 된다.",
      blogAngle: "기존 업무 루틴에서 무엇이 달라지는지 초보자 기준으로 설명하기 좋다.",
    },
    {
      title: "Google AI 개발자 도구 업데이트 읽는 법",
      sourceName: "Google AI",
      sourceUrl: "https://ai.google.dev/",
      date: today,
      summary: "Google AI 개발자 페이지에서 최신 도구 변화를 확인하는 예시 카드다.",
      whyHot: "앱 제작자와 자동화 사용자에게 새 기능 적용 가능성이 크다.",
      blogAngle: "비개발자도 이해할 수 있게 활용 사례 중심으로 정리하기 좋다.",
    },
    {
      title: "Microsoft AI 기능 발표 확인 루틴",
      sourceName: "Microsoft Blog",
      sourceUrl: "https://blogs.microsoft.com/ai/",
      date: today,
      summary: "Microsoft AI 공식 블로그를 바탕으로 업무용 AI 뉴스를 찾는 예시 카드다.",
      whyHot: "Office, Copilot, Windows와 연결돼 일반 사용자 영향이 크다.",
      blogAngle: "실제 업무에서 어디에 쓰일지 중심으로 정리하기 좋다.",
    },
    {
      title: "NVIDIA AI 인프라 뉴스 확인 포인트",
      sourceName: "NVIDIA Blog",
      sourceUrl: "https://blogs.nvidia.com/blog/category/deep-learning/",
      date: today,
      summary: "AI 반도체와 인프라 흐름을 블로그 소재로 바꾸는 예시 카드다.",
      whyHot: "모델 성능과 AI 서비스 비용에 영향을 주는 기반 뉴스이기 때문이다.",
      blogAngle: "일반 사용자가 체감할 수 있는 서비스 속도, 비용, 기능 변화로 연결하기 좋다.",
    },
  ], today);
}

function normalizeNewsItems(items, today = dateKey()) {
  const list = Array.isArray(items) ? items : [];
  const unique = new Map();

  for (const item of list.map((value, index) => normalizeNewsItem(value, index, today)).filter((item) => item.title && item.sourceUrl)) {
    const key = duplicateNewsKey(item);
    const previous = unique.get(key);

    if (!previous || newsRank(item) > newsRank(previous)) {
      unique.set(key, item);
    }
  }

  return Array.from(unique.values())
    .sort((a, b) => newsRank(b) - newsRank(a))
    .slice(0, 5)
    .map((item, index) => ({ ...item, id: `ai-news-${index + 1}` }));
}

function normalizeNewsItem(item = {}, index = 0, today = dateKey()) {
  const sourceUrl = normalizeUrl(item.sourceUrl || item.url || item.source || "");
  const sourceName = cleanText(item.sourceName || item.publisher || item.source || "공식 출처");
  const title = cleanText(item.title || item.headline || "");
  const summary = cleanText(item.summary || item.description || "");
  const whyHot = cleanText(item.whyHot || item.reason || item.why_it_matters || "");
  const blogAngle = cleanText(item.blogAngle || item.angle || "");
  const date = normalizeDate(item.date || item.publishedAt || item.published || "");
  const sourceType = normalizeSourceType(item.sourceType || item.source_type || inferSourceType(sourceUrl, sourceName));
  const rawScores = item.qualityScores || item.scores || {};
  const baseItem = {
    id: item.id || `ai-news-${index + 1}`,
    title,
    sourceName,
    sourceUrl,
    sourceType,
    date,
    summary,
    whyHot,
    blogAngle,
  };

  const qualityScores = buildNewsQualityScores(baseItem, rawScores, today);

  return {
    ...baseItem,
    qualityScores,
    avoidClaims: normalizeAvoidClaims(item.avoidClaims || item.avoid_claims || item.cautions || [], baseItem),
  };
}

function buildNewsQualityScores(item, rawScores = {}, today = dateKey()) {
  const officialSource = scoreValue(
    rawScores.officialSource ?? rawScores.officialSourceScore ?? rawScores.source,
    item.sourceType === "official" ? 100 : item.sourceType === "reputable" ? 76 : 48,
  );
  const publishedDate = scoreValue(
    rawScores.publishedDate ?? rawScores.date ?? rawScores.recency,
    recencyScore(item.date, today),
  );
  const hotness = scoreValue(rawScores.hotness ?? rawScores.whyHot ?? rawScores.impact, textSignalScore(item.whyHot, 68));
  const blogValue = scoreValue(
    rawScores.blogValue ?? rawScores.blogAngle ?? rawScores.contentValue,
    textSignalScore(`${item.summary} ${item.blogAngle}`, 70),
  );
  const lowHypeRisk = scoreValue(
    rawScores.lowHypeRisk ?? rawScores.safety ?? rawScores.avoidHype,
    lowHypeRiskScore(`${item.title} ${item.summary} ${item.whyHot} ${item.blogAngle}`),
  );
  const total = Math.round(
    officialSource * 0.25 +
      publishedDate * 0.2 +
      hotness * 0.2 +
      blogValue * 0.2 +
      lowHypeRisk * 0.15,
  );

  return {
    officialSource,
    publishedDate,
    hotness,
    blogValue,
    lowHypeRisk,
    total,
  };
}

function normalizeAvoidClaims(rawClaims, item) {
  const claims = (Array.isArray(rawClaims) ? rawClaims : [rawClaims])
    .map(cleanText)
    .filter(Boolean)
    .slice(0, 3);

  if (item.sourceType !== "official") {
    claims.push("2차 보도만 보고 공식 발표처럼 단정하지 않기");
  }

  if (containsHypeTerm(`${item.title} ${item.summary} ${item.whyHot} ${item.blogAngle}`)) {
    claims.push("성능·수익·대체 효과를 보장 표현으로 쓰지 않기");
  }

  if (!claims.length) {
    claims.push("공식 발표 범위를 넘어 가격, 제한사항, 성능을 단정하지 않기");
  }

  return Array.from(new Set(claims)).slice(0, 3);
}

function normalizeSourceType(value) {
  const text = cleanText(value).toLowerCase();

  if (text.includes("official") || text.includes("공식")) return "official";
  if (text.includes("reputable") || text.includes("trusted") || text.includes("press") || text.includes("보도")) return "reputable";
  if (text.includes("weak") || text.includes("social") || text.includes("rumor")) return "weak";

  return text || "unknown";
}

function inferSourceType(sourceUrl, sourceName = "") {
  const host = hostName(sourceUrl);
  const lowerName = sourceName.toLowerCase();

  if (
    OFFICIAL_SOURCE_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`)) ||
    /openai|anthropic|google|deepmind|microsoft|nvidia|meta|github/.test(lowerName)
  ) {
    return "official";
  }

  if (REPUTABLE_SOURCE_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
    return "reputable";
  }

  return "unknown";
}

function duplicateNewsKey(item) {
  const normalizedTitle = cleanText(item.title)
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, " ")
    .replace(/\b(announces|announcement|launches|launch|releases|release|update|updates|new)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (normalizedTitle) return `title:${normalizedTitle}`;

  const url = normalizeUrl(item.sourceUrl);
  if (!url) return `fallback:${item.title}`;

  try {
    const parsed = new URL(url);
    return `url:${parsed.hostname}${parsed.pathname.replace(/\/$/, "")}`;
  } catch {
    return `url:${url}`;
  }
}

function newsRank(item) {
  const officialBonus = item.sourceType === "official" ? 1000 : item.sourceType === "reputable" ? 300 : 0;
  return officialBonus + (item.qualityScores?.total || 0);
}

function hostName(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function scoreValue(value, fallback) {
  const number = Number(value);

  if (!Number.isFinite(number)) return clampScore(fallback);

  return clampScore(number);
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

function recencyScore(date, today) {
  const published = new Date(date);
  const base = new Date(today);

  if (Number.isNaN(published.getTime()) || Number.isNaN(base.getTime())) return 60;

  const days = Math.max(0, Math.round((base.getTime() - published.getTime()) / 86400000));

  if (days <= 1) return 100;
  if (days <= 3) return 92;
  if (days <= 7) return 78;
  if (days <= 14) return 62;
  return 45;
}

function textSignalScore(text, base = 65) {
  const length = cleanText(text).length;

  if (length >= 90) return 92;
  if (length >= 55) return 84;
  if (length >= 25) return 76;
  return base;
}

function lowHypeRiskScore(text) {
  const clean = cleanText(text).toLowerCase();
  const penalty = HYPE_TERMS.reduce((total, term) => (clean.includes(term.toLowerCase()) ? total + 16 : total), 0);
  return clampScore(94 - penalty);
}

function containsHypeTerm(text) {
  const clean = cleanText(text).toLowerCase();
  return HYPE_TERMS.some((term) => clean.includes(term.toLowerCase()));
}

function normalizeUrl(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  try {
    return new URL(text).href;
  } catch {
    return "";
  }
}

function normalizeDate(value) {
  const text = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const parsed = new Date(text);
  return dateKey(parsed);
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function stripInlineImageInstructions(value, options = {}) {
  const text = String(value || "").trim();
  if (options.keepImages) return text;

  return text
    .split(/\r?\n/)
    .filter((line) => !/이미지\s*\d*\s*삽입\s*위치|이미지\s*삽입\s*위치|이미지\s*프롬프트|관련\s*이미지\s*프롬프트|image\s*(slot|prompt)/i.test(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildDefaultSafetyNotes(newsItem = {}) {
  return [
    `${newsItem.sourceName || "공식 출처"}와 최신 날짜를 발행 전에 직접 한 번 더 확인한다.`,
    "검색 노출, 인용, 수익, 조회수 보장 표현은 쓰지 않는다.",
    "직접 확인한 화면, 사용 경험, 구독자에게 해줄 조언을 본문에 자연스럽게 3~5문장 추가한다.",
    "제목은 강하게 쓰되 본문에서는 확인된 내용과 추정 내용을 분리한다.",
  ];
}

function cleanArticleTitle(value) {
  return cleanText(value).replace(BLOG_CATEGORY_PREFIX_PATTERN, "").replace(/\s*:\s*지금 확인할 핵심 변화$/, "");
}

function safeArticleDetail(value, fallback) {
  const text = cleanText(value)
    .replace(/\[.*?\]/g, "")
    .replace(/내 생각 추가 자리/g, "")
    .replace(/발행 전에? 확인한다\.?/g, "")
    .replace(/순서로 정리한다\.?/g, "")
    .replace(/검색 노출[^.]*\./g, "")
    .trim();

  if (!text || /내 생각|자리|체크리스트|발행 전|출처|제목 후보|순서|확인 방법|문제,/.test(text)) return fallback;
  return text;
}

function buildPublicProseBlogBody(newsItem = {}) {
  const title = cleanArticleTitle(newsItem.title || "오늘 확인할 주제");
  const whyHot = safeArticleDetail(
    newsItem.whyHot,
    "콘텐츠 제작 방식과 도구 선택 기준이 조금씩 달라지고 있어서 지금 흐름을 정리해둘 필요가 있다.",
  );
  const articleAngle = safeArticleDetail(
    newsItem.blogAngle,
    "초보자도 이해할 수 있게 변화의 의미와 실제 활용 장면을 중심으로 풀어본다.",
  );

  return [
    "지금 이 변화가 눈에 들어오는 이유",
    `${title}는 단순히 새로운 기능 하나를 소개하는 이야기가 아니다. 요즘은 글쓰기, 이미지 제작, 영상 편집, 자료 조사까지 대부분의 콘텐츠 작업이 여러 도구를 오가며 진행된다. 그래서 작은 기능 변화라도 실제 작업 시간, 결과물의 완성도, 비용 부담에 영향을 줄 수 있다. 겉으로 보기에는 가벼운 소식처럼 보여도, 매일 도구를 쓰는 사람에게는 작업 흐름을 다시 살펴보게 만드는 신호가 된다.`,
    `${whyHot} 특히 초보자는 새로운 소식을 볼 때 기능 이름만 보고 넘어가기 쉽다. 하지만 중요한 것은 이름이 아니라 그 기능이 내 작업에서 어떤 시간을 줄여주는지, 어떤 부분을 더 어렵게 만드는지, 기존 방식과 비교했을 때 얻는 것이 무엇인지다. 이 관점으로 보면 이번 주제는 단순한 뉴스 요약보다 실제 사용자의 판단 기준에 가깝다.`,
    "",
    "콘텐츠 제작자가 먼저 봐야 할 부분",
    `콘텐츠 제작자에게 중요한 변화는 늘 화려한 기능보다 반복 작업을 줄여주는 부분에서 시작된다. 블로그 글을 쓰는 사람은 자료 조사와 초안 정리에 시간이 많이 들어가고, 쇼츠나 영상 콘텐츠를 만드는 사람은 제목, 자막, 썸네일, 설명문을 여러 번 다듬어야 한다. ${title}라는 주제를 볼 때도 같은 기준을 적용하면 된다. 이 변화가 내 작업에서 가장 귀찮았던 과정을 줄여주는지, 아니면 단순히 신기한 기능으로 끝나는지를 구분해야 한다.`,
    `${articleAngle} 예를 들어 글쓰기 도구라면 문장을 예쁘게 바꾸는 것보다 자료를 놓치지 않게 정리해주는지가 더 중요할 수 있다. 영상 도구라면 화려한 효과보다 자막을 빠르게 고치고 여러 버전을 비교하기 쉬운지가 더 중요하다. 자동화 도구라면 한 번 실행했을 때 결과가 그럴듯한지보다, 매일 반복해도 안정적으로 같은 수준을 유지하는지가 더 중요하다.`,
    "",
    "초보자가 헷갈리기 쉬운 지점",
    `처음 이런 변화를 접하면 무엇이 진짜 중요한지 헷갈리기 쉽다. 발표 문구는 보통 가능성을 크게 보여주지만, 실제 사용자는 자신의 환경에서 되는지부터 봐야 한다. 같은 기능이라도 무료 사용자와 유료 사용자에게 다르게 열릴 수 있고, 한국어 작업에서는 결과 품질이 다르게 느껴질 수 있다. 그래서 ${title}를 볼 때도 과장된 기대보다 실제 적용 장면을 먼저 떠올리는 편이 좋다.`,
    "또 하나 헷갈리는 부분은 속도와 품질을 같은 의미로 받아들이는 것이다. 빠르게 결과가 나온다고 해서 바로 좋은 콘텐츠가 되는 것은 아니다. 반대로 결과가 조금 느리더라도 수정하기 쉽고, 내가 원하는 말투로 바꾸기 쉽고, 반복해서 쓸 수 있다면 실전에서는 더 가치가 있을 수 있다. 초보자에게 필요한 것은 가장 강력한 도구를 고르는 일이 아니라, 매일 부담 없이 계속 쓸 수 있는 기준을 찾는 일이다.",
    "",
    "블로그 글쓰기 흐름에서 달라지는 점",
    `네이버 블로그를 운영하는 사람이라면 ${title}를 단순한 기술 소식으로만 볼 필요는 없다. 블로그에서는 독자가 결국 "그래서 내가 뭘 얻을 수 있지?"라는 답을 찾는다. 도구 변화가 글감 발굴, 자료 정리, 제목 작성, 본문 구성, 댓글 대응 중 어디에 영향을 주는지 풀어주면 훨씬 읽기 쉬운 글이 된다. 이때 중요한 것은 기능을 나열하는 것이 아니라, 독자의 하루 작업에 어떤 변화가 생기는지 설명하는 것이다.`,
    "예를 들어 블로그 글 하나를 만들 때 가장 오래 걸리는 부분이 자료 조사라면, 새 도구가 검색과 요약을 얼마나 도와주는지가 핵심이다. 제목을 고르는 데 시간이 오래 걸린다면 여러 제목 문안을 빠르게 비교할 수 있는지가 중요하다. 본문을 쓰다 막히는 경우가 많다면 문단 흐름을 자연스럽게 이어주는 기능이 중요하다. 이렇게 실제 작업 단계와 연결하면 글이 단순 정보가 아니라 바로 써먹을 수 있는 콘텐츠가 된다.",
    "",
    "독자가 글에서 기대하는 것",
    `독자가 ${title} 같은 글을 클릭했을 때 기대하는 것은 거창한 기술 설명이 아니다. 대부분은 지금 이 변화가 나와 관련이 있는지, 오늘 쓰는 도구 선택에 영향을 주는지, 콘텐츠를 만들 때 시간을 줄여줄 수 있는지를 알고 싶어 한다. 그래서 본문은 어려운 용어를 앞세우기보다 실제 사용자가 느낄 변화를 먼저 보여줘야 한다. 독자가 자신의 상황을 떠올릴 수 있어야 글을 끝까지 읽는다.`,
    "예를 들어 매일 블로그 글을 쓰는 사람은 새 기능이 글감을 찾는 속도를 높여주는지 궁금해한다. 쇼츠를 만드는 사람은 자막과 썸네일을 더 빠르게 다듬을 수 있는지 궁금해한다. 업무 자동화를 하는 사람은 반복 입력이나 자료 정리를 얼마나 줄일 수 있는지 궁금해한다. 이렇게 독자의 질문을 문단 안에서 자연스럽게 풀어주면 글이 단순 정보 전달을 넘어 실제 판단에 도움을 주는 콘텐츠가 된다.",
    "",
    "좋아 보이는 기능보다 중요한 기준",
    "새로운 도구나 기능을 볼 때 가장 먼저 눈에 들어오는 것은 화려한 결과물이다. 하지만 실제로 오래 쓰게 되는 도구는 대개 덜 화려해도 안정적인 쪽이다. 한 번은 놀라운 결과를 만들지만 다음에는 전혀 다른 품질이 나오는 도구보다, 매번 비슷한 수준으로 결과를 내주는 도구가 콘텐츠 제작자에게 더 도움이 된다. 특히 블로그처럼 꾸준히 쌓아가는 채널에서는 안정성이 클릭 한 번의 신기함보다 중요하다.",
    "비용도 빼놓을 수 없다. AI 도구는 무료로 시작해도 사용량이 늘면 비용이 붙는 경우가 많다. 그래서 기능이 좋아 보인다고 바로 모든 작업을 맡기기보다, 내가 자주 쓰는 작업에만 먼저 적용해보는 방식이 현실적이다. 글감 정리, 글 작성, 제목 다듬기처럼 반복되는 작업부터 적용하면 비용 대비 효과를 판단하기 쉽다. 결국 좋은 도구는 모든 일을 대신해주는 도구가 아니라, 내가 자주 막히는 부분을 덜어주는 도구다.",
    "",
    "운영자 관점에서 남는 차이",
    "채널을 운영하는 사람에게 가장 큰 차이는 결과물 하나가 아니라 운영 리듬에서 생긴다. 같은 품질의 글을 더 빨리 만들 수 있으면 남는 시간으로 자료를 더 찾아볼 수 있고, 썸네일이나 제목을 더 차분히 다듬을 수 있고, 댓글 반응을 보며 다음 글감을 고를 수도 있다. 도구 변화는 이렇게 눈에 잘 보이지 않는 운영 시간을 바꾸는 쪽에서 진짜 효과가 드러난다.",
    "반대로 도구가 아무리 좋아 보여도 운영 리듬을 흐트러뜨리면 오래 쓰기 어렵다. 매번 설정이 복잡하거나 결과를 고치는 시간이 너무 오래 걸리면 결국 손이 가지 않는다. 그래서 새로운 변화는 기능 이름보다 내 루틴에 자연스럽게 들어오는지를 기준으로 보는 편이 낫다. 블로그든 영상이든 꾸준히 운영하는 채널에서는 한 번의 놀라운 결과보다 매일 쓸 수 있는 편안함이 더 큰 자산이 된다.",
    "",
    "실제 활용 장면으로 보면 더 선명해진다",
    `${title}를 실제 활용 장면으로 바꿔보면 그림이 더 선명해진다. 블로그 운영자는 오늘의 이슈를 발견한 뒤 핵심 내용을 정리하고, 독자가 궁금해할 만한 흐름으로 바꾸고, 자신의 경험을 섞어 글을 완성한다. 이 과정에서 도구가 도와줄 수 있는 부분은 많지만, 최종 판단까지 모두 맡기는 것은 위험하다. 어떤 문장이 내 독자에게 맞는지, 어떤 표현이 과장처럼 보이는지, 어떤 예시가 내 채널과 맞는지는 운영자가 직접 결정해야 한다.`,
    "그래서 AI 도구를 잘 쓰는 사람은 결과를 그대로 믿기보다 좋은 재료로 활용한다. 첫 문단이 약하면 더 강한 문제 제기로 바꾸고, 설명이 딱딱하면 실제 사용 장면을 넣고, 정보가 부족하면 자신의 경험을 더한다. 이렇게 쓰면 글이 기계적으로 보이지 않고, 독자가 읽었을 때 사람의 판단이 들어간 콘텐츠처럼 느껴진다. 블로그에서 오래 읽히는 글은 대개 정보와 경험이 같이 들어간 글이다.",
    "",
    "앞으로 봐야 할 흐름",
    "앞으로 콘텐츠 제작 도구는 더 빠르고 더 자동화된 방향으로 움직일 가능성이 크다. 하지만 속도가 빨라질수록 사람의 역할이 사라진다기보다, 무엇을 선택하고 어떻게 다듬을지의 역할이 더 중요해진다. 도구가 초안을 만들 수는 있어도, 내 채널의 방향과 독자의 눈높이를 이해하는 것은 여전히 운영자의 몫이다. 그래서 지금 필요한 능력은 새로운 기능을 무작정 따라가는 것이 아니라, 내 작업에 맞는 기능만 골라 쓰는 판단력이다.",
    `${title}도 그런 흐름 안에서 보면 훨씬 현실적으로 이해할 수 있다. 새로운 변화가 나올 때마다 모든 것을 바꾸려 하기보다, 내 작업에서 시간이 오래 걸리는 부분 하나를 골라 적용해보는 편이 좋다. 그렇게 작은 변화부터 쌓이면 글쓰기 속도는 빨라지고, 반복 작업의 피로는 줄어들고, 콘텐츠의 방향은 더 선명해진다. 결국 도구를 잘 쓰는 사람은 도구에 끌려가는 사람이 아니라, 필요한 부분만 가져와 자신의 방식으로 바꾸는 사람이다.`,
  ].join("\n\n");
}

function buildLocalBlogPackage(newsItem, options = {}) {
  const includeImages = options.includeImages !== false;
  const cleanTitle = cleanArticleTitle(newsItem.title);
  const title = `${cleanTitle}: 지금 확인할 핵심 변화`;
  const sourceLine = `${newsItem.sourceName}(${newsItem.date})`;
  const titleCandidates = buildDefaultTitleCandidates(newsItem);
  const metaDescription = `${newsItem.title} 내용을 확인 기준과 실전 적용 관점으로 정리하고, 네이버 블로그에 바로 옮기기 쉬운 원고로 안내합니다.`;
  const thumbnailCopy = [
    `${newsItem.title}\n지금 확인할 핵심 변화`,
    "공식 출처 기준\n체크 포인트 5가지",
    "블로그에 바로 넣을\n이미지 위치까지 정리",
  ];
  const intro = includeImages
    ? `${cleanTitle}는 오늘 바로 체크해볼 만한 주제다. 핵심은 제목 자체보다, 이 내용이 실제 글쓰기와 콘텐츠 제작 흐름에 어떤 영향을 주는지다. 아래 글은 네이버 블로그에 붙여넣은 뒤 직접 경험과 캡처를 추가하기 쉽게 구성한 원고다.`
    : `${cleanTitle}는 콘텐츠 제작자와 블로그 운영자가 오늘 흐름을 이해할 때 참고할 만한 주제다. 겉으로 보이는 기능보다 실제 작업 흐름에 어떤 변화가 생기는지 중심으로 살펴보는 것이 중요하다.`;
  const body = includeImages ? stripInlineImageInstructions(enhanceNaverBlogBody([
    "## 한눈에 보는 핵심 변화",
    `${newsItem.title}에서 먼저 볼 부분은 제목 자체보다 실제 사용자가 무엇을 다시 확인해야 하는지다. ${newsItem.summary || "확인 가능한 자료를 기준으로 변화, 대상 사용자, 적용 시점을 나눠서 확인해야 한다."} 이 주제는 제목만 보면 크게 느껴질 수 있지만, 블로그 글에서는 독자가 바로 판단할 수 있도록 핵심 변화, 적용 대상, 주의할 제한사항을 분리해주는 게 중요하다.`,
    "",
    "[이미지 1 삽입 위치: 도입부 바로 아래에 16:9 썸네일 또는 핵심 변화 요약 이미지를 넣는다. 캡션은 '공식 발표 기준으로 정리한 핵심 변화'처럼 출처 기반임을 보여준다.]",
    "",
    "## 왜 지금 확인해야 하나",
    `${newsItem.whyHot || "도구 선택, 비용, 작업 속도에 영향을 줄 수 있는 변화라서 지금 확인할 가치가 있다."} 특히 콘텐츠 제작이나 자동화 도구를 자주 쓰는 사람은 기능, 가격 정책, 제한 조건, 제공 범위가 바뀌면 작업 방식도 같이 바뀐다. 예를 들어 글쓰기, 이미지 제작, 영상 편집, 리서치 정리처럼 반복 작업이 많은 경우에는 작은 변경도 체감 차이가 생길 수 있다.`,
    "",
    "블로그 독자 입장에서는 '무슨 일이 있었나'보다 '내가 지금 뭘 확인해야 하나'가 더 중요하다. 그래서 이 글은 단순 뉴스 요약이 아니라 실제로 확인해야 할 항목을 체크리스트 형태로 정리한다. 네이버 검색에서 오래 읽히는 글은 보통 출처, 날짜, 질문형 소제목, 직접 경험이 같이 들어가야 독자가 바로 판단하기 쉽다.",
    "",
    "## 핵심 내용",
    `공식 출처 기준으로 확인한 내용은 ${sourceLine}에서 다시 확인할 수 있다. 이번 글에서 다룰 핵심은 다음 세 가지다.`,
    "",
    "1. 어떤 기능이나 발표가 새로 확인됐는지",
    "2. 일반 사용자와 콘텐츠 제작자에게 어떤 의미가 있는지",
    "3. 실제 적용 전에 무엇을 조심해야 하는지",
    "",
    "이 순서로 정리하면 독자가 처음 보는 내용이라도 흐름을 따라오기 쉽다. 낯선 용어나 플랫폼 변화는 원문을 그대로 옮기면 읽는 사람이 금방 이탈한다. 따라서 본문에서는 용어 설명을 길게 늘리기보다, 실제 사용 장면과 확인 포인트를 먼저 보여주는 편이 낫다.",
    "",
    "[이미지 2 삽입 위치: '핵심 내용' 다음에 간단한 표/다이어그램 이미지를 넣는다. 예: 변경 전/변경 후, 확인할 항목 3가지, 사용자 영향도.]",
    "",
    "## 콘텐츠 제작자가 볼 포인트",
    `${newsItem.blogAngle || "초보자 기준으로 무엇이 달라지는지, 바로 써볼 만한 사용 장면은 무엇인지 정리한다."} 예를 들어 블로그 자동화 관점에서는 뉴스 하나를 그대로 요약하는 것보다 '내가 이걸로 어떤 글을 쓸 수 있나'까지 보여주는 편이 좋다. 독자가 바로 따라 할 수 있는 포인트는 다음과 같다.`,
    "",
    "- 공식 출처에서 발표 날짜와 기능 이름을 먼저 확인한다.",
    "- 실제 사용 가능 여부, 가격, 제한사항을 따로 확인한다.",
    "- 내 작업 루틴에서 바뀌는 부분을 한 문단으로 정리한다.",
    "- 직접 써본 화면이나 캡처를 본문 중간에 넣어 경험성을 보강한다.",
    "",
    "이렇게 쓰면 단순 번역 뉴스가 아니라 실사용 기준의 정보성 글이 된다. 네이버 블로그에서는 독자가 '그래서 내가 뭘 하면 되지?'라는 답을 빨리 찾을수록 체류 시간이 좋아지고, 글의 신뢰도도 올라간다.",
    "",
    "## 직접 확인해볼 체크리스트",
    "아래 항목은 발행 전에 직접 확인하는 게 좋다.",
    "",
    "1. 공식 페이지에서 같은 제목이나 관련 발표가 실제로 보이는가?",
    "2. 날짜가 오래된 자료가 아닌가?",
    "3. 가격, 사용 제한, 제공 지역이 바뀐 부분은 없는가?",
    "4. 내가 직접 테스트한 화면이나 사용 메모를 넣었는가?",
    "5. 과장된 표현 없이 '확인 필요', '공식 출처 기준' 같은 안전한 표현을 썼는가?",
    "",
    "[이미지 3 삽입 위치: 체크리스트 아래에 실제 확인 화면 캡처 또는 '공식 출처 확인 순서' 이미지를 넣는다. 캡션은 '발행 전 공식 출처에서 다시 확인할 항목'으로 둔다.]",
    "",
    "## 헷갈리기 쉬운 점",
    "새로운 도구나 트렌드는 공개 직후 여러 해석이 섞이기 쉽다. 그래서 본문에서는 아직 확인되지 않은 성능, 수익, 자동화 효과를 단정하지 않는 게 좋다. 특히 '이제 누구나 자동으로 돈을 번다', '모든 상황에서 이 방법이 더 낫다' 같은 표현은 피해야 한다. 대신 어떤 사용자에게 유용할 수 있는지, 어떤 조건에서 다시 확인해야 하는지로 정리하면 글이 훨씬 안정적이다.",
    "",
    "또 하나 중요한 점은 출처 링크만 넣는다고 글이 충분해지는 것은 아니라는 점이다. 출처 링크, 최신 확인 날짜, 직접 경험, 캡처 설명, 질문형 소제목이 같이 있어야 독자가 글을 정보성 자료로 받아들이기 쉽다. 그래서 아래 Q&A 섹션을 본문 하단에 넣어 검색 의도에 맞춰 정리한다.",
    "",
    "## Q&A 검색 의도",
    "Q. 이 주제는 누구에게 중요할까?",
    "A. 글쓰기, 업무 자동화, 콘텐츠 제작, 리서치 정리를 하는 사람에게 먼저 중요하다. 도구나 플랫폼 변화가 작업 속도와 비용에 영향을 줄 수 있기 때문이다.",
    "",
    "Q. 지금 바로 적용해도 될까?",
    "A. 바로 큰 작업에 적용하기보다 공식 출처의 제한사항과 가격을 확인한 뒤 작은 작업부터 테스트하는 편이 안전하다.",
    "",
    "Q. 블로그 글에는 무엇을 추가해야 할까?",
    "A. 공식 출처 링크, 최신 확인 날짜, 직접 테스트한 화면, 사용 후 느낀 점, 변경 전후 비교를 추가하면 글의 신뢰도가 높아진다.",
    "",
    "[이미지 4 삽입 위치: Q&A 위 또는 아래에 '독자가 궁금해할 질문 3개' 카드형 이미지를 넣는다. 모바일에서도 읽히도록 텍스트는 3줄 이하로 제한한다.]",
    "",
    "## 마무리",
    `${newsItem.title}은 단순히 새 소식 하나를 소비하는 데서 끝낼 내용이 아니다. 콘텐츠 제작이나 자동화 도구를 자주 쓰는 사람이라면 이 주제가 내 작업 방식, 제작 루틴, 비용 구조에 어떤 영향을 주는지 확인할 필요가 있다. 다만 확인되지 않은 내용까지 확대 해석하지 말고, 출처와 날짜를 확인한 뒤 직접 경험을 추가하는 방식으로 글을 완성하는 게 좋다.`,
    "",
    "[이미지 5 삽입 위치: 마무리와 출처 사이에 '최신 확인 날짜 + 공식 출처' 요약 카드를 넣는다. 캡션은 '발행 전 마지막으로 확인할 공식 출처와 날짜'로 둔다.]",
    "",
    "## 출처 및 최신 확인 날짜",
    `최신 확인 날짜: ${dateKey()}`,
    `${sourceLine}: ${newsItem.sourceUrl}`,
  ].join("\n"), newsItem, { includeImages }), { keepImages: includeImages }) : buildPublicProseBlogBody(newsItem);
  const imageSlots = includeImages ? buildDefaultImageSlots(newsItem) : [];
  const citationChecklist = buildDefaultCitationChecklist(newsItem);
  const blogPackage = {
    title,
    titleCandidates,
    metaDescription,
    thumbnailCopy,
    intro,
    body,
    summary: [
      `${newsItem.sourceName} 기준 ${newsItem.date}에 확인한 주제다.`,
      newsItem.whyHot || "AI 사용자에게 작업 방식 변화를 줄 수 있는 항목이다.",
      "본문에서는 기능 변화, 활용 포인트, 주의할 점을 나눠 정리했다.",
    ],
    qa: includeImages
      ? [
          {
            question: "이 주제는 누구에게 중요할까?",
            answer: "글쓰기, 업무 자동화, 콘텐츠 제작을 하는 사람에게 먼저 확인할 만하다.",
          },
          {
            question: "바로 적용해도 될까?",
            answer: "공식 출처의 제한사항과 가격을 확인한 뒤 작은 작업부터 테스트하는 편이 안전하다.",
          },
          {
            question: "블로그에 그대로 붙여넣어도 될까?",
            answer: "원고는 그대로 옮길 수 있지만 발행 전에는 직접 확인한 화면, 내 생각, 캡처 설명을 최소 한 단락 추가하는 것이 좋다.",
          },
        ]
      : [],
    sources: [{ name: newsItem.sourceName, url: newsItem.sourceUrl, date: newsItem.date }],
    safetyNotes: buildDefaultSafetyNotes(newsItem),
    imagePrompts: includeImages ? imageSlots.map((slot) => slot.prompt) : [],
    imageSlots,
    citationChecklist,
  };

  return finalizeBlogPackage(blogPackage);
}

function enhanceNaverBlogBody(body, newsItem, options = {}) {
  const includeImages = options.includeImages !== false;
  const sourceName = cleanText(newsItem.sourceName || "공식 출처");
  const sourceUrl = normalizeUrl(newsItem.sourceUrl || "");
  const checkedDate = dateKey();
  const existingBody = String(body || "").trim();
  const imageSlots = [
    "[이미지 1 삽입 위치] 도입부 바로 아래: 이번 뉴스의 핵심 변화 3가지를 한눈에 보여주는 16:9 대표 이미지",
    "[이미지 2 삽입 위치] 핵심 내용 설명 뒤: 바뀐 점과 확인할 점을 비교하는 표 형태 이미지",
    "[이미지 3 삽입 위치] 체크리스트 단락 뒤: 공식 출처에서 다시 확인해야 할 항목을 정리한 이미지",
    "[이미지 4 삽입 위치] Q&A 앞: 독자가 자주 묻는 질문 3가지를 카드처럼 정리한 이미지",
    "[이미지 5 삽입 위치] 출처 박스 바로 위: 최신 확인 날짜와 공식 출처를 강조하는 마무리 이미지",
  ];

  const naverReadySections = [
    "",
    "## 네이버 블로그에 붙여넣기 전 보강하면 좋은 부분",
    "이 글은 바로 발행할 수 있는 원고지만, 네이버 블로그에서는 작성자의 실제 확인 과정이 들어가면 훨씬 자연스럽다. 발행 전에는 공식 페이지를 열어본 화면, 직접 테스트한 짧은 메모, 사용 전후로 달라진 점을 한두 문단 추가하는 것이 좋다. 특히 정보성 글은 단순 요약만 있으면 비슷한 글과 구분되기 어렵기 때문에, 본인이 어떤 기준으로 이 주제를 중요하게 봤는지 적어주는 편이 좋다.",
    "",
    "[내 생각 추가 자리] 이 문단에는 직접 확인한 화면, 사용해본 느낌, 구독자에게 특히 조심하라고 말하고 싶은 부분을 5~7문장으로 적는다. 예: 저는 이 소식을 보고 기능 이름보다 실제 사용 제한과 가격 조건을 먼저 확인했습니다. 블로그에 붙여넣기 전에는 이 예시 문장을 본인의 경험으로 바꾸는 것이 좋습니다.",
    "",
    "예를 들어 아래 문장을 본문 중간에 추가할 수 있다. '저는 이 발표를 확인하면서 가격, 사용 제한, 실제 적용 가능한 작업을 먼저 봤습니다. 기능 이름보다 중요한 것은 지금 내가 쓰는 글쓰기, 이미지 제작, 자동화 작업에 바로 영향을 주는지였습니다.' 이런 식의 직접 확인 문장이 들어가면 글이 단순 AI 요약처럼 보이지 않는다.",
    "",
    ...(includeImages
      ? [
          "## 이미지 삽입 위치 정리",
          ...imageSlots,
          "",
          "이미지는 전부 넣을 필요는 없지만, 대표 이미지 1장과 본문 중간 이미지 2장 정도는 넣는 편이 읽는 흐름이 좋아진다. 대표 이미지는 제목을 강하게 보여주고, 본문 이미지는 정보를 설명하는 역할을 맡기면 된다. 네이버 블로그에서는 긴 글을 그대로 붙여넣으면 중간 이탈이 생길 수 있으니, 소제목 2~3개마다 이미지나 표를 끼워 넣는 방식이 더 안정적이다.",
          "",
        ]
      : []),
    "## 검색 인용을 의식한 문장",
    "검색 노출과 인용 여부는 플랫폼 상황에 따라 달라집니다. 이 글은 공식 출처와 최신 확인 날짜를 바탕으로 발행 전 검수를 돕는 수동 발행 보조 초안입니다.",
    `${newsItem.title} 관련 글을 쓸 때는 '${sourceName} 기준으로 확인했다'는 문장을 남기는 것이 좋다. 이 글의 기준 출처는 ${sourceName}이며, 최신 확인 날짜는 ${checkedDate}이다. 다만 검색 노출이나 인용을 보장할 수는 없으므로, 글 안에서는 과장된 표현보다 출처와 확인 기준을 분명히 적는 방향이 안전하다.`,
    "",
    "검색 사용자가 궁금해할 만한 질문도 본문에 직접 넣는 것이 좋다. '이 소식이 AI 도구 사용자에게 왜 중요한가?', '지금 바로 적용해도 되는가?', '공식 발표에서 아직 확인해야 할 점은 무엇인가?'처럼 질문형 소제목을 넣으면 독자가 원하는 답을 빠르게 찾을 수 있다.",
    "",
    "## 발행 전 체크",
    `- 공식 출처: ${sourceName}${sourceUrl ? ` (${sourceUrl})` : ""}`,
    `- 최신 확인 날짜: ${checkedDate}`,
    "- 아직 확인되지 않은 성능, 수익, 자동화 효과를 단정하지 않았는지 확인",
    "- 직접 확인한 화면, 사용 후기, 캡처 설명을 1개 이상 추가",
    "- 본문 중간에 이미지 삽입 위치를 실제 이미지로 교체",
    "- 제목 후보 중 검색 의도와 가장 가까운 제목을 선택",
    "- 마지막에 출처와 확인 날짜를 다시 한 번 표시",
  ];

  return `${existingBody}\n${naverReadySections.join("\n")}`;
}

function normalizeBlogPackage(value = {}, newsItem, options = {}) {
  const includeImages = options.includeImages !== false;
  const source = { name: newsItem.sourceName, url: newsItem.sourceUrl, date: newsItem.date };
  const fallback = buildLocalBlogPackage(newsItem, { includeImages });
  const blogPackage = {
    title: cleanText(value.title || `${newsItem.title}: 핵심 정리`),
    titleCandidates: normalizeStringList(value.titleCandidates || value.title_candidates || value.titles).slice(0, 10),
    metaDescription: cleanText(value.metaDescription || value.meta_description || value.description || ""),
    thumbnailCopy: normalizeStringList(value.thumbnailCopy || value.thumbnail_copy || value.thumbnailText || value.thumbnail_text).slice(0, 5),
    intro: cleanText(value.intro || ""),
    body: String(value.body || "").trim(),
    summary: normalizeStringList(value.summary).slice(0, 5),
    qa: normalizeQaList(value.qa).slice(0, 5),
    sources: normalizeSources(value.sources, source),
    safetyNotes: normalizeStringList(value.safetyNotes || value.safety_notes || value.cautions || value.cautionNotes).slice(0, 6),
    imagePrompts: normalizeStringList(value.imagePrompts || value.images || value.image_prompts).slice(0, 5),
    imageSlots: normalizeImageSlots(value.imageSlots || value.image_slots).slice(0, 6),
    citationChecklist: normalizeStringList(value.citationChecklist || value.citation_checklist || value.trustChecks).slice(0, 8),
  };

  if (!blogPackage.summary.length) blogPackage.summary = fallback.summary;
  if (blogPackage.titleCandidates.length < 10) blogPackage.titleCandidates = fallback.titleCandidates;
  if (!blogPackage.metaDescription || blogPackage.metaDescription.length < 60 || blogPackage.metaDescription.length > 180) {
    blogPackage.metaDescription = fallback.metaDescription;
  }
  if (!blogPackage.thumbnailCopy.length) blogPackage.thumbnailCopy = fallback.thumbnailCopy;
  if (blogPackage.qa.length < 3) blogPackage.qa = fallback.qa;
  if (blogPackage.safetyNotes.length < 3) blogPackage.safetyNotes = fallback.safetyNotes || buildDefaultSafetyNotes(newsItem);
  if (includeImages && blogPackage.imageSlots.length < 5) blogPackage.imageSlots = fallback.imageSlots;
  if (includeImages && !blogPackage.imagePrompts.length) blogPackage.imagePrompts = blogPackage.imageSlots.map((slot) => slot.prompt);
  if (!includeImages) {
    blogPackage.imageSlots = [];
    blogPackage.imagePrompts = [];
  }
  if (!blogPackage.citationChecklist.length) blogPackage.citationChecklist = fallback.citationChecklist;
  if (!blogPackage.intro) blogPackage.intro = fallback.intro;
  if (!blogPackage.body || blogPackage.body.length < 4500 || blogPackage.body.length > 7000) blogPackage.body = fallback.body;
  if (!includeImages) blogPackage.body = stripInlineImageInstructions(blogPackage.body);

  return finalizeBlogPackage(blogPackage);
}

function finalizeBlogPackage(blogPackage) {
  const publishQuality = analyzeBlogPublishQuality(blogPackage);
  const finalPackage = {
    ...blogPackage,
    publishQuality,
  };

  return {
    ...finalPackage,
    copyText: formatBlogPackageCopyText(finalPackage),
  };
}

function analyzeBlogPublishQuality(blogPackage = {}) {
  const body = String(blogPackage.body || "");
  const intro = String(blogPackage.intro || "");
  const titleCandidates = blogPackage.titleCandidates || [];
  const qa = blogPackage.qa || [];
  const sources = blogPackage.sources || [];
  const imageSlots = blogPackage.imageSlots || [];
  const imagePrompts = blogPackage.imagePrompts || [];
  const citationChecklist = blogPackage.citationChecklist || [];
  const bodyLength = body.length;
  const expectsImages = imageSlots.length > 0 || imagePrompts.length > 0;
  const sourceWithDateCount = sources.filter((source) => source.url && /^\d{4}-\d{2}-\d{2}$/.test(String(source.date || ""))).length;
  const latestDateInBody = /최신\s*확인\s*날짜|업데이트\s*날짜|\d{4}-\d{2}-\d{2}/.test(`${intro}\n${body}`);
  const checks = [
    buildPublishQualityCheck({
      id: "hookStrength",
      label: "훅 강도",
      score: scoreHookStrength({ titleCandidates, intro, body }),
      detail: "첫 문단과 제목 후보의 클릭 유도력",
      fixText: "보완 문장: 첫 3문장 안에 왜 지금 봐야 하는지, 누가 바로 써먹을 수 있는지, 읽고 나면 무엇을 얻는지를 한 번에 넣으세요.",
    }),
    buildPublishQualityCheck({
      id: "popularBlogPattern",
      label: "인기 블로그형 구조",
      score: scorePopularBlogPattern(body),
      detail: "핵심 답, 번호형 소제목, 체크리스트, Q&A, 출처 흐름",
      fixText: "보완 문장: 상단 핵심 답, 번호형 소제목, 체크리스트, Q&A, 출처 박스를 순서대로 추가하세요.",
    }),
    buildPublishQualityCheck({
      id: "bodyLength",
      label: "글자 수",
      score: scoreBodyLength(bodyLength),
      detail: `본문 ${bodyLength}자`,
      fixText: "보완 문장: 본문을 4,500~7,000자 범위로 맞추고, 중간 소제목마다 확인 포인트와 이미지 삽입 위치를 2~3문장 추가하세요.",
    }),
    buildPublishQualityCheck({
      id: "titleCandidates",
      label: "제목 후보",
      score: titleCandidates.length >= 10 ? 96 : titleCandidates.length >= 5 ? 84 : titleCandidates.length >= 3 ? 74 : 45,
      detail: `제목 후보 ${titleCandidates.length}개`,
      fixText: "보완 문장: 검색어가 들어간 제목, 질문형 제목, 출처 기준 제목, 초보자용 제목을 섞어 최소 10개로 나눠 추가하세요.",
    }),
    buildPublishQualityCheck({
      id: "introStrength",
      label: "도입부 강도",
      score: scoreIntro(intro),
      detail: `도입부 ${intro.length}자`,
      fixText: "보완 문장: 도입부 첫 문장에 '이 뉴스를 지금 확인해야 하는 사람'과 '발행 전 다시 볼 포인트'를 한 줄로 추가하세요.",
    }),
    buildPublishQualityCheck({
      id: "qa",
      label: "Q&A",
      score: qa.length >= 2 ? 92 : qa.length === 1 ? 70 : 35,
      detail: `Q&A ${qa.length}개`,
      fixText: "보완 문장: '누구에게 중요한가', '바로 적용해도 되는가'처럼 검색자가 묻는 질문 2개 이상을 Q&A로 추가하세요.",
    }),
    buildPublishQualityCheck({
      id: "sources",
      label: "출처 표시",
      score: sourceWithDateCount >= 1 ? 95 : sources.length >= 1 ? 72 : 35,
      detail: `출처 ${sources.length}개, 날짜 포함 ${sourceWithDateCount}개`,
      fixText: "보완 문장: 공식 출처 URL과 발표일을 출처 박스에 함께 남기고, 2차 보도만 있으면 공식 링크를 추가하세요.",
    }),
    buildPublishQualityCheck({
      id: "freshDate",
      label: "최신 날짜",
      score: latestDateInBody && sourceWithDateCount >= 1 ? 94 : sourceWithDateCount >= 1 ? 78 : 45,
      detail: latestDateInBody ? "본문에 최신 확인 날짜 표시" : "본문 최신 날짜 보강 필요",
      fixText: "보완 문장: 본문 하단에 '최신 확인 날짜: 오늘 날짜 기준으로 공식 출처를 다시 확인했습니다.' 문장을 추가하세요.",
    }),
    expectsImages
      ? buildPublishQualityCheck({
          id: "imageSlots",
          label: "이미지 위치",
          score:
            imageSlots.length >= 5 && imageSlots.every((slot) => slot.afterSection && slot.caption && slot.alt)
              ? 94
              : imageSlots.length >= 3
                ? 76
                : 45,
          detail: `이미지 위치 ${imageSlots.length}개`,
          fixText: "보완 문장: 도입부, 핵심 내용, 체크리스트, Q&A, 출처 앞에 넣을 이미지 위치와 캡션, alt 문구를 추가하세요.",
        })
      : buildPublishQualityCheck({
          id: "pasteReadyBody",
          label: "복붙 원고 상태",
          score: /이미지\s*\d*\s*삽입\s*위치|이미지\s*프롬프트|image\s*(slot|prompt)/i.test(body) ? 55 : 96,
          detail: "본문 내 이미지 위치 문구 제거",
          fixText: "보완 문장: 본문에서 이미지 삽입 위치, 이미지 프롬프트, 내부 작업 지시 문구를 제거하세요.",
        }),
    buildPublishQualityCheck({
      id: "citationReadiness",
      label: "검색 인용 준비",
      score: scoreCitationReadiness({ body, citationChecklist, sources, imageSlots, expectsImages }),
      detail: `체크 ${citationChecklist.length}개`,
      fixText: "보완 문장: 검색 인용을 보장하지 말고, 공식 출처·최신 날짜·질문형 소제목·직접 경험 문장을 각각 한 번씩 본문에 추가하세요.",
    }),
  ];
  const score = Math.round(checks.reduce((sum, check) => sum + check.score, 0) / checks.length);
  const recommendations = checks
    .filter((check) => check.score < 85)
    .map((check) => ({
      id: check.id,
      label: check.label,
      fixText: check.fixText,
    }));

  return {
    score,
    summary: score >= 90 ? "발행 직전 사실 확인만 남은 상태" : score >= 80 ? "보완 문장 몇 개를 추가하면 안정적인 상태" : "발행 전 핵심 보강이 필요한 상태",
    checks,
    recommendations,
  };
}

function buildPublishQualityCheck({ id, label, score, detail, fixText }) {
  const safeScore = clampScore(score);

  return {
    id,
    label,
    score: safeScore,
    status: safeScore >= 85 ? "ok" : safeScore >= 70 ? "warn" : "fix",
    detail,
    fixText,
  };
}

function scoreBodyLength(length) {
  if (length >= 4500 && length <= 7000) return 96;
  if (length >= 3500 && length < 4500) return 78;
  if (length > 7000 && length <= 8200) return 74;
  if (length >= 2200) return 58;
  return 35;
}

function scoreIntro(intro) {
  const text = cleanText(intro);
  let score = 35;

  if (text.length >= 80) score += 30;
  else if (text.length >= 45) score += 18;
  else if (text.length >= 20) score += 10;

  if (/왜|지금|확인|중요|체크|영향/.test(text)) score += 15;
  if (/공식|출처|날짜|제한|주의/.test(text)) score += 12;
  if (/독자|사용자|콘텐츠|블로그|업무/.test(text)) score += 8;

  return clampScore(score);
}

function scoreHookStrength({ titleCandidates = [], intro = "", body = "" } = {}) {
  const firstText = cleanText(`${intro} ${String(body || "").slice(0, 500)}`);
  let score = 35;

  if ((titleCandidates || []).length >= 10) score += 12;
  if ((titleCandidates || []).some((title) => /왜|방법|정리|체크|주의|핵심|지금|\d/.test(String(title)))) score += 16;
  if (firstText.length >= 120) score += 16;
  else if (firstText.length >= 70) score += 10;
  if (/왜|지금|바로|먼저|핵심|주의|체크|얻을 수|달라지는/.test(firstText)) score += 22;
  if (/누구에게|초보자|사용자|블로그|콘텐츠|업무|제작자/.test(firstText)) score += 10;
  if (/안녕하세요|이 글에서는|오늘은/.test(firstText.slice(0, 80))) score -= 16;

  return clampScore(score);
}

function scorePopularBlogPattern(body) {
  const text = String(body || "");
  let score = 30;

  if (/##\s*.+/.test(text)) score += 12;
  if (/(^|\n)\s*(1\.|1\)|- )/m.test(text)) score += 12;
  if (/핵심|먼저|요약|정리/.test(text)) score += 10;
  if (/체크리스트|체크|확인/.test(text)) score += 12;
  if (/Q&A|Q\.|질문|누구에게|바로 적용/.test(text)) score += 12;
  if (/출처|공식|최신 확인 날짜|\d{4}-\d{2}-\d{2}/.test(text)) score += 12;
  if (/내 생각 추가 자리|직접|경험|테스트|캡처/.test(text)) score += 10;
  if (/이미지\s*\d*\s*삽입\s*위치|이미지\s*프롬프트/i.test(text)) score -= 14;

  return clampScore(score);
}

function scoreCitationReadiness({ body, citationChecklist, sources, imageSlots, expectsImages = true }) {
  let score = 25;
  const text = String(body || "");

  if ((sources || []).some((source) => source.url && source.date)) score += 18;
  if (/최신\s*확인\s*날짜|\d{4}-\d{2}-\d{2}/.test(text)) score += 14;
  if (/Q&A|누구에게|바로 적용|질문/.test(text)) score += 12;
  if ((citationChecklist || []).length >= 6) score += 16;
  else if ((citationChecklist || []).length >= 3) score += 9;
  if (expectsImages && (imageSlots || []).length >= 5) score += 10;
  if (!expectsImages && !/이미지\s*\d*\s*삽입\s*위치|이미지\s*프롬프트/i.test(text)) score += 10;
  if (/직접|테스트|캡처|경험/.test(text)) score += 10;
  if (/인용 보장|검색 인용 확정|무조건/.test(text)) score -= 20;

  return clampScore(score);
}

function normalizeImageAssetBlogPackage(value = {}, newsItem) {
  const sourcePackage =
    value && typeof value === "object" && !Array.isArray(value) && (value.imageSlots || value.imagePrompts)
      ? value
      : buildLocalBlogPackage(newsItem);
  const fallback = buildLocalBlogPackage(newsItem);
  const imageSlots = normalizeImageSlots(sourcePackage.imageSlots || sourcePackage.image_slots).slice(0, 5);
  const imagePrompts = normalizeStringList(sourcePackage.imagePrompts || sourcePackage.images || sourcePackage.image_prompts).slice(0, 5);

  return {
    ...fallback,
    ...sourcePackage,
    imageSlots: imageSlots.length >= 5 ? imageSlots : fallback.imageSlots,
    imagePrompts: imagePrompts.length ? imagePrompts : fallback.imagePrompts,
  };
}

function buildImageAssetPlan(blogPackage, newsItem) {
  const slots = (blogPackage.imageSlots || []).slice(0, 5);
  const fallbackSlots = buildDefaultImageSlots(newsItem);
  const completeSlots = Array.from({ length: 5 }, (_, index) => slots[index] || fallbackSlots[index]);

  return completeSlots.map((slot, index) => {
    const kind = index === 0 ? "thumbnail" : "inline";
    const filename = index === 0 ? "01-thumbnail.png" : `${String(index + 1).padStart(2, "0")}-inline-${index}.png`;
    const prompt = enhanceImagePrompt(slot.prompt || blogPackage.imagePrompts?.[index] || "", newsItem, kind);

    return {
      id: kind === "thumbnail" ? "thumbnail" : `inline-${index}`,
      kind,
      label: slot.label || `이미지 ${index + 1}`,
      filename,
      afterSection: slot.afterSection || (index === 0 ? "도입부 바로 아래" : `본문 이미지 ${index}`),
      caption: slot.caption || `${newsItem.title} 관련 이미지 ${index + 1}`,
      alt: slot.alt || `${newsItem.title} 블로그 이미지 ${index + 1}`,
      prompt,
      mimeType: "image/png",
      status: "prompt-only",
    };
  });
}

function enhanceImagePrompt(prompt, newsItem, kind) {
  const basePrompt =
    prompt ||
    (kind === "thumbnail"
      ? `16:9 editorial thumbnail for a Korean Naver blog article about ${newsItem.title}`
      : `Clean Korean Naver blog inline image explaining ${newsItem.title}`);

  return [
    basePrompt,
    `Naver blog ${kind === "thumbnail" ? "thumbnail" : "inline article"} image`,
    "clean black and white editorial UI style",
    "readable Korean text areas, no fake logos, no brand impersonation",
    `topic: ${newsItem.title}`,
  ].join(", ");
}

function normalizeStringList(value) {
  if (Array.isArray(value)) return value.map(cleanText).filter(Boolean);
  const text = String(value || "").trim();
  return text ? text.split(/\n+/).map(cleanText).filter(Boolean) : [];
}

function normalizeQaList(value) {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => ({
      question: cleanText(item.question || item.q || ""),
      answer: cleanText(item.answer || item.a || ""),
    }))
    .filter((item) => item.question && item.answer);
}

function normalizeImageSlots(value) {
  if (!Array.isArray(value)) return [];

  return value
    .map((item, index) => {
      if (typeof item === "string") {
        return {
          label: `이미지 ${index + 1}`,
          afterSection: cleanText(item),
          purpose: "본문 이해 보조",
          caption: cleanText(item),
          alt: cleanText(item),
          prompt: cleanText(item),
        };
      }

      return {
        label: cleanText(item.label || `이미지 ${index + 1}`),
        afterSection: cleanText(item.afterSection || item.location || item.position || ""),
        purpose: cleanText(item.purpose || item.reason || ""),
        caption: cleanText(item.caption || ""),
        alt: cleanText(item.alt || item.altText || ""),
        prompt: cleanText(item.prompt || item.imagePrompt || ""),
      };
    })
    .filter((item) => item.afterSection || item.prompt || item.caption);
}

function normalizeSources(value, fallback) {
  const list = Array.isArray(value) ? value : [];
  const sources = list
    .map((item) => ({
      name: cleanText(item.name || item.sourceName || "출처"),
      url: normalizeUrl(item.url || item.sourceUrl || ""),
      date: normalizeDate(item.date || ""),
    }))
    .filter((item) => item.url);

  return sources.length ? sources : [fallback];
}

function formatBlogPackageCopyText(blogPackage) {
  const hasImages = (blogPackage.imagePrompts || []).length > 0 || (blogPackage.imageSlots || []).length > 0;
  if (!hasImages) return formatPublishReadyBlogText(blogPackage);

  const titleCandidates = (blogPackage.titleCandidates || []).map((item, index) => `${index + 1}. ${item}`).join("\n");
  const thumbnailCopy = (blogPackage.thumbnailCopy || []).map((item, index) => `${index + 1}. ${item}`).join("\n");
  const summary = (blogPackage.summary || []).map((item) => `- ${item}`).join("\n");
  const qa = (blogPackage.qa || [])
    .map((item) => `Q. ${item.question}\nA. ${item.answer}`)
    .join("\n\n");
  const sources = (blogPackage.sources || [])
    .map((item) => `- ${item.name} (${item.date}): ${item.url}`)
    .join("\n");
  const images = (blogPackage.imagePrompts || []).map((item, index) => `${index + 1}. ${item}`).join("\n");
  const imageSlots = (blogPackage.imageSlots || [])
    .map(
      (item, index) =>
        `${index + 1}. ${item.label || `이미지 ${index + 1}`}\n- 넣을 위치: ${item.afterSection}\n- 역할: ${item.purpose}\n- 캡션: ${item.caption}\n- alt: ${item.alt}\n- 프롬프트: ${item.prompt}`,
    )
    .join("\n\n");
  const citationChecklist = (blogPackage.citationChecklist || []).map((item) => `- ${item}`).join("\n");
  const publishQuality = formatPublishQualityCopyText(blogPackage.publishQuality);

  return [
    "## 네이버 최종 붙여넣기용",
    "",
    "안내: AI가 초안을 생성하므로 발행 전 출처를 직접 확인하세요. 검색 노출과 인용 여부는 플랫폼 상황에 따라 달라집니다. 네이버에는 사람이 직접 올리는 수동 발행 보조 도구입니다.",
    "",
    `제목: ${blogPackage.title}`,
    "",
    blogPackage.intro,
    "",
    blogPackage.body,
    "",
    "## 이미지 삽입 위치",
    imageSlots,
    "",
    "## 발행 전 체크",
    citationChecklist,
    "",
    `# ${blogPackage.title}`,
    "",
    "## 제목 후보",
    titleCandidates,
    "",
    "## 메타 설명",
    blogPackage.metaDescription || "",
    "",
    "## 썸네일 문구",
    thumbnailCopy,
    "",
    "## 상단 3줄 요약",
    summary,
    "",
    "## 도입부",
    blogPackage.intro,
    "",
    "## 본문",
    blogPackage.body,
    "",
    "## Q&A",
    qa,
    "",
    "## 출처",
    sources,
    "",
    "## 관련 이미지 프롬프트",
    images,
    "",
    "## 이미지 삽입 위치",
    imageSlots,
    "",
    "## 검색 인용 준비 체크",
    citationChecklist,
    "",
    "## 발행 전 품질 점검",
    publishQuality,
  ].join("\n");
}

function formatPublishReadyBlogText(blogPackage) {
  const body = stripInlineImageInstructions(blogPackage.body || "");
  const hasBodyQa = /(^|\n)\s*Q\.|Q&A/.test(body);
  const qa = (blogPackage.qa || [])
    .map((item) => `Q. ${item.question}\nA. ${item.answer}`)
    .join("\n\n");
  const raw = [
    blogPackage.title || "",
    "",
    stripInlineImageInstructions(blogPackage.intro || ""),
    "",
    body,
    !hasBodyQa && qa ? "\nQ&A" : "",
    !hasBodyQa ? qa : "",
  ].join("\n");

  return cleanNaverPlainPostText(raw);
}

function cleanNaverPlainPostText(value) {
  return String(value || "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")
    .replace(/\([^)]*https?:\/\/[^)]*\)/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/초안/g, "글")
    .split(/\r?\n/)
    .map((line) => line.replace(BLOG_CATEGORY_PREFIX_PATTERN, ""))
    .map((line) => line.trimEnd())
    .filter((line) => !/네이버\s*최종|붙여넣기\s*전|보강하면 좋은 부분|검색 인용|발행 전 체크|출처 박스|출처 및 최신 확인 날짜|^출처$|^##?\s*출처|공식 출처:|최신 확인 날짜:|수동 발행 보조|AI가 초안|검색 노출과 인용 여부|^\s*.+\(\d{4}-\d{2}-\d{2}\):\s*$/.test(line))
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatPublishQualityCopyText(publishQuality) {
  if (!publishQuality) return "총점: 점검 정보 없음";

  const checks = (publishQuality.checks || [])
    .map((check) => `- ${check.label}: ${check.score}점 (${check.detail})`)
    .join("\n");
  const recommendations = (publishQuality.recommendations || [])
    .map((item) => `- ${item.label}: ${item.fixText}`)
    .join("\n");

  return [
    `총점: ${publishQuality.score}점`,
    `요약: ${publishQuality.summary}`,
    "",
    "### 항목별 점수",
    checks,
    "",
    "### 보완 문장",
    recommendations || "- 현재 필수 보완 문장은 없습니다. 발행 전 공식 출처와 실제 경험만 한 번 더 확인하세요.",
  ].join("\n");
}

function buildDefaultTitleCandidates(newsItem) {
  return [
    `${newsItem.title}: 지금 확인할 핵심 변화`,
    `${newsItem.title} 정리: AI 사용자가 볼 포인트`,
    `${newsItem.title}, 블로그에 쓰기 전 체크할 것`,
    `${newsItem.sourceName} 기준 ${newsItem.title} 핵심 요약`,
    `${newsItem.title} 발표 후 달라질 수 있는 작업 흐름`,
    `${newsItem.title} 초보자가 먼저 봐야 할 질문 5가지`,
    `${newsItem.title} 공식 출처 기준으로 다시 읽어보기`,
    `${newsItem.title} 실제 적용 전 확인할 장점과 한계`,
    `${newsItem.title} 네이버 블로그용 체크리스트 정리`,
    `${newsItem.title} 최신 확인 날짜와 출처까지 한 번에 보기`,
  ];
}

function buildDefaultImageSlots(newsItem) {
  return [
    {
      label: "이미지 1",
      afterSection: "도입부 바로 아래",
      purpose: "글의 핵심 변화를 첫 화면에서 이해시키는 썸네일",
      caption: `${newsItem.sourceName} 기준으로 정리한 ${newsItem.title} 핵심 변화`,
      alt: `${newsItem.title} 핵심 변화 요약 이미지`,
      prompt: `16:9 editorial thumbnail, Korean blog style, topic: ${newsItem.title}, clean AI workspace, bold Korean title area, black and white premium UI, no fake logos`,
    },
    {
      label: "이미지 2",
      afterSection: "핵심 내용 섹션 다음",
      purpose: "변경 전후와 확인할 항목을 표처럼 보여주는 설명 이미지",
      caption: "기능 변화, 사용자 영향, 확인할 항목을 나눠 본 표",
      alt: `${newsItem.title} 변경 전후 비교표`,
      prompt: `simple infographic table in Korean, before and after comparison, topic: ${newsItem.title}, readable labels, minimal clean layout, Naver blog inline image`,
    },
    {
      label: "이미지 3",
      afterSection: "직접 확인해볼 체크리스트 다음",
      purpose: "공식 출처 확인 과정을 보여주는 신뢰 보강 이미지",
      caption: "발행 전 공식 출처에서 다시 확인할 항목",
      alt: `${newsItem.sourceName} 공식 출처 확인 체크리스트`,
      prompt: `realistic laptop screen reviewing an official AI announcement, checklist overlay in Korean, source verification mood, clean desk, no brand impersonation`,
    },
    {
      label: "이미지 4",
      afterSection: "Q&A 검색 의도 섹션 앞 또는 뒤",
      purpose: "독자가 궁금해할 질문을 카드형으로 정리",
      caption: "AI 뉴스에서 독자가 가장 많이 궁금해할 질문",
      alt: `${newsItem.title} 관련 Q&A 질문 카드`,
      prompt: `Korean Q&A card layout, three short question cards, AI news explainer, mobile readable text, clean black white style, 4:3 blog image`,
    },
    {
      label: "이미지 5",
      afterSection: "마무리와 출처 섹션 사이",
      purpose: "최신 확인 날짜와 공식 출처를 한 번 더 보여주는 발행 전 점검 카드",
      caption: "발행 전 마지막으로 확인할 공식 출처와 날짜",
      alt: `${newsItem.title} 최신 확인 날짜와 공식 출처 요약 카드`,
      prompt: `Korean source verification card, official source URL area, latest checked date, clean black and white Naver blog style, readable mobile layout`,
    },
  ];
}

function buildDefaultCitationChecklist(newsItem) {
  return [
    `${newsItem.sourceName} 공식 출처 URL을 본문 하단에 남긴다.`,
    `${newsItem.date} 발표일과 ${dateKey()} 최신 확인 날짜를 함께 적는다.`,
    "질문형 소제목을 최소 2개 이상 넣어 검색 의도에 답한다.",
    "본문 중간에 체크리스트나 번호 목록을 넣어 스캔하기 쉽게 만든다.",
    "직접 테스트 화면, 사용 메모, 캡처 설명을 발행 전에 추가한다.",
    "공식 발표에 없는 성능, 수익, 자동화 효과는 단정하지 않는다.",
    "이미지마다 캡션과 alt 문구를 넣어 어떤 장면인지 설명한다.",
    "마지막에 출처와 날짜를 다시 정리해 독자가 재확인할 수 있게 한다.",
  ];
}

module.exports = {
  BLOG_TOPIC_CATEGORIES,
  createBlogPackageResult,
  createGenerateResult,
  createHealthResult,
  createImageAssetsResult,
  createNewsResult,
  createTopicIdeasResult,
  getConfig,
  jsonResult,
  loadEnvFile,
  textResult,
  validateGenerateAccess,
};
