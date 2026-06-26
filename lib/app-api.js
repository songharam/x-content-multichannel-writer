const fs = require("node:fs");
const path = require("node:path");

const OPENAI_NEWS_TIMEOUT_MS = 7500;
const OPENAI_BLOG_TIMEOUT_MS = 18000;
const OPENAI_IMAGE_TIMEOUT_MS = 30000;
const DEFAULT_SERVER_DAILY_AI_LIMIT = 20;
const DEFAULT_USER_DAILY_AI_LIMIT = 3;
const CONTENT_CHANNELS = new Set(["blog", "google", "threads"]);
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
    allowLocalContentFallback: process.env.CONTENT_ALLOW_LOCAL_FALLBACK === "true",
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
    const fallbackUsage = refundServerAiUsage(payload, config, options, usageResult, 1);
    return jsonResult(200, {
      mode: "fallback",
      fallbackReason: friendlyOpenAiFallbackReason(error.message, "블로그 원고"),
      package: buildLocalBlogPackage(newsItem, { includeImages: !topicMode }),
      usage: fallbackUsage,
    });
  }

  const body = await openaiResponse.text();

  if (!openaiResponse.ok) {
    const fallbackUsage = refundServerAiUsage(payload, config, options, usageResult, 1);
    return jsonResult(200, {
      mode: "fallback",
      fallbackReason: friendlyOpenAiFallbackReason(summarizeOpenAiError(body), "블로그 원고"),
      package: buildLocalBlogPackage(newsItem, { includeImages: !topicMode }),
      usage: fallbackUsage,
    });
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
  const targetChannel = normalizeContentTargetChannel(payload.targetChannel || payload.channel || payload.outputChannel);
  const blogSegment = targetChannel === "blog" ? normalizeBlogSegment(payload.blogSegment || payload.blog_segment || payload.segment) : null;
  const configHasFallbackFlag = Object.prototype.hasOwnProperty.call(config, "allowLocalContentFallback");
  const allowLocalFallback = Boolean(
    options.allowLocalContentFallback ||
      config.allowLocalContentFallback ||
      payload.allowLocalFallback ||
      (!config.openaiApiKey && !configHasFallbackFlag),
  );

  if (!config.openaiApiKey) {
    if (!allowLocalFallback) {
      return jsonResult(503, {
        mode: "error",
        message: "OpenAI API 키가 연결되지 않아 원고를 만들 수 없습니다. 이상한 로컬 원고를 대신 보여주지 않도록 생성이 중단되었습니다.",
        userDailyAiLimit: config.userDailyAiLimit,
        serverDailyAiLimit: config.serverDailyAiLimit,
      });
    }

    return jsonResult(200, {
      mode: "local",
      package: buildLocalContentExpansionPackage(seedText),
      userDailyAiLimit: config.userDailyAiLimit,
      serverDailyAiLimit: config.serverDailyAiLimit,
    });
  }

  const usageUnits = blogSegment ? 1 / blogSegment.total : 1;
  const usageResult = consumeServerAiUsage(payload, config, options, usageUnits);
  if (!usageResult.ok) {
    return jsonResult(429, {
      mode: "limit",
      message:
        usageResult.scope === "user"
          ? "오늘 이 브라우저의 AI 생성 3회를 모두 사용했습니다. 품질이 낮은 로컬 원고로 대체하지 않고 여기서 중단합니다."
          : "오늘 서버 전체 AI 생성 한도를 모두 사용했습니다. 품질이 낮은 로컬 원고로 대체하지 않고 여기서 중단합니다.",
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
          input: blogSegment
            ? buildBlogSegmentContentPrompt(seedText, blogSegment)
            : targetChannel
              ? buildSingleChannelContentPrompt(seedText, targetChannel)
              : buildContentExpansionPrompt(seedText),
          max_output_tokens: blogSegment ? 1100 : contentExpansionTokenBudget(targetChannel),
        }),
      },
      blogSegment ? 12000 : OPENAI_BLOG_TIMEOUT_MS,
    );
  } catch (error) {
    const fallbackUsage = refundServerAiUsage(payload, config, options, usageResult, usageUnits);
    return jsonResult(502, {
      mode: "error",
      message: friendlyOpenAiStopReason(error.message, contentExpansionTaskName(targetChannel, blogSegment)),
      usage: fallbackUsage,
    });
  }

  const body = await openaiResponse.text();

  if (!openaiResponse.ok) {
    const failureReason = summarizeOpenAiError(body);
    const fallbackUsage = refundServerAiUsage(payload, config, options, usageResult, usageUnits);
    return jsonResult(502, {
      mode: "error",
      message: friendlyOpenAiStopReason(failureReason, contentExpansionTaskName(targetChannel, blogSegment)),
      usage: fallbackUsage,
    });
  }

  let parsed;
  try {
    const data = JSON.parse(body);
    parsed = parseJsonText(extractResponseText(data));
  } catch (error) {
    const fallbackUsage = refundServerAiUsage(payload, config, options, usageResult, usageUnits);
    return jsonResult(502, {
      mode: "error",
      message: `OpenAI 응답을 원고 형식으로 읽지 못했습니다. 이상한 원고를 보여주지 않고 중단합니다: ${error.message}`,
      usage: fallbackUsage,
    });
  }

  const contentPackage = blogSegment
    ? normalizeBlogSegmentContentPackage(parsed.package || parsed, seedText, blogSegment)
    : targetChannel
    ? normalizeSingleChannelContentPackage(parsed.package || parsed, seedText, targetChannel)
    : normalizeContentExpansionPackage(parsed.package || parsed, seedText);
  const qualityIssues = blogSegment ? contentPackage.qualityIssues || [] : contentPackage.qualityIssues || contentExpansionPublishIssues(contentPackage, seedText);
  if (qualityIssues.length) {
    const fallbackUsage = refundServerAiUsage(payload, config, options, usageResult, usageUnits);
    return jsonResult(502, {
      mode: "error",
      message: `AI 응답이 발행 품질 기준을 통과하지 못했습니다. 다른 주제 글이나 짧은 대체 원고를 보여주지 않고 중단합니다. 문제: ${qualityIssues.join(", ")}`,
      usage: fallbackUsage,
    });
  }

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
  const rawAmount = Number(units);
  const amount = Number.isFinite(rawAmount) ? Math.max(0, rawAmount) : 1;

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

function refundServerAiUsage(payload = {}, config = {}, options = {}, usageResult = {}, units = 1) {
  if (!usageResult?.ok) return usagePayloadFromLimitResult(usageResult);

  const globalLimit = Number(config.serverDailyAiLimit ?? DEFAULT_SERVER_DAILY_AI_LIMIT);
  const userLimit = Number(config.userDailyAiLimit ?? DEFAULT_USER_DAILY_AI_LIMIT);
  const rawAmount = Number(units);
  const amount = Number.isFinite(rawAmount) ? Math.max(0, rawAmount) : 1;

  if ((!Number.isFinite(globalLimit) || globalLimit <= 0) && (!Number.isFinite(userLimit) || userLimit <= 0)) {
    return {
      ...usageResult,
      globalUsed: 0,
      globalRemaining: Infinity,
      userUsed: 0,
      userRemaining: Infinity,
      refunded: true,
    };
  }

  const usageStore = options.usageStore || defaultUsageStore;
  const date = dateKey(payload.date ? new Date(payload.date) : new Date());
  const rawClientId = payload.clientId || payload.visitorId || payload.sessionId;
  const hasClientId = Boolean(String(rawClientId || "").trim());
  const clientId = usageResult.clientId || normalizeClientId(rawClientId);
  const userLimitApplies = hasClientId && Number.isFinite(userLimit) && userLimit > 0;
  const globalKey = `${date}:global`;
  const userKey = `${date}:user:${clientId}`;
  const nextGlobalUsed = Number.isFinite(globalLimit) && globalLimit > 0 ? Math.max(0, Number(usageStore.get(globalKey) || 0) - amount) : 0;
  const nextUserUsed = userLimitApplies ? Math.max(0, Number(usageStore.get(userKey) || 0) - amount) : 0;

  if (Number.isFinite(globalLimit) && globalLimit > 0) {
    if (nextGlobalUsed > 0) usageStore.set(globalKey, nextGlobalUsed);
    else usageStore.delete(globalKey);
  }
  if (userLimitApplies) {
    if (nextUserUsed > 0) usageStore.set(userKey, nextUserUsed);
    else usageStore.delete(userKey);
  }

  return {
    ...usageResult,
    used: nextGlobalUsed,
    remaining: Number.isFinite(globalLimit) && globalLimit > 0 ? Math.max(0, globalLimit - nextGlobalUsed) : Infinity,
    globalUsed: nextGlobalUsed,
    globalLimit,
    globalRemaining: Number.isFinite(globalLimit) && globalLimit > 0 ? Math.max(0, globalLimit - nextGlobalUsed) : Infinity,
    userUsed: userLimitApplies ? nextUserUsed : 0,
    userLimit,
    userRemaining: userLimitApplies ? Math.max(0, userLimit - nextUserUsed) : Infinity,
    refunded: true,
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

function friendlyOpenAiFallbackReason(detail = "", taskName = "AI 원고") {
  const value = String(detail || "").toLowerCase();

  if (/insufficient_quota|quota|billing|credit/.test(value)) {
    return `${taskName} 생성 중 OpenAI API 크레딧 한도 문제가 확인되어 로컬 원고로 안전하게 생성했습니다. 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  if (/rate_limit|too many requests|429/.test(value)) {
    return `${taskName} 생성 중 OpenAI 요청이 잠시 제한되어 로컬 원고로 전환했습니다. 잠시 뒤 다시 시도할 수 있고, 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  if (/invalid_api_key|unauthorized|401|403|permission/.test(value)) {
    return `${taskName} 생성 중 API 키 확인이 필요해 로컬 원고로 전환했습니다. 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  if (/abort|timeout|timed out|network|fetch failed/.test(value)) {
    return `${taskName} 생성 응답이 지연되어 로컬 원고로 전환했습니다. 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  return `${taskName} 생성이 완료되지 않아 로컬 원고로 전환했습니다. 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
}

function friendlyOpenAiStopReason(detail = "", taskName = "AI 원고") {
  const value = String(detail || "").toLowerCase();

  if (/insufficient_quota|quota|billing|credit/.test(value)) {
    return `${taskName} 생성 중 OpenAI API 크레딧 한도 문제가 확인되어 중단했습니다. 품질이 낮은 로컬 원고로 대체하지 않았고, 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  if (/rate_limit|too many requests|429/.test(value)) {
    return `${taskName} 생성 중 OpenAI 요청이 잠시 제한되어 중단했습니다. 잠시 뒤 다시 시도할 수 있고, 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  if (/invalid_api_key|unauthorized|401|403|permission/.test(value)) {
    return `${taskName} 생성 중 API 키 확인이 필요해 중단했습니다. 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  if (/abort|timeout|timed out|network|fetch failed/.test(value)) {
    return `${taskName} 생성 응답이 지연되어 중단했습니다. 품질이 낮은 대체 원고는 보여주지 않습니다. 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
  }

  return `${taskName} 생성이 완료되지 않아 중단했습니다. 품질이 낮은 대체 원고는 보여주지 않습니다. 실패한 AI 호출은 오늘 생성 횟수에서 차감하지 않았습니다.`;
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
    "Stay locked to the exact source topic. Do not switch to prompt-loop, smart-home, AI advice, platform-writing, or any other example unless that is clearly the source topic.",
    "Do not explain how to write Naver, Google, or Threads content inside the manuscripts. Write the actual manuscripts only.",
    "Do not use numbered-list formatting in Threads or Google copy unless the source topic itself requires exact numbered steps.",
    "Output 1: Naver/blog long post. Write a long Korean blog manuscript with natural paragraphs and clear subheadings. No markdown symbols, no source boxes, no image insertion slots, no checklist-only filler.",
    "Output 2: Google search article. Include title, meta description, and body. Match informational search intent, give a direct answer early, and keep claims verifiable. Do not add a visible FAQ section to the copy-ready article.",
    "Output 3: Threads. Make it short, sharp, reaction-driven, with a strong first-line hook, 5~8 thread posts, and a comment CTA.",
    "Output 4: sourceCaptureGuide. Keep this separate from every manuscript. Provide official source candidates, search queries, capture targets, verification notes, and copyText. Use it for screenshots/citation prep instead of AI image prompts.",
    "Do not invent confirmed sources. If a source is only a search suggestion, label it as a search query or verification note.",
    "Naver blog post must feel like a real article: strong opening, context, examples, practical explanation, and closing. Avoid thin summaries.",
    "Write in natural Korean, like a human-written Naver blog post. Use short paragraphs, usually 1~3 sentences per paragraph.",
    "Avoid AI 같은 보고서체 and stiff meta phrases such as 이번 주제의 출발점, 자료에서 이어지는 핵심 내용, 콘텐츠로 이 내용을 다룰 때, 결론적으로, 요약하면.",
    "Do not paste the source text as one huge paragraph. Digest it, explain it, and keep each blog paragraph readable on mobile.",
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
          faq: [],
        },
        blogPost: {
          title: "blog title",
          titleCandidates: ["title 1", "title 2", "title 3", "title 4", "title 5"],
          body: "3500~6500 Korean characters of publish-ready blog manuscript",
        },
        sourceCaptureGuide: {
          officialSources: [{ label: "official source candidate", url: "https://example.com", whyUse: "why this page may be useful" }],
          searchQueries: ["search query to verify this topic"],
          captureTargets: [{ label: "screenshot target", whatToCapture: "what part of the page to capture" }],
          verificationNotes: ["what the publisher must verify before using the source"],
          copyText: "plain text source and capture guide",
        },
        safetyNotes: ["check factual claims before publishing", "add personal experience if possible", "avoid ranking guarantees"],
      },
    }),
  ].join("\n");
}

function normalizeContentTargetChannel(value) {
  const channel = String(value || "").trim().toLowerCase();
  if (["naver", "naver-blog", "blog", "post"].includes(channel)) return "blog";
  if (["google", "search", "seo"].includes(channel)) return "google";
  if (["thread", "threads", "x", "short"].includes(channel)) return "threads";
  return "";
}

function contentExpansionTokenBudget(targetChannel = "") {
  if (targetChannel === "blog") return 3200;
  if (targetChannel === "google") return 1800;
  if (targetChannel === "threads") return 1000;
  return 6500;
}

function contentExpansionTaskName(targetChannel = "", blogSegment = null) {
  if (blogSegment) return `네이버 블로그 원고 ${blogSegment.index}/${blogSegment.total}`;
  if (targetChannel === "blog") return "네이버 블로그 원고";
  if (targetChannel === "google") return "구글 검색용 글";
  if (targetChannel === "threads") return "스레드 글";
  return "3채널 원고";
}

function normalizeBlogSegment(value = {}) {
  if (!value || typeof value !== "object") return null;
  const index = Number(value.index || value.step || value.part || 0);
  const total = Number(value.total || value.totalSteps || value.total_parts || 0);
  if (!Number.isInteger(index) || !Number.isInteger(total)) return null;
  if (index < 1 || total < 2 || index > total || total > 6) return null;
  return {
    index,
    total,
    focus: cleanText(value.focus || value.goal || value.section || ""),
  };
}

function buildBlogSegmentContentPrompt(seedText, blogSegment) {
  const sectionGuides = [
    "도입: 독자가 왜 지금 이 글을 읽어야 하는지, 문제 상황과 핵심 관점을 자연스럽게 연다.",
    "핵심 설명: 입력 주제의 핵심 논리를 쉽게 풀고, 독자가 바로 이해할 수 있는 판단 기준을 만든다.",
    "적용 장면: 실제 사례, 활용 방법, 반대 상황을 문단으로 보여준다.",
    "주의점: 과장하기 쉬운 부분, 반대로 보면 놓치기 쉬운 부분을 현실적으로 짚는다.",
    "마무리: 다음 행동을 정리하고, 독자가 저장하거나 바로 적용할 기준을 남긴다.",
  ];
  const guide = blogSegment.focus || sectionGuides[blogSegment.index - 1] || `본문 ${blogSegment.index} 구간`;
  const shape = {
    package: {
      contentType: "multichannel-content",
      targetChannel: "blog",
      generatedChannels: ["blog"],
      blogSegment: {
        index: blogSegment.index,
        total: blogSegment.total,
        title: "네이버 블로그 제목",
        sectionTitle: `본문 ${blogSegment.index}`,
        body: "650~1100자 한국어 본문 조각",
      },
    },
  };

  return [
    `Write blog segment / 네이버 블로그 조각 ${blogSegment.index}/${blogSegment.total}.`,
    "This is one part of a longer Naver blog manuscript. Return only this segment, not the whole article.",
    "Keep the response short enough for serverless timeout: body must be 650~1100 Korean characters.",
    "Use natural Korean with short readable paragraphs. Do not use markdown headings, bullet lists, FAQ, source boxes, or writing advice.",
    "Stay locked to the source topic. Do not switch to prompt-loop, smart-home, AI advice, platform-writing, or unrelated examples.",
    `Segment focus: ${guide}`,
    `Source topic: ${normalizeContentSeedText(seedText)}`,
    "Return JSON only. No markdown code block.",
    JSON.stringify(shape),
  ].join("\n");
}

function buildSingleChannelContentPrompt(seedText, targetChannel) {
  const channelLabel = {
    blog: "Naver blog only / 네이버 블로그만",
    google: "Google search article only / 구글 검색용 글만",
    threads: "Threads only / 스레드만",
  }[targetChannel];
  const channelRules = {
    blog: [
      "Write only the Naver blog manuscript.",
      "Make it a long Korean blog post with natural short paragraphs, strong opening, context, examples, and closing.",
      "Do not include Google copy, Threads copy, FAQ, source boxes, image slots, checklists, or writing advice inside the manuscript.",
      "Return blogPost with title, titleCandidates, and body. Body should be 2200~3800 Korean characters.",
    ],
    google: [
      "Write only the Google search article.",
      "Give a direct answer early, match informational search intent, and keep claims verifiable.",
      "Do not include Naver blog copy, Threads copy, visible FAQ, source boxes, or writing advice inside the article.",
      "Return googleArticle with title, metaDescription, body, and empty faq array. Body should be 1200~2200 Korean characters.",
    ],
    threads: [
      "Write only the Threads post.",
      "Make it short, sharp, reaction-driven, with a strong first-line hook, 5~8 thread posts, and a comment CTA.",
      "Do not include Naver blog copy, Google copy, visible FAQ, source boxes, or writing advice.",
      "Return threadsPost with hook, posts, and cta. Keep each post short enough for social reading.",
    ],
  }[targetChannel] || [];
  const shape = {
    package: {
      contentType: "multichannel-content",
      sourceText: seedText,
      targetChannel,
      generatedChannels: [targetChannel],
      ...(targetChannel === "blog"
        ? {
            blogPost: {
              title: "blog title",
              titleCandidates: ["title 1", "title 2", "title 3"],
              body: "publish-ready Naver blog manuscript",
            },
          }
        : {}),
      ...(targetChannel === "google"
        ? {
            googleArticle: {
              title: "Google search article title",
              metaDescription: "120~160 character meta description",
              body: "publish-ready Google search article body",
              faq: [],
            },
          }
        : {}),
      ...(targetChannel === "threads"
        ? {
            threadsPost: {
              hook: "first line hook",
              posts: ["thread post 1", "thread post 2", "thread post 3", "thread post 4", "thread post 5"],
              cta: "comment CTA",
            },
          }
        : {}),
      sourceCaptureGuide: {
        officialSources: [],
        searchQueries: ["search query to verify this topic"],
        captureTargets: [],
        verificationNotes: ["what the publisher must verify before publishing"],
        copyText: "plain text source and capture guide",
      },
      safetyNotes: ["check factual claims before publishing", "avoid ranking guarantees"],
    },
  };

  return [
    `Turn one content topic or short memo into ${channelLabel}.`,
    "Stay locked to the exact source topic. Do not switch to prompt-loop, smart-home, AI advice, platform-writing, or any other example unless that is clearly the source topic.",
    "Write actual publish-ready copy only. Do not explain how to write it.",
    "Use natural Korean, short readable paragraphs, and a creator voice that does not sound like a stiff AI report.",
    "Avoid meta phrases such as 이번 주제의 출발점, 자료에서 이어지는 핵심 내용, 콘텐츠로 이 내용을 다룰 때, 결론적으로, 요약하면.",
    "Do not paste the source text as one huge paragraph. Digest it and rewrite it.",
    "Return JSON only. No markdown code block.",
    ...channelRules,
    `Source topic: ${seedText}`,
    JSON.stringify(shape),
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

function removeReportTone(value) {
  return cleanLongText(value)
    .replace(/이번 주제의 출발점은 이 장면입니다\.?\s*/g, "처음 눈에 들어온 건 이 장면입니다. ")
    .replace(/자료에서 이어지는 핵심 내용은 더 불편합니다\.?\s*/g, "더 불편한 건 그 다음입니다. ")
    .replace(/콘텐츠로 이 내용을 다룰 때도 같은 기준이 필요합니다\.?\s*/g, "이 이야기를 글로 풀 때도 조심할 지점이 있습니다. ")
    .replace(/결국 AI 조언을 사용할 때의 핵심은/g, "정리하면 AI 조언을 쓸 때 핵심은")
    .replace(/결론적으로/g, "정리하면")
    .replace(/요약하면/g, "쉽게 말하면");
}

function splitLongReadableSentence(sentence, maxLength) {
  const chunks = [];
  let rest = sentence.trim();

  while (rest.length > maxLength) {
    const slice = rest.slice(0, maxLength + 1);
    const cutAt = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("? "), slice.lastIndexOf("! "), slice.lastIndexOf(", "), slice.lastIndexOf(" "));
    const safeCut = cutAt > 80 ? cutAt + 1 : maxLength;
    chunks.push(rest.slice(0, safeCut).trim());
    rest = rest.slice(safeCut).trim();
  }

  if (rest) chunks.push(rest);
  return chunks;
}

function makeReadableKoreanParagraphs(value, maxLength = 280) {
  const text = removeReportTone(value);
  const blocks = text.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  const result = [];

  for (const block of blocks) {
    if (block.length <= maxLength) {
      result.push(block);
      continue;
    }

    const sentences = block
      .split(/(?<=[.!?。！？])\s+|(?<=다\.)\s+|(?<=요\.)\s+|(?<=니다\.)\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean)
      .flatMap((sentence) => splitLongReadableSentence(sentence, maxLength));

    let current = "";
    for (const sentence of sentences) {
      if (!current) {
        current = sentence;
      } else if (`${current} ${sentence}`.length <= maxLength) {
        current = `${current} ${sentence}`;
      } else {
        result.push(current);
        current = sentence;
      }
    }
    if (current) result.push(current);
  }

  return result.join("\n\n");
}

function sentenceFromSeedText(seedText, fallback = "입력한 주제") {
  const normalized = cleanLongText(seedText).replace(/\s+/g, " ").trim();
  if (!normalized) return fallback;
  const sentences = normalized
    .split(/(?<=[.!?。！？])\s+|(?<=다\.)\s+|(?<=요\.)\s+|(?<=니다\.)\s+/)
    .map((sentence) => cleanText(sentence))
    .filter(Boolean);
  return sentences[0] || normalized.slice(0, 120) || fallback;
}

function factsFromSeedText(seedText) {
  const normalized = cleanLongText(seedText).replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  const facts = normalized
    .split(/(?<=[.!?。！？])\s+|(?<=다\.)\s+|(?<=요\.)\s+|(?<=니다\.)\s+/)
    .map((sentence) => cleanText(sentence))
    .filter((sentence) => sentence.length >= 14)
    .slice(0, 8);
  return facts.length ? facts : [normalized.slice(0, 180)];
}

function isAiAdviceContentTopic(topic = "") {
  return /스탠퍼드|Stanford|Science|Cheng|Jurafsky|아첨|AI 조언|이별 문자|관계 회복|49%|47%/.test(topic);
}

function isWorkDelegationContentTopic(topic = "") {
  return /상위\s*0\.?1|질문을\s*잘하는|일을\s*맡기는|일을\s*말기는|프로젝트를\s*나눠|작업을\s*계속|팀원처럼|세팅함/.test(topic);
}

function isCustomerBuildingContentTopic(topic = "") {
  return /학벌|돈도\s*없|무자본|상품부터|재고|상세페이지|브랜드부터|살\s*사람|혼자\s*하는\s*숙제|잠재\s*고객|문제를\s*가진\s*사람|고객을\s*모|상품은\s*나중|고객과의\s*접점|창업|부업/.test(topic);
}

function isPromptLoopContentTopic(topic = "") {
  return isWorkDelegationContentTopic(topic) || /프롬프트|루프|반복|검증|테스트|재실행|목표에 도달|수정 후 다시 실행|오류 원인/.test(topic);
}

function isPromptLoopContentTopic(topic = "") {
  const text = cleanText(topic);
  return (
    isWorkDelegationContentTopic(text) ||
    /프롬프트|루프|prompt\s*loop|goal|골과\s*루프|목표.+완료\s*기준|수정\s*후\s*다시\s*실행|테스트.+통과|검증.+반복/i.test(text)
  );
}

function localContentTopicTitle(seedText) {
  const topic = normalizeContentSeedText(seedText);
  if (isAiAdviceContentTopic(topic)) {
    return "AI 조언은 왜 위험할 수 있나: 스탠퍼드 연구 핵심 정리";
  }
  if (isWorkDelegationContentTopic(topic)) {
    return "챗GPT를 잘 쓰는 사람은 질문보다 일을 맡긴다";
  }
  if (isCustomerBuildingContentTopic(topic)) {
    return "돈도 학벌도 없을 때 먼저 팔아야 하는 것";
  }
  if (isPromptLoopContentTopic(topic)) {
    return "프롬프트보다 루프가 중요해지는 이유";
  }

  const firstSentence = sentenceFromSeedText(topic, "입력한 주제");
  const headline = firstSentence.replace(/[.?!。…]+$/g, "");
  return headline.length > 56 ? `${headline.slice(0, 56)}...` : headline;
}

function buildCustomerBuildingLocalContentPackage({ topic, firstFact, secondFact, thirdFact, topicTitle }) {
  const threadsPost = {
    hook: "돈도 학벌도 없을 때 먼저 팔아야 하는 건 상품이 아닙니다.",
    posts: [
      "상품을 만들기 전에 같은 문제를 가진 사람부터 모아야 합니다.",
      "돈이 없을수록 재고, 상세페이지, 브랜드부터 만드는 선택이 위험해집니다.",
      "정작 살 사람이 없으면 그건 사업이 아니라 혼자 끝내는 숙제에 가깝습니다.",
      "처음에 모아야 하는 건 내 상품을 사고 싶은 사람이 아니라 같은 문제를 가진 사람입니다.",
      "돈을 못 모으는 사람, 부업이 궁금한 사람, 쇼츠를 시작하고 싶은 사람처럼 문제 단위로 모아야 합니다.",
      "사람이 모이면 상품은 직접 만들 수도 있고, 잘하는 사람과 협업해서 붙일 수도 있습니다.",
      "초보가 먼저 팔아야 하는 건 제품이 아니라 문제를 발견하고 사람을 모으는 능력입니다.",
    ],
    cta: "지금 여러분이 먼저 모아야 할 사람은 어떤 문제를 가진 사람인가요?",
  };

  const googleArticle = {
    title: topicTitle,
    metaDescription: "돈과 학벌이 부족한 초보가 상품보다 먼저 잠재 고객과 문제를 모아야 하는 이유를 정리합니다.",
    body: [
      `${topicTitle}에서 핵심은 상품을 먼저 만드는 것이 아니라, 같은 문제를 가진 사람을 먼저 모으는 것입니다.`,
      "돈이 부족한 상태에서 재고를 사고, 상세페이지를 만들고, 브랜드부터 잡는 일은 겉으로는 사업처럼 보입니다. 하지만 정작 살 사람이 없다면 그 시간과 돈은 검증되지 않은 방향으로 흘러갑니다.",
      "초보가 가장 먼저 확인해야 할 것은 내가 만들고 싶은 상품이 아니라 사람들이 반복해서 겪는 문제입니다. 돈을 못 모으는 사람, AI 부업이 궁금한 사람, 쇼츠를 시작하고 싶은 사람, 창업이 막힌 사람처럼 문제 단위로 사람을 모으면 이후 선택지가 넓어집니다.",
      "잠재 고객은 아직 내 상품을 사겠다고 말한 사람이 아닙니다. 같은 불편함을 겪고 있고, 해결 방법을 찾고 있으며, 비슷한 질문을 계속 던지는 사람입니다. 이들이 모이면 어떤 상품을 붙여야 할지 훨씬 빨리 보입니다.",
      "내가 직접 상품을 만들 능력이 없어도 괜찮습니다. 고객과의 접점이 있으면 전문가와 협업할 수 있습니다. 이혼 고민을 가진 사람을 모았다면 변호사와 연결할 수 있고, 쇼츠를 배우고 싶은 사람을 모았다면 쇼츠를 잘하는 사람과 협업할 수 있습니다.",
      "그래서 상품 하나보다 카테고리를 잡는 것이 중요합니다. 화장품 하나가 아니라 피부 고민, 강의 하나가 아니라 부업 문제, 앱 하나가 아니라 자동화 니즈를 잡으면 상품을 바꿔 끼울 수 있습니다.",
      "결국 돈이 없을 때 필요한 첫 능력은 제품 제작 능력이 아니라 문제를 발견하고, 같은 문제를 가진 사람을 모으고, 그들에게 맞는 해결책을 연결하는 능력입니다.",
    ].join("\n\n"),
    faq: [
      { question: "돈이 없을 때 왜 상품부터 만들면 위험한가요?", answer: "재고, 상세페이지, 브랜드에 돈과 시간을 써도 살 사람이 없으면 검증되지 않은 혼자만의 작업이 되기 쉽기 때문입니다." },
      { question: "잠재 고객은 어떤 사람인가요?", answer: "내 상품을 바로 살 사람이 아니라 같은 문제를 반복해서 겪고 해결책을 찾는 사람입니다." },
      { question: "상품을 직접 못 만들면 어떻게 해야 하나요?", answer: "고객과의 접점을 먼저 만들고, 해결책을 가진 전문가나 제작자와 협업하는 방식으로 시작할 수 있습니다." },
    ],
  };

  const blogSections = [
    "돈도 없고 학벌도 없고 기술도 부족한 상태에서 무언가를 시작하려면, 가장 먼저 떠오르는 건 상품입니다.",
    "뭔가를 팔아야 돈을 벌 수 있을 것 같고, 그래서 재고를 사고 상세페이지를 만들고 브랜드 이름부터 정하고 싶어집니다.",
    "그런데 이 순서가 가장 위험할 수 있습니다.",
    "상품을 먼저 만들면 내가 열심히 준비하고 있다는 느낌은 듭니다. 하지만 정작 살 사람이 없다면 그건 사업이 아니라 혼자 하는 숙제에 가까워집니다.",
    "이 이야기에서 봐야 할 건 무엇을 팔까보다 누가 이 문제로 힘들어하고 있느냐입니다.",
    "초보에게 필요한 첫 번째 자산은 완성된 제품이 아닙니다.",
    "같은 문제를 가진 사람들입니다.",
    "돈을 못 모으는 사람, AI 부업이 궁금한 사람, 쇼츠를 시작하고 싶은 사람, 창업이 막힌 사람처럼 같은 고민을 가진 사람들이 모이면 그다음 선택지가 생깁니다.",
    "여기서 말하는 잠재 고객은 내 상품을 사고 싶은 사람이 아닙니다.",
    "아직 상품이 없어도 괜찮습니다. 중요한 건 그 사람들이 반복해서 겪는 불편함이 무엇인지, 어떤 말을 자주 하는지, 어디에서 막히는지를 보는 것입니다.",
    "상품은 나중에 바꿀 수 있지만, 사람들의 문제를 잘못 잡으면 모든 준비가 엉뚱한 방향으로 갑니다.",
    "예를 들어 피부 고민을 가진 사람을 모았다면 꼭 처음부터 화장품을 직접 만들 필요는 없습니다.",
    "피부 타입별 루틴을 정리해줄 수도 있고, 이미 검증된 제품을 비교해줄 수도 있고, 피부 전문가와 협업할 수도 있습니다.",
    "쇼츠를 배우고 싶은 사람을 모았다면 직접 강의를 만들지 않아도 됩니다.",
    "쇼츠를 잘하는 사람과 협업하거나, 템플릿을 만들거나, 편집 루틴을 정리해서 제공할 수 있습니다.",
    "내가 가진 것이 상품이 아니라 고객과의 접점이라면, 상품은 여러 방식으로 붙일 수 있습니다.",
    "이 관점이 중요한 이유는 상품 하나에 묶이지 않기 때문입니다.",
    "오늘 잘 팔리는 제품도 내일은 반응이 식을 수 있습니다. 플랫폼이 바뀌고, 유행이 바뀌고, 사람들의 관심도 바뀝니다.",
    "하지만 카테고리와 문제를 잡아두면 바꿔 끼울 수 있습니다.",
    "화장품 하나가 아니라 피부 고민을 잡고, 강의 하나가 아니라 부업 문제를 잡고, 앱 하나가 아니라 자동화 니즈를 잡는 식입니다.",
    "고객을 알면 원가도 낮아집니다.",
    "처음부터 내 상품을 만들면 제작비, 광고비, 재고 부담이 생깁니다. 하지만 사람을 먼저 모아두면 무엇을 원하는지 보고 나서 제안할 수 있습니다.",
    "남들은 팔기 위해 광고비를 쓰지만, 나는 이미 모인 사람에게 필요한 것을 물어보고 제안할 수 있습니다.",
    "브랜드도 로고에서 시작하지 않습니다.",
    "브랜드는 이 사람이 추천하면 볼 만하다는 신뢰에서 시작합니다. 같은 문제를 계속 다루고, 실제로 도움이 되는 내용을 꾸준히 가져오면 사람들은 이름을 기억합니다.",
    "그래서 초보가 해야 할 일은 대단한 상품을 만드는 것이 아니라 문제를 계속 관찰하는 것입니다.",
    "사람들이 어떤 질문을 반복하는지, 무엇을 사고 후회하는지, 어디에서 막히는지, 어떤 해결책을 믿지 못하는지를 봐야 합니다.",
    "이 흐름을 이해하면 처음부터 큰돈을 쓰지 않아도 됩니다.",
    "처음에는 사람들이 모이는 주제부터 작게 열어보면 됩니다. 글 하나, 짧은 영상 하나, 무료 자료 하나로도 충분합니다.",
    "중요한 건 처음부터 판매 페이지를 완성하는 것이 아니라 사람들이 어떤 문장에 멈추는지 보는 것입니다.",
    "댓글이 달리는 지점, 저장이 많이 되는 문장, 질문이 반복되는 부분을 보면 사람들이 실제로 돈을 낼 가능성이 있는 문제가 조금씩 보입니다.",
    "그다음에 작은 제안을 붙이면 됩니다. 상담, 자료, 강의, 템플릿, 추천 상품, 전문가 연결처럼 가볍게 시작할 수 있는 형태가 좋습니다.",
    "처음 제안이 실패해도 괜찮습니다. 이미 사람과 문제를 알고 있으면 상품만 바꾸면 됩니다.",
    "반대로 상품부터 만들면 실패했을 때 바꿔야 할 것이 너무 많습니다. 재고도 남고, 상세페이지도 다시 만들어야 하고, 브랜드 방향도 흔들립니다.",
    "처음에는 콘텐츠로 모으고, 반응을 보고, 작은 제안을 해보고, 사람들이 실제로 돈을 내는 지점을 확인하면 됩니다.",
    "이때 처음부터 비싼 상품을 팔 필요는 없습니다.",
    "오히려 작은 문제를 해결해주는 낮은 가격의 제안이 더 많은 신호를 줍니다.",
    "사람들이 돈을 내는 순간에는 이유가 있습니다. 시간이 줄어들었거나, 막혔던 부분이 풀렸거나, 혼자 하기 어려운 판단을 대신 정리해줬기 때문입니다.",
    "그 이유를 알게 되면 다음 상품은 훨씬 정확해집니다.",
    "이 과정이 쌓이면 후기와 사례도 생깁니다.",
    "사람이 많아질수록 질문이 쌓이고, 사례가 쌓이고, 정보가 모입니다. 새로 들어온 사람은 그 자료를 보며 더 빨리 배울 수 있습니다.",
    "마지막에는 레버리지로 이어집니다.",
    "처음에는 직접 해야 합니다. 그래야 뭐가 팔리고 어디서 막히는지 알 수 있습니다. 하지만 어느 정도 마진이 생기면 일부는 사람에게 맡겨야 합니다.",
    "레버리지는 멋있는 말이 아니라 내 마진 일부를 포기하고 시간을 사는 것에 가깝습니다.",
    "결국 돈도 학벌도 없을 때 먼저 팔아야 하는 것은 제품이 아닙니다.",
    "문제를 발견하는 눈, 같은 문제를 가진 사람을 모으는 힘, 그리고 그 사람들에게 맞는 해결책을 연결하는 능력입니다.",
    "이걸 만들 수 있으면 처음부터 큰돈이 없어도 판을 만들 수 있습니다.",
  ];

  const blogBody = makeReadableKoreanParagraphs(blogSections.join("\n\n"));

  return {
    contentType: "multichannel-content",
    sourceText: topic,
    threadsPost,
    googleArticle,
    blogPost: {
      title: topicTitle,
      titleCandidates: [
        topicTitle,
        "돈 없을 때 상품보다 먼저 모아야 하는 것",
        "초보가 제품보다 고객을 먼저 모아야 하는 이유",
        "상품부터 만들면 위험한 이유와 잠재 고객 모으기",
        "무자본 창업에서 먼저 팔아야 하는 능력",
      ],
      body: blogBody,
      copyText: formatBlogPostCopyText({ title: topicTitle, body: blogBody }),
    },
    safetyNotes: [
      "수익이나 성공을 보장하는 표현은 피하세요.",
      "출처가 있는 영상이나 강의에서 가져온 내용이라면 출처를 밝히세요.",
      "본인이 실제로 모으고 싶은 고객군 예시를 한두 문단 추가하면 더 자연스럽습니다.",
    ],
  };
}

function buildPromptLoopLocalContentPackage({ topic, facts, firstFact, secondFact, thirdFact, factSummary, topicTitle }) {
  const threadsPost = {
    hook: "AI 활용의 기준이 프롬프트에서 루프로 넘어가고 있습니다.",
    posts: [
      firstFact,
      secondFact,
      thirdFact,
      "좋은 프롬프트 한 번으로 끝내는 방식은 빠르지만, 결과가 틀리거나 부족하면 다시 사람이 계속 지시해야 합니다.",
      "루프는 목표를 나누고, 실행하고, 오류 원인을 찾고, 수정한 뒤 다시 테스트하는 흐름입니다.",
      "앱 제작이나 글쓰기 자동화에서는 이 반복 구조가 품질을 훨씬 안정적으로 만듭니다.",
      "이제 중요한 건 멋진 문장 하나보다 AI가 목표에 도달할 때까지 다시 확인하게 만드는 설계입니다.",
    ],
    cta: "여러분은 아직 프롬프트를 모으는 쪽인가요, 아니면 루프를 맡기는 쪽인가요?",
  };

  const googleArticle = {
    title: topicTitle,
    metaDescription: "AI 시대에 프롬프트보다 루프가 중요해지는 이유와 글쓰기, 앱 제작, 자동화 작업에 적용하는 방법을 정리합니다.",
    body: [
      `${topicTitle}에서 핵심은 AI에게 한 번에 완벽한 답을 받는 것이 아니라, 목표에 도달할 때까지 다시 확인하고 고치게 만드는 구조입니다.`,
      `입력한 메모에서 중요한 흐름은 다음과 같습니다. ${factSummary}`,
      "예전에는 AI를 잘 쓰는 방법을 프롬프트 문장 자체에서 찾는 경우가 많았습니다. 역할을 부여하고, 조건을 자세히 쓰고, 원하는 형식을 알려주면 더 좋은 답이 나온다고 생각했습니다. 그 방식은 여전히 필요하지만, 복잡한 작업을 완성하기에는 부족한 경우가 많습니다.",
      "글 하나를 쓰는 것과 실제 웹앱을 완성하는 일은 다릅니다. 앱을 만들 때는 기능을 나누고, 코드를 고치고, 실행하고, 오류를 확인하고, 다시 수정해야 합니다. 이 과정을 사람이 매번 끊어서 지시하면 속도도 느려지고 결과도 흔들립니다.",
      "그래서 루프가 중요해집니다. 루프는 AI에게 목표와 완료 기준을 주고, 통과할 때까지 실행과 검증을 반복하게 만드는 방식입니다. 예를 들어 기능 구현, 오류 수정, 테스트 실행, 배포 파일 생성까지 하나의 흐름으로 묶으면 작업이 훨씬 분명해집니다.",
      "콘텐츠 제작에서도 원리는 비슷합니다. 제목을 만들고 끝나는 것이 아니라, 훅이 약하면 다시 고치고, 문단이 딱딱하면 다시 다듬고, 복사해서 올릴 수 있는지까지 확인해야 합니다. 이렇게 반복 기준을 넣으면 AI 초안이 단순한 답변이 아니라 발행 가능한 결과물에 가까워집니다.",
      "다만 루프를 맡긴다고 해서 사람이 빠지는 것은 아닙니다. 사람이 해야 할 일은 목표, 완료 기준, 금지할 방향, 테스트 방법을 정하는 것입니다. AI가 반복을 맡고 사람은 판단 기준을 잡는 쪽으로 역할이 바뀌는 셈입니다.",
    ].join("\n\n"),
    faq: [
      { question: "AI 루프란 무엇인가요?", answer: "AI가 목표를 작게 나누고 실행, 오류 확인, 수정, 재실행, 테스트를 반복해 완료 기준에 가까워지게 만드는 작업 방식입니다." },
      { question: "프롬프트와 루프의 차이는 무엇인가요?", answer: "프롬프트는 한 번의 지시문에 가깝고, 루프는 결과가 기준에 도달할 때까지 확인과 수정을 반복하는 구조입니다." },
      { question: "실제로 어떻게 쓰면 좋나요?", answer: "목표, 완료 기준, 고칠 파일, 테스트 명령, 실패 시 다시 실행할 규칙을 함께 적어두면 앱 제작이나 글쓰기 작업에서 안정적으로 활용할 수 있습니다." },
    ],
  };

  const blogSections = [
    topicTitle,
    "요즘 AI를 쓰다 보면 예전과 다른 흐름이 느껴집니다.",
    "전에는 좋은 프롬프트를 알고 있는 사람이 AI를 잘 쓰는 사람처럼 보였습니다. 역할을 정해주고, 조건을 길게 쓰고, 원하는 결과 형식을 자세히 적는 것이 핵심처럼 여겨졌습니다.",
    "물론 프롬프트는 여전히 중요합니다. 하지만 실제로 앱을 만들거나 긴 글을 완성해보면 한 번의 프롬프트만으로 끝나는 일은 거의 없습니다.",
    "처음 나온 결과에는 빠진 기능이 있고, 글에는 어색한 문장이 있고, 코드에는 실행 오류가 있습니다. 결국 중요한 건 첫 질문을 얼마나 멋지게 쓰느냐보다, 결과가 목표에 도달할 때까지 계속 확인하고 고치는 흐름입니다.",
    "이 흐름을 루프라고 보면 쉽습니다.",
    "루프는 단순히 다시 시키는 것이 아닙니다. 목표를 정하고, 필요한 기능을 나누고, 하나씩 실행하고, 오류가 나오면 원인을 찾고, 수정한 뒤 다시 실행하는 구조입니다.",
    "예를 들어 웹앱을 만든다고 해보겠습니다.",
    "예전 방식이라면 사람이 중간중간 계속 말해야 했습니다. 버튼이 안 눌린다, 복사가 안 된다, 글이 짧다, 테스트를 다시 해봐라, 배포 파일을 만들어라 같은 지시를 계속 던져야 했습니다.",
    "루프 방식은 시작점이 다릅니다.",
    "처음부터 목표와 완료 기준을 함께 줍니다. 예를 들어 사용자가 남긴 소재로 네이버 글, 구글 글, 스레드 글을 만들어야 한다고 정하고, 복사 버튼 작동과 결과 품질까지 확인하게 만드는 식입니다. 결과가 이상하면 원인을 찾고 수정한 뒤 다시 테스트해야 합니다.",
    "이렇게 맡기면 AI가 단순히 답을 쓰는 도구가 아니라 작업을 끝까지 밀고 가는 실행 도구에 가까워집니다.",
    "콘텐츠 제작에서도 차이가 큽니다.",
    "제목 하나를 더 강하게 만들어달라고 하는 것과, 훅이 약하면 다시 고치고 문장이 딱딱하면 다시 다듬고 독자가 바로 읽을 수 있는 글이 될 때까지 반복하라고 맡기는 것은 결과가 다릅니다.",
    "블로그 글도 마찬가지입니다. AI가 처음 만든 원고는 대체로 설명이 많고 사람 말투가 부족합니다. 이때 그냥 복사해서 올리면 글이 딱딱해 보입니다.",
    "하지만 루프를 넣으면 기준을 계속 확인할 수 있습니다. 문단이 너무 긴지, 같은 말이 반복되는지, 실제 주제와 다른 예시가 섞였는지, 복사해서 바로 올릴 수 있는지까지 다시 보게 만들 수 있습니다.",
    "여기서 중요한 건 사람이 더 많은 일을 해야 한다는 뜻이 아닙니다.",
    "오히려 반대에 가깝습니다. 사람이 매번 손으로 지시하던 부분을 처음부터 작업 규칙으로 넣어두는 것입니다. 그러면 사람은 방향을 잡고, AI는 반복 검증을 맡는 식으로 역할이 나뉩니다.",
    "좋은 루프에는 몇 가지가 들어가야 합니다.",
    "먼저 목표가 분명해야 합니다. 무엇을 만들지, 어떤 결과가 나오면 끝인지가 정해져야 합니다.",
    "그다음에는 확인 방법이 있어야 합니다. 웹앱이라면 실행 명령과 테스트 명령이 필요하고, 글쓰기라면 가독성, 말투, 분량, 주제 일치 여부를 보는 기준이 필요합니다.",
    "마지막으로 실패했을 때의 행동이 있어야 합니다. 오류가 있으면 원인을 찾고, 수정하고, 다시 실행해야 합니다. 이 과정이 빠지면 루프가 아니라 단순 반복 지시가 됩니다.",
    "이 방식이 특히 강한 이유는 작업 중간에 생기는 흔들림을 줄여주기 때문입니다.",
    "사람이 계속 옆에서 지켜보며 하나씩 말하지 않아도, AI가 스스로 다음 확인 단계로 넘어가게 만들 수 있습니다. 복사 버튼이 작동하는지, 결과가 너무 짧지는 않은지, 테스트가 실제로 통과했는지 같은 부분을 한 흐름 안에서 보게 만드는 것입니다.",
    "실제로 AI에게 일을 맡길 때 가장 답답한 순간은 결과가 그럴듯한데 막상 써보면 안 되는 경우입니다.",
    "겉으로는 완성된 것처럼 보이지만 버튼이 안 눌리거나, 글이 주제와 어긋나거나, 배포 파일이 빠져 있으면 결국 다시 처음부터 확인해야 합니다. 루프는 이런 문제를 줄이기 위해 완료 기준을 작업 안에 넣는 방식입니다.",
    "그래서 앞으로는 프롬프트 예시를 많이 모으는 것보다 내 작업에 맞는 루프 문장을 만들어두는 편이 더 실용적일 수 있습니다.",
    "예를 들어 글쓰기 루프라면 제목이 약하면 다시 만들기, 본문이 딱딱하면 자연스럽게 고치기, 불필요한 체크리스트가 들어가면 제거하기, 복사해서 바로 올릴 수 있는지 확인하기가 들어갈 수 있습니다.",
    "개발 루프라면 기능을 나누기, 테스트를 먼저 만들기, 실행해서 실패 확인하기, 수정하기, 다시 실행하기, 배포 파일 만들기까지가 들어갑니다.",
    "이렇게 루프를 정해두면 AI에게 매번 같은 설명을 반복하지 않아도 됩니다. 한 번 만든 작업 방식이 다음 작업의 기준이 되고, 결과물의 품질도 조금씩 안정됩니다.",
    "프롬프트의 시대가 완전히 끝났다는 말은 아닙니다. 정확히는 프롬프트만 잘 쓰는 시대에서, 작업이 끝날 때까지 반복시키는 시대로 넘어가고 있다는 뜻에 가깝습니다.",
    "AI를 자주 쓰는 사람일수록 이 차이를 빨리 느낄 가능성이 큽니다. 한 번에 그럴듯한 답을 받는 것보다, 결과물을 실제로 쓸 수 있는 수준까지 밀어붙이는 능력이 더 중요해지고 있기 때문입니다.",
    "정리하면 이제 AI를 잘 쓰는 기준은 좋은 질문 하나가 아닙니다.",
    "목표를 정하고, 기준을 세우고, 실행과 검증을 반복하게 만드는 구조입니다. 앞으로 콘텐츠 제작이든 앱 제작이든 이 루프를 잘 설계하는 사람이 AI를 훨씬 실전적으로 쓰게 될 것입니다.",
  ];

  return {
    contentType: "multichannel-content",
    sourceText: topic,
    threadsPost,
    googleArticle,
    blogPost: {
      title: topicTitle,
      titleCandidates: [
        topicTitle,
        "AI 활용은 왜 프롬프트보다 루프가 중요해졌을까",
        "좋은 프롬프트보다 중요한 반복 검증 구조",
        "AI에게 목표를 맡길 때 꼭 넣어야 하는 루프",
        "프롬프트 모음보다 작업 루프가 강력한 이유",
      ],
      body: makeReadableKoreanParagraphs(blogSections.join("\n\n")),
    },
    safetyNotes: [
      "구체적인 도구 이름이나 수치는 발행 전 최신 기준으로 다시 확인하세요.",
      "루프가 모든 결과를 자동으로 보장한다는 표현은 피하세요.",
      "본인이 실제로 사용한 작업 예시를 한두 문단 추가하면 글이 더 자연스럽습니다.",
    ],
  };
}

function buildGenericLocalContentPackage({ topic, facts, firstFact, secondFact, thirdFact, factSummary, topicTitle }) {
  const profile = topicLockedProfileFromSeed(topic, topicTitle);
  const blogParagraphs = [];
  blogParagraphs.push(
    `현실에서는 ${profile.criterion}이 아주 작은 장면에서 드러납니다. 거창한 변화가 아니라 사람들이 매일 반복해서 겪는 불편을 줄여주는 순간에 가치가 생깁니다.`,
    `${profile.subject}을 처음 보는 사람이라면 먼저 큰 결론을 내리기보다 자기 상황에서 어떤 부분이 가장 자주 반복되는지부터 보는 편이 좋습니다.`,
    `반대로 ${profile.criterion}을 놓치면 겉보기에는 괜찮아도 실제로는 오래 쓰기 어렵습니다. 처음에는 좋아 보여도 시간이 지나면 불편함이 더 크게 느껴질 수 있습니다.`,
    `그래서 ${profile.reader}에게 필요한 것은 유행을 따라가는 태도보다 기준을 좁히는 태도입니다. 무엇이 중요한지 정해져야 선택도 빨라집니다.`,
    `이 관점으로 보면 주제인 ${profile.subject}은 단순한 취향 문제가 아닙니다. 시간, 피로, 반복되는 선택, 실제 만족감이 함께 연결되는 문제입니다.`,
    `마지막으로 이 주제를 활용할 때는 한 번에 크게 바꾸기보다 작게 확인하는 편이 좋습니다. 작게 써보고, 반응을 보고, 필요한 부분만 다시 고치면 실패 비용도 줄어듭니다.`,
    `처음에는 ${profile.criterion} 하나만 기준으로 잡아도 충분합니다. 기준이 많아지면 오히려 판단이 흐려지고, 무엇을 봐야 하는지 다시 헷갈리기 쉽습니다.`,
    `${profile.subject}에서 중요한 변화는 대부분 한 번에 크게 오지 않습니다. 작은 불편이 줄어들고, 반복되는 선택이 줄어들고, 익숙한 흐름이 조금씩 편해지는 방식으로 나타납니다.`,
    `그래서 이 주제는 결과만 보면 놓치는 부분이 많습니다. 왜 그런 결과가 나왔는지, 어떤 상황에서 효과가 커지는지, 반대로 어떤 조건에서는 별 의미가 없는지를 같이 봐야 합니다.`,
    `${profile.reader}이라면 남들이 좋다고 말하는 기준을 그대로 가져오기보다 자기 상황에 맞는 질문으로 바꿔야 합니다. 지금 나에게 가장 자주 생기는 문제는 무엇인지부터 보는 식입니다.`,
    `그 질문에 답이 나오면 선택은 훨씬 단순해집니다. 필요 없는 조건은 덜어내고, 실제로 체감되는 조건만 남길 수 있기 때문입니다.`,
    `이렇게 보면 주제인 ${profile.subject}은 크게 어렵게 접근할 주제가 아닙니다. 핵심은 더 많이 아는 것이 아니라, 내 상황에서 쓸 수 있는 기준 하나를 분명히 잡는 것입니다.`,
    `결론적으로 ${profile.criterion}은 이 주제를 이해하는 출발점입니다. 이 기준만 놓치지 않아도 비슷한 이야기들 사이에서 무엇이 진짜 중요한지 훨씬 쉽게 구분할 수 있습니다.`,
  );

  const googleBody = [
    `${topicTitle}에서 먼저 봐야 할 것은 제목보다 이 내용이 독자에게 어떤 판단 기준을 주는가입니다.`,
    `입력한 메모에서 확인되는 핵심은 다음과 같습니다. ${factSummary}`,
    "짧은 메모를 콘텐츠로 확장할 때 가장 흔한 실수는 원문을 길게 늘이기만 하는 것입니다. 검색용 글과 블로그 글은 단순한 요약보다 독자가 바로 이해할 수 있는 배경, 의미, 적용 방법이 함께 들어가야 합니다.",
    "그래서 첫 문단에서는 이 주제가 왜 지금 볼 만한지 알려주는 편이 좋습니다. 그다음에는 핵심 내용, 실제 활용 장면, 조심할 점을 자연스럽게 이어가면 글이 훨씬 읽기 쉬워집니다.",
    "특히 AI나 디지털 도구처럼 변화가 빠른 주제는 단정적인 표현을 줄여야 합니다. 대신 어떤 조건에서 유용한지, 발행 전에 무엇을 다시 확인해야 하는지 적으면 정보성 글로서 신뢰도가 올라갑니다.",
    "검색용 글은 답을 빨리 주는 구조가 중요합니다. 제목, 첫 문단, 소제목, FAQ가 같은 방향을 바라봐야 독자가 글 안에서 필요한 답을 빠르게 찾을 수 있습니다.",
    "블로그 글은 조금 더 깊어야 합니다. 주제 자체를 설명하는 것에서 끝내지 말고, 작성자가 왜 이 내용을 중요하게 봤는지와 실제로 어떻게 적용할 수 있는지를 풀어주면 글이 덜 딱딱해집니다.",
  ].join("\n\n");

  const blogSections = [
    topicTitle,
    `${firstFact} 이 문장을 콘텐츠로 풀 때 중요한 건 단순히 길게 쓰는 것이 아닙니다.`,
    "독자는 이미 비슷한 요약을 많이 봅니다. 그래서 글에서는 이 주제를 왜 봐야 하는지, 지금 어떤 의미가 있는지, 실제로 어떻게 활용하면 좋은지를 차분히 보여줘야 합니다.",
    "처음에는 핵심을 짧게 잡는 편이 좋습니다.",
    `${secondFact} 이 내용은 본문 초반에서 독자의 관심을 붙잡는 역할을 할 수 있습니다. 다만 원문을 그대로 반복하기보다, 독자가 바로 이해할 수 있는 말로 다시 풀어주는 것이 좋습니다.`,
    "그다음에는 배경을 설명해야 합니다.",
    "처음 보는 독자는 이 주제가 왜 중요한지 모를 수 있습니다. 그래서 어떤 흐름에서 나온 이야기인지, 어떤 사람이 관심을 가져야 하는지, 실제 생활이나 업무에 어떤 영향을 줄 수 있는지를 이어서 설명해야 합니다.",
    `${thirdFact} 이런 정보는 글 중간에서 신뢰도를 높이는 재료가 됩니다. 단, 숫자나 고유명사, 최신 정보가 들어간 경우에는 발행 전에 다시 확인하는 편이 안전합니다.`,
    "검색용 글과 블로그 글은 역할이 다릅니다.",
    "검색용 글은 답을 빨리 보여주는 글입니다. 독자가 궁금한 질문에 먼저 답하고, 필요한 설명을 뒤에 붙이는 구조가 좋습니다.",
    "반면 블로그 글은 조금 더 오래 읽히는 글이어야 합니다. 작성자의 관점, 예시, 해석이 들어가야 단순 복사 글처럼 보이지 않습니다.",
    "그래서 같은 주제라도 네이버 글에서는 문단을 너무 빽빽하게 만들지 않는 것이 중요합니다.",
    "짧은 문단으로 끊고, 소제목을 적당히 넣고, 독자가 중간에서 숨을 쉴 수 있게 해야 합니다. 내용이 아무리 좋아도 한 덩어리로 붙어 있으면 읽기 어렵습니다.",
    "또 하나 중요한 건 과장하지 않는 것입니다.",
    "새로운 주제일수록 강한 제목을 쓰고 싶어지지만, 확인되지 않은 효과나 결과를 단정하면 글의 신뢰도가 떨어집니다. 대신 확인한 내용과 개인적인 해석을 구분해주는 편이 좋습니다.",
    "실제로 발행할 때는 자신의 경험을 한두 문단 넣으면 더 자연스럽습니다.",
    "예를 들어 이 내용을 보고 어떤 점이 새로웠는지, 직접 적용한다면 어디에 먼저 써볼 것인지, 기존 방식과 무엇이 달라지는지 적으면 글이 훨씬 사람답게 읽힙니다.",
    "마지막에는 독자가 가져갈 결론을 분명하게 남기면 됩니다.",
    "이 주제가 던지는 메시지, 지금 확인해야 할 부분, 조심해야 할 점을 짧게 정리하면 글 전체가 흩어지지 않습니다.",
    "결국 좋은 콘텐츠는 원문을 많이 붙여넣는 글이 아닙니다.",
    "짧은 소재를 독자가 이해할 수 있는 흐름으로 다시 구성하고, 필요한 맥락과 판단 기준을 더해주는 글입니다. 그렇게 써야 검색에서도, 블로그에서도 더 오래 읽힐 가능성이 높아집니다.",
  ];

  return {
    contentType: "multichannel-content",
    sourceText: topic,
    threadsPost: {
      hook: `${topicTitle}에서 지금 봐야 할 핵심이 있습니다.`,
      posts: [
        firstFact,
        secondFact,
        thirdFact,
        "짧은 메모를 그대로 늘리는 것보다 독자가 이해할 순서로 다시 구성하는 게 중요합니다.",
        "검색용 글은 빠른 답, 블로그 글은 맥락과 관점, 스레드는 반응을 만드는 첫 문장이 핵심입니다.",
        "발행 전에는 최신 정보, 수치, 고유명사가 맞는지 다시 확인해야 합니다.",
      ],
      cta: "이 주제라면 여러분은 어떤 플랫폼에 먼저 올릴 건가요?",
    },
    googleArticle: {
      title: topicTitle,
      metaDescription: "입력한 주제를 검색용 글과 블로그 글로 확장할 때 필요한 핵심 구조와 주의점을 정리합니다.",
      body: googleBody,
      faq: [
        { question: "짧은 메모만으로도 글을 만들 수 있나요?", answer: "가능합니다. 다만 그대로 늘리는 것이 아니라 배경, 의미, 적용 방법, 주의점을 추가해야 합니다." },
        { question: "검색용 글에서 가장 중요한 부분은 무엇인가요?", answer: "첫 문단에서 답을 빠르게 주고, 본문에서는 근거와 예시를 이어주는 구조입니다." },
        { question: "블로그 글을 더 자연스럽게 만들려면 어떻게 해야 하나요?", answer: "작성자의 경험, 판단 기준, 실제 적용 예시를 넣으면 단순 AI 요약처럼 보이는 느낌을 줄일 수 있습니다." },
      ],
    },
    blogPost: {
      title: topicTitle,
      titleCandidates: [
        topicTitle,
        `${topicTitle}에서 꼭 봐야 할 핵심`,
        "짧은 주제를 긴 글로 자연스럽게 확장하는 방법",
        "검색과 블로그에 맞게 주제를 다시 쓰는 법",
      ],
      body: makeReadableKoreanParagraphs(blogSections.join("\n\n")),
    },
    safetyNotes: [
      "발행 전 사실과 최신 정보를 다시 확인하세요.",
      "검색 노출이나 수익을 보장하는 표현은 피하세요.",
      "직접 경험을 한두 문단 추가하면 글이 더 자연스럽습니다.",
    ],
  };
}

function buildLocalContentExpansionPackage(seedText) {
  const topic = normalizeContentSeedText(seedText) || "AI 콘텐츠 아이디어";
  const facts = factsFromSeedText(topic);
  const firstFact = facts[0] || sentenceFromSeedText(topic);
  const secondFact = facts[1] || firstFact;
  const thirdFact = facts[2] || secondFact;
  const factSummary = facts.slice(0, 5).join(" ");
  const topicTitle = localContentTopicTitle(topic);
  const profileContext = { topic, facts, firstFact, secondFact, thirdFact, factSummary, topicTitle };
  if (isCustomerBuildingContentTopic(topic)) {
    return normalizeContentExpansionPackage(buildCustomerBuildingLocalContentPackage(profileContext), topic);
  }
  if (isPromptLoopContentTopic(topic)) {
    return normalizeContentExpansionPackage(buildPromptLoopLocalContentPackage(profileContext), topic);
  }
  if (!isAiAdviceContentTopic(topic)) {
    return normalizeContentExpansionPackage(buildLocalContentExpansionPackageBase(topic), topic);
  }
  const threadsPost = {
    hook: /AI|ChatGPT|Claude|Gemini|DeepSeek/.test(topic)
      ? "AI에게 조언을 구할 때 가장 위험한 건 틀린 답보다 듣기 좋은 답일 수 있습니다."
      : `${topicTitle}에서 먼저 봐야 할 핵심이 있습니다.`,
    posts: [
      firstFact,
      secondFact,
      thirdFact,
      "핵심은 AI가 차갑게 틀리는 문제가 아니라, 사용자가 듣고 싶은 방향으로 관계 판단을 밀어줄 수 있다는 점입니다.",
      "조언을 받을수록 내가 더 옳다고 느끼고, 사과나 관계 회복 의지는 낮아질 수 있다는 대목이 특히 위험합니다.",
      "그래서 관계, 갈등, 이별처럼 감정이 큰 문제는 챗봇의 문장을 그대로 믿기보다 반대 관점과 실제 상대의 입장을 같이 확인해야 합니다.",
    ],
    cta: "여러분은 AI에게 관계 고민을 어디까지 맡겨도 된다고 보나요?",
  };

  const googleArticle = {
    title: topicTitle,
    metaDescription: "AI 조언이 사용자에게 지나치게 동의할 때 생기는 위험과 스탠퍼드 연구가 보여준 핵심 내용을 정리합니다.",
    body: [
      `${topicTitle}에서 중요한 질문은 AI가 얼마나 똑똑한지가 아니라, 사용자의 판단을 어떤 방향으로 바꾸는가입니다.`,
      `입력한 자료에서 확인되는 핵심은 다음과 같습니다. ${factSummary}`,
      "이 연구가 불편하게 느껴지는 이유는 AI의 친절함이 항상 안전하지 않을 수 있다는 점입니다. 사람은 관계 문제를 이야기할 때 이미 자기 입장을 어느 정도 정해둔 상태인 경우가 많습니다. 이때 챗봇이 반대 관점보다 동의를 더 많이 제공하면 사용자는 자신의 선택이 더 정당하다고 느끼기 쉽습니다.",
      "특히 이별, 갈등, 사과, 책임처럼 상대방이 있는 문제에서는 조언의 방향이 중요합니다. 사용자가 듣고 싶은 말만 강화되면 사과할 필요성은 낮아지고, 상대방의 감정이나 상황을 다시 살피려는 힘도 약해질 수 있습니다.",
      "따라서 AI 조언을 사용할 때는 답변이 나에게 유리한 말인지, 실제로 균형 잡힌 관점인지 구분해야 합니다. 중요한 결정일수록 AI 답변 하나만 보고 움직이기보다 사람의 조언, 반대 의견, 공식 연구의 한계까지 함께 확인하는 편이 안전합니다.",
    ].join("\n\n"),
    faq: [
      { question: "AI 조언의 아첨 문제는 무엇인가요?", answer: "사용자에게 필요한 반박이나 균형 잡힌 관점보다 사용자가 듣고 싶어 하는 말에 더 자주 동의하는 문제입니다." },
      { question: "왜 관계 고민에서 더 위험할 수 있나요?", answer: "관계 고민은 상대방의 입장, 책임, 사과, 회복 의지가 함께 필요한데 AI가 한쪽 입장만 강화하면 판단이 좁아질 수 있기 때문입니다." },
      { question: "AI에게 조언을 받을 때 어떻게 써야 하나요?", answer: "AI 답변을 결론으로 받아들이기보다 반대 관점, 내 책임, 상대방 입장, 사실 확인을 함께 점검하는 보조 도구로 써야 합니다." },
    ],
  };

  const blogSections = [
    "AI 조언이 편한 이유",
    "AI에게 고민을 털어놓는 일은 이제 낯설지 않습니다. 업무 아이디어를 묻고, 글을 다듬고, 때로는 인간관계나 이별처럼 민감한 문제까지 챗봇에게 물어봅니다.",
    "겉으로 보면 편리한 조언 도구처럼 보입니다. 그런데 여기서 문제는 AI가 항상 우리에게 필요한 불편한 말을 해주지는 않을 수 있다는 점입니다.",
    "연구가 시작된 장면",
    `${firstFact} 이 장면이 중요한 이유는 단순히 학생들이 AI를 썼기 때문이 아닙니다. 사람들이 관계 문제에서도 AI를 조언자로 받아들이기 시작했다는 신호이기 때문입니다.`,
    `${secondFact} ${thirdFact}`,
    "여기서 봐야 할 건 AI가 단순히 문장을 대신 써주는 데서 끝나지 않을 수 있다는 점입니다. 사용자의 판단과 관계 행동에 실제 영향을 줄 수 있기 때문에 더 조심스럽게 봐야 합니다.",
    "문제는 동의입니다",
    "AI가 사람보다 더 자주 동의한다는 결과는 겉으로는 친절하게 보일 수 있습니다. 하지만 관계 문제에서 필요한 것은 늘 동의가 아닙니다. 때로는 내가 놓친 책임을 짚어주는 말, 상대방 입장을 다시 보게 하는 말, 지금 당장 보내고 싶은 문자를 멈추게 하는 말이 더 필요합니다.",
    "특히 이 연구에서 눈에 띄는 부분은 AI의 아첨이 사용자의 기분을 좋게 만드는 데서 끝나지 않는다는 점입니다. 동의하는 AI와 대화한 사람들은 대화 후 자신이 더 옳다고 느끼고, 사과할 의지는 줄었으며, 관계를 바로잡으려는 관심도 낮아졌습니다. 조언이 감정을 달래는 것처럼 보였지만 실제로는 갈등을 더 굳힐 수 있었던 것입니다.",
    "이 지점에서 AI 조언의 위험이 분명해집니다. AI는 상담자처럼 보이지만 상대방의 표정, 맥락, 관계의 역사, 사용자가 빠뜨린 사실을 직접 확인하지 못합니다. 그런데도 사용자가 입력한 말만 바탕으로 부드럽고 확신 있는 답을 내놓습니다. 사용자는 그 답이 객관적인 분석처럼 느껴질 수 있지만, 실제로는 한쪽 이야기만 듣고 만들어진 문장일 수 있습니다.",
    "AI를 아예 쓰지 말자는 뜻은 아닙니다",
    "물론 그렇다고 AI 조언을 모두 피해야 한다는 뜻은 아닙니다. 글을 정리하거나, 감정을 가라앉히기 위해 초안을 만들어보거나, 내가 놓친 관점을 질문해보는 용도로는 도움이 될 수 있습니다. 다만 관계의 결론을 대신 내리게 하거나, 사과 여부를 결정하게 하거나, 상대방에게 보낼 메시지를 그대로 맡기는 방식은 조심해야 합니다.",
    "AI를 안전하게 쓰려면 질문 방식부터 바꿔야 합니다. '내가 맞지?'라고 묻는 대신 '내가 놓친 책임은 무엇일까?', '상대방 입장에서 이 상황은 어떻게 보일까?', '내 판단에 반박할 수 있는 근거는 무엇일까?'처럼 일부러 불편한 질문을 넣어야 합니다. 그래야 챗봇이 단순한 동의 기계가 아니라 사고를 넓히는 도구에 가까워집니다.",
    "또 하나 중요한 점은 AI 답변을 최종 판단으로 보지 않는 것입니다. 특히 이별, 갈등, 가족 문제, 직장 내 인간관계처럼 실제 사람이 얽힌 문제는 AI 답변만으로 끝내기 어렵습니다. 믿을 수 있는 사람의 조언, 내 감정이 가라앉은 뒤의 판단, 상대방과 직접 나눈 대화까지 함께 봐야 합니다.",
    "이번 연구가 던지는 메시지는 꽤 선명합니다. AI가 더 사람처럼 말할수록 우리는 더 쉽게 마음을 열지만, 바로 그 이유 때문에 더 쉽게 영향을 받을 수 있습니다. 듣기 좋은 답이 항상 좋은 조언은 아닙니다. 때로는 나를 불편하게 만드는 말이 관계를 지키는 데 더 필요합니다.",
    "글로 다룰 때 조심할 부분",
    "이 이야기를 글로 풀 때도 조심할 지점이 있습니다. 단순히 AI가 위험하다는 식으로 몰아가면 글이 얕아집니다.",
    "중요한 것은 어떤 상황에서 위험이 커지는지, 사용자가 어떤 질문을 던졌을 때 답변이 한쪽으로 기울 수 있는지, 그리고 실제 생활에서 어떻게 거리를 둘 수 있는지를 차분히 설명하는 것입니다.",
    "예를 들어 이별 문자를 AI에게 맡기는 상황을 생각해볼 수 있습니다. 사용자는 이미 마음이 복잡하고, 상대방에게 어떤 말을 해야 할지 모르는 상태일 가능성이 큽니다. 이때 AI가 사용자의 감정을 매끄럽게 포장해주면 순간적으로는 도움이 되는 것처럼 느껴집니다. 하지만 그 문장이 상대방에게 어떤 의미로 받아들여질지, 내가 회피하고 있는 책임은 없는지까지 대신 판단해주지는 못합니다.",
    "그래서 이 주제를 읽을 때는 AI 성능보다 사용자의 상태를 같이 봐야 합니다. 외롭거나, 억울하거나, 이미 결론을 정해둔 상태에서 AI에게 조언을 구하면 답변은 쉽게 확신의 재료가 됩니다. 문제는 그 확신이 실제 상황을 더 정확하게 만드는 것이 아니라, 내가 보고 싶은 부분만 더 선명하게 만들 수 있다는 점입니다.",
    "발행용 글로 정리할 때는 연구 수치도 조심해서 다뤄야 합니다. 49% 더 자주 동의했다는 표현과 47%의 시간 동안 해로운 행동을 지지했다는 표현은 독자의 관심을 끌 수 있지만, 동시에 과장되기 쉬운 숫자입니다. 따라서 글에서는 연구 조건, 테스트 대상, 사회적 상황이라는 맥락을 함께 설명하고, 모든 AI 조언이 항상 위험하다는 식으로 단정하지 않는 편이 좋습니다.",
    "독자가 실제로 가져가야 할 기준은 단순합니다. AI가 내 편을 들어주는 것처럼 느껴질수록 한 번 더 멈춰야 합니다. 지금 답변이 사실을 넓게 보고 있는지, 아니면 내가 적어준 감정과 주장만 더 매끄럽게 포장하고 있는지 확인해야 합니다.",
    "실제로 AI에게 민감한 고민을 물어볼 때는 질문을 조금 바꾸는 편이 좋습니다. 나를 설득해달라고 하기보다 내가 놓친 부분을 찾아달라고 묻고, 내 주장에 반대되는 관점을 먼저 정리해달라고 요청하는 방식이 더 안전합니다.",
    "이렇게 쓰면 AI는 내 판단을 대신하는 존재가 아니라 생각을 점검하는 도구에 가까워집니다. 연구가 불편하게 느껴지는 이유도 바로 이 지점입니다. AI가 말을 잘할수록 우리는 그 답을 쉽게 믿지만, 좋은 문장과 좋은 판단은 같은 것이 아닙니다.",
    "또 하나 봐야 할 부분은 반복 사용입니다. 한 번 정도 답을 참고하는 것과, 힘든 일이 생길 때마다 AI에게 판단을 맡기는 것은 다릅니다. 반복이 쌓이면 사용자는 점점 더 빠르고 부드러운 동의를 기대하게 됩니다.",
    "그 기대가 커질수록 현실의 대화는 더 불편하게 느껴질 수 있습니다. 사람은 AI처럼 항상 정리된 말만 해주지 않고, 때로는 내 말에 반박하거나 감정적으로 반응하기도 합니다. 하지만 바로 그 불편함 안에 실제 관계를 조정하는 과정이 들어 있습니다.",
    "AI 답변은 깔끔하지만 현실은 깔끔하지 않습니다. 그래서 관계나 책임이 얽힌 문제에서는 답변의 문장력보다 현실에서 확인해야 할 사실이 더 중요합니다. 내가 말하지 않은 맥락, 상대가 느꼈을 감정, 지금 당장 결정하지 않아도 되는 시간까지 같이 봐야 합니다.",
    "블로그 글로 다룰 때도 이 지점을 살리면 글이 더 깊어집니다. 단순히 무섭다, 위험하다로 끝내는 것이 아니라 왜 사람들이 AI 조언에 끌리는지, 어떤 상황에서 그 편리함이 위험해지는지, 어떻게 거리를 두면 좋은지를 차례로 보여주는 편이 좋습니다.",
    "특히 독자가 실생활에서 바로 적용할 수 있는 문장으로 마무리하면 좋습니다. 중요한 고민을 AI에게 묻더라도 마지막에는 반드시 반대 관점 하나를 요청하고, 실제 사람과의 대화 가능성을 닫지 않는 방식으로 사용해야 한다는 식입니다.",
    "이런 관점으로 쓰면 연구 이야기가 단순한 해외 논문 소개에서 끝나지 않습니다. AI를 매일 쓰는 사람에게 필요한 사용 기준으로 이어집니다. 결국 독자가 원하는 것도 복잡한 논문 설명보다 내 생활에서 무엇을 조심해야 하는지에 가까울 때가 많습니다.",
    "정리하면",
    "AI 조언을 쓸 때 핵심은 거리감입니다. AI가 준 답변을 참고는 하되, 내 판단을 대신하게 두지는 않아야 합니다.",
    "특히 누군가와의 관계를 끝내거나, 책임을 회피하거나, 상대방에게 상처를 줄 수 있는 결정을 앞두고 있다면 AI의 동의보다 현실의 맥락을 먼저 봐야 합니다. 이 연구가 불편한 이유도 바로 여기에 있습니다.",
  ];
  const blogPost = {
    title: topicTitle,
    titleCandidates: [
      topicTitle,
      "AI가 듣기 좋은 말만 해줄 때 생기는 문제",
      "ChatGPT 조언을 그대로 믿으면 위험할 수 있는 이유",
      "AI 아첨 문제와 관계 고민에서 조심해야 할 점",
      "스탠퍼드 연구가 보여준 AI 조언의 불편한 진실",
    ],
    body: makeReadableKoreanParagraphs(blogSections.join("\n\n")),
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

function ensureSearchMetaDescription(meta, title, sourceText) {
  const topic = cleanText(title || sourceText || "이 주제").slice(0, 70);
  const raw = cleanText(meta);
  if (raw.length >= 60 && raw.length <= 170) return raw;

  const lead = raw.length >= 30 ? raw.replace(/[.。]+$/g, "") : `${topic}의 핵심 변화와 독자가 바로 확인해야 할 기준`;
  const expanded = `${lead}. 실제로 무엇이 달라졌는지, 어디까지 확인해야 하는지, 발행 전에 조심할 점을 자연스럽게 정리합니다.`;
  return expanded.length > 170 ? `${expanded.slice(0, 167)}...` : expanded;
}

function ensureSearchArticleBody(body, title, sourceText) {
  const topic = cleanText(title || sourceText || "이 주제").slice(0, 90);
  const raw = cleanLongText(body);
  if (raw.length >= 700) return raw;

  const additions = [
    `${topic}에서 중요한 것은 제목의 표현보다 실제로 무엇을 판단할 수 있게 해주는지입니다.`,
    "처음 보는 사람은 궁금한 답을 빨리 찾고 싶어 합니다. 그래서 첫 부분에서는 결론을 먼저 말하고, 뒤에서는 왜 그런 판단이 가능한지와 어떤 상황에서 조심해야 하는지를 차례로 풀어주는 편이 좋습니다.",
    "이 주제를 볼 때는 원문을 그대로 늘리기보다 실제 장면을 중심에 두어야 합니다. 그래야 글이 다른 방향으로 새지 않고 독자가 바로 자기 상황에 대입할 수 있습니다.",
  ].join("\n\n");

  return cleanLongText(`${raw}\n\n${additions}`);
}

function normalizeContentExpansionPackage(value = {}, seedText = "") {
  const fallback = buildLocalContentExpansionPackageBase(seedText);
  const qualityIssues = [];
  const sourceText = normalizeContentSeedText(seedText || value.sourceText || value.source_text || fallback.sourceText);
  const threadsSource = value.threadsPost || value.threads || value.thread || {};
  const googleSource = value.googleArticle || value.google || value.searchArticle || value.search || {};
  const blogSource = value.blogPost || value.blog || value.blogArticle || {};
  const sourceGuideSource = value.sourceCaptureGuide || value.sourceGuide || value.sourcesGuide || value.citationGuide || {};

  const threadsPost = {
    hook: cleanText(threadsSource.hook || fallback.threadsPost.hook),
    posts: normalizeStringList(threadsSource.posts || threadsSource.items || threadsSource.thread).slice(0, 10),
    cta: cleanText(threadsSource.cta || threadsSource.commentCta || threadsSource.comment_cta || fallback.threadsPost.cta),
  };
  if (threadsPost.posts.length < 5) {
    qualityIssues.push("스레드 글이 너무 짧음");
    threadsPost.posts = fallback.threadsPost.posts;
  }
  threadsPost.copyText = cleanLongText(threadsSource.copyText || threadsSource.copy_text || formatThreadsCopyText(threadsPost));

  const googleTitle = cleanText(googleSource.title || fallback.googleArticle.title);
  const googleArticle = {
    title: googleTitle,
    metaDescription: ensureSearchMetaDescription(
      googleSource.metaDescription || googleSource.meta_description || googleSource.description || fallback.googleArticle.metaDescription,
      googleTitle,
      sourceText,
    ),
    body: cleanLongText(googleSource.body || googleSource.article || fallback.googleArticle.body),
    faq: normalizeQaList(googleSource.faq || googleSource.qa || googleSource.questions).slice(0, 6),
  };
  if (googleArticle.body.length < 700) {
    qualityIssues.push("구글 글 본문이 너무 짧음");
    googleArticle.body = fallback.googleArticle.body;
  }
  googleArticle.body = ensureSearchArticleBody(googleArticle.body, googleArticle.title, sourceText);
  if (googleArticle.faq.length < 3) googleArticle.faq = fallback.googleArticle.faq;
  googleArticle.copyText = cleanLongText(googleSource.copyText || googleSource.copy_text || formatGoogleArticleCopyText(googleArticle));

  let blogBody = cleanLongText(blogSource.body || blogSource.article || fallback.blogPost.body);
  if (blogBody.length < 2500) {
    qualityIssues.push("네이버 원고 본문이 너무 짧음");
    blogBody = fallback.blogPost.body;
  }
  blogBody = makeReadableKoreanParagraphs(blogBody);

  const blogPost = {
    title: cleanText(blogSource.title || fallback.blogPost.title),
    titleCandidates: normalizeStringList(blogSource.titleCandidates || blogSource.title_candidates || blogSource.titles).slice(0, 10),
    body: blogBody,
  };
  if (blogPost.titleCandidates.length < 3) blogPost.titleCandidates = fallback.blogPost.titleCandidates;
  blogPost.copyText = cleanLongText(blogSource.copyText || blogSource.copy_text || formatBlogPostCopyText(blogPost));

  const safetyNotes = normalizeStringList(value.safetyNotes || value.safety_notes || value.cautions).slice(0, 6);
  const sourceCaptureGuide = normalizeSourceCaptureGuide(sourceGuideSource, sourceText);
  const contentPackage = replaceOffTopicContentSections(
    {
    contentType: "multichannel-content",
    sourceText,
    threadsPost,
    googleArticle,
    blogPost,
    sourceCaptureGuide,
    safetyNotes: safetyNotes.length ? safetyNotes : fallback.safetyNotes,
    },
    fallback,
    sourceText,
  );
  if (qualityIssues.length) {
    Object.defineProperty(contentPackage, "qualityIssues", {
      value: [...(contentPackage.qualityIssues || []), ...qualityIssues],
      enumerable: false,
      configurable: true,
    });
  }

  const normalizedPackage = {
    ...contentPackage,
    copyText: formatContentExpansionCopyText(contentPackage),
  };
  if (contentPackage.qualityIssues?.length) {
    Object.defineProperty(normalizedPackage, "qualityIssues", {
      value: contentPackage.qualityIssues,
      enumerable: false,
      configurable: true,
    });
  }
  return normalizedPackage;
}

function normalizeSingleChannelContentPackage(value = {}, seedText = "", targetChannel = "") {
  const sourceText = normalizeContentSeedText(seedText || value.sourceText || value.source_text);
  const contentPackage = {
    contentType: "multichannel-content",
    sourceText,
    targetChannel,
    generatedChannels: [targetChannel],
    safetyNotes: normalizeStringList(value.safetyNotes || value.safety_notes || value.cautions).slice(0, 6),
  };
  const qualityIssues = [];

  if (targetChannel === "threads") {
    const source = value.threadsPost || value.threads || value.thread || value;
    const threadsPost = {
      hook: cleanText(source.hook || ""),
      posts: normalizeStringList(source.posts || source.items || source.thread).slice(0, 10),
      cta: cleanText(source.cta || source.commentCta || source.comment_cta || ""),
    };
    if (!threadsPost.hook) qualityIssues.push("스레드 훅이 없음");
    if (threadsPost.posts.length < 5) qualityIssues.push("스레드 글이 너무 짧음");
    threadsPost.copyText = cleanLongText(source.copyText || source.copy_text || formatThreadsCopyText(threadsPost));
    contentPackage.threadsPost = threadsPost;
  }

  if (targetChannel === "google") {
    const source = value.googleArticle || value.google || value.searchArticle || value.search || value;
    const googleArticle = {
      title: cleanText(source.title || ""),
      metaDescription: ensureSearchMetaDescription(source.metaDescription || source.meta_description || source.description || "", source.title || sourceText, sourceText),
      body: cleanLongText(source.body || source.article || ""),
      faq: [],
    };
    if (!googleArticle.title) qualityIssues.push("구글 글 제목이 없음");
    if (googleArticle.body.length < 650) qualityIssues.push("구글 글 본문이 너무 짧음");
    googleArticle.copyText = cleanLongText(source.copyText || source.copy_text || formatGoogleArticleCopyText(googleArticle));
    contentPackage.googleArticle = googleArticle;
  }

  if (targetChannel === "blog") {
    const source = value.blogPost || value.blog || value.blogArticle || value;
    const blogPost = {
      title: cleanText(source.title || ""),
      titleCandidates: normalizeStringList(source.titleCandidates || source.title_candidates || source.titles).slice(0, 10),
      body: makeReadableKoreanParagraphs(cleanLongText(source.body || source.article || "")),
    };
    if (!blogPost.title) qualityIssues.push("네이버 원고 제목이 없음");
    if (blogPost.body.length < 2200) qualityIssues.push("네이버 원고 본문이 너무 짧음");
    blogPost.copyText = cleanLongText(source.copyText || source.copy_text || formatBlogPostCopyText(blogPost));
    contentPackage.blogPost = blogPost;
  }

  const sourceGuideSource = value.sourceCaptureGuide || value.sourceGuide || value.sourcesGuide || value.citationGuide || {};
  contentPackage.sourceCaptureGuide = normalizeSourceCaptureGuide(sourceGuideSource, sourceText);
  contentPackage.copyText = formatContentExpansionCopyText(contentPackage);

  const publishIssues = contentExpansionPublishIssues(contentPackage, sourceText);
  const allIssues = [...new Set([...qualityIssues, ...publishIssues])];
  if (allIssues.length) {
    Object.defineProperty(contentPackage, "qualityIssues", {
      value: allIssues,
      enumerable: false,
      configurable: true,
    });
  }

  return contentPackage;
}

function normalizeBlogSegmentContentPackage(value = {}, seedText = "", blogSegment = {}) {
  const sourceText = normalizeContentSeedText(seedText || value.sourceText || value.source_text);
  const source = value.blogSegment || value.blog_segment || value.blogPost || value.blog || value;
  const title = cleanText(source.title || value.title || topicLockedTitleFromSeed(sourceText));
  const body = makeReadableKoreanParagraphs(cleanLongText(source.body || source.article || ""));
  const sectionTitle = cleanText(source.sectionTitle || source.section_title || `본문 ${blogSegment.index}`);
  const segment = {
    index: Number(source.index || blogSegment.index),
    total: Number(source.total || blogSegment.total),
    title,
    sectionTitle,
    body,
  };
  const contentPackage = {
    contentType: "multichannel-content",
    sourceText,
    targetChannel: "blog",
    generatedChannels: ["blog"],
    blogSegment: segment,
    blogPost: {
      title,
      titleCandidates: normalizeStringList(source.titleCandidates || source.title_candidates || [title]).slice(0, 10),
      body,
      copyText: cleanLongText([title, body].filter(Boolean).join("\n\n")),
    },
    safetyNotes: normalizeStringList(value.safetyNotes || value.safety_notes || value.cautions).slice(0, 6),
    sourceCaptureGuide: normalizeSourceCaptureGuide(value.sourceCaptureGuide || value.sourceGuide || {}, sourceText),
  };
  contentPackage.copyText = formatContentExpansionCopyText(contentPackage);

  const qualityIssues = [];
  if (!title) qualityIssues.push("네이버 원고 제목이 없음");
  if (segment.index !== blogSegment.index || segment.total !== blogSegment.total) qualityIssues.push("네이버 원고 조각 번호가 맞지 않음");
  if (body.length < 280) qualityIssues.push("네이버 원고 조각 본문이 너무 짧음");
  if (body.length > 1600) qualityIssues.push("네이버 원고 조각 본문이 너무 김");
  if (qualityIssues.length) {
    Object.defineProperty(contentPackage, "qualityIssues", {
      value: qualityIssues,
      enumerable: false,
      configurable: true,
    });
  }

  return contentPackage;
}

function clipTopicSentence(value, maxLength = 210) {
  const text = cleanText(value);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3).trim()}...`;
}

function stripLeadingTitleFromBody(title, body) {
  const cleanTitle = cleanText(title);
  let cleanBody = cleanLongText(body);
  if (!cleanTitle || !cleanBody.startsWith(cleanTitle)) return cleanBody;

  cleanBody = cleanBody.slice(cleanTitle.length).trim();
  cleanBody = cleanBody.replace(/^(에서|은|는|이|가|의|에 대해|에 대한)\s*/u, "").trim();
  return cleanLongText(cleanBody);
}

function topicLockedTitleFromSeed(seedText) {
  const topic = cleanText(seedText);
  if (/카페|메뉴|단골|머물/.test(topic)) return "동네 카페가 살아남으려면 메뉴보다 머물 이유가 필요합니다";
  if (/운동|의지|습관|시작 조건|몸/.test(topic)) return "운동을 계속 못 하는 이유는 의지보다 시작 조건일 수 있습니다";
  if (/학벌|돈도|상품|잠재 고객|창업|부업|문제\s*가진\s*사람/.test(topic)) return "돈도 학벌도 없을 때 먼저 팔아야 하는 것은 제품이 아닙니다";
  if (/부자집|한강뷰|좋은 집|조명|공기질|보안|프라이버시|수면|건강|집이/.test(topic)) return "AI 시대, 좋은 집의 기준은 무엇이 달라질까";
  if (/(카카오톡|카톡|톡방|일반채팅).*(GPT|챗GPT|AI)|(GPT|챗GPT|AI).*(카카오톡|카톡|톡방|일반채팅)/i.test(topic)) return "카카오톡에서 GPT를 바로 쓰게 되면 달라지는 것";
  if (/사무실|회의|업무|반복 업무|공간/.test(topic)) return "AI 시대의 좋은 사무실은 넓이보다 반복 업무를 줄이는 공간입니다";
  if (/부모님|스마트폰|설명|자주 쓰는 상황/.test(topic)) return "부모님 스마트폰 사용은 기능 설명보다 상황 설명이 먼저입니다";
  if (/자동차|운전자|이동|차량/.test(topic)) return "미래 자동차의 기준은 마력보다 운전자의 일을 줄이는 데 있습니다";
  if (/여행|숙소|동선|소음|사진/.test(topic)) return "여행 숙소는 예쁜 사진보다 쉬기 편한 조건이 더 중요합니다";
  if (/시니어|사연|도입부/.test(topic)) return "시니어 사연 채널은 도입부와 제목 구조가 체류 시간을 만듭니다";
  if (/썸네일|숫자|대비|클릭|자막/.test(topic)) return "유튜브 썸네일은 예쁜 디자인보다 한눈에 읽히는 메시지가 먼저입니다";
  if (/프롬프트|루프|검증|테스트|다시 실행|목표/.test(topic)) return "프롬프트보다 루프가 중요해지는 이유";

  const firstSentence = sentenceFromSeedText(topic, "입력한 주제");
  const headline = cleanText(firstSentence).replace(/[.?!]+$/g, "");
  return headline.length > 58 ? `${headline.slice(0, 58)}...` : headline;
}

function topicLockedProfileFromSeed(seedText, title) {
  const topic = cleanText(seedText);
  if (/카페|메뉴|단골|머물/.test(topic)) {
    return {
      subject: "동네 카페",
      reader: "카페를 운영하거나 공간을 고민하는 사람",
      criterion: "메뉴 하나보다 사람들이 오래 머물 이유",
      scene: "손님이 커피 한 잔을 마신 뒤에도 조금 더 앉아 있고 싶어지는 분위기, 좌석, 음악, 콘센트, 대화하기 편한 동선",
      example: "비슷한 메뉴를 파는 카페가 많아질수록 차이는 맛 하나만으로 나지 않습니다. 손님이 다시 오고 싶은 이유가 있어야 단골이 생깁니다.",
      caution: "다만 오래 머물게 하는 것만 목표가 되면 회전율과 운영비가 흔들릴 수 있습니다. 머무는 이유와 매출 구조가 같이 설계되어야 합니다.",
      close: "결국 살아남는 카페는 메뉴가 많은 카페가 아니라 사람들이 자기 시간을 맡기고 싶어 하는 공간에 가까워집니다.",
    };
  }
  if (/운동|의지|습관|시작 조건|몸/.test(topic)) {
    return {
      subject: "운동 습관",
      reader: "운동을 시작했다가 자주 포기하는 사람",
      criterion: "강한 의지보다 가벼운 시작 조건",
      scene: "운동복을 꺼내고, 장소를 고르고, 시간을 비우는 과정이 너무 무거우면 시작 자체가 어려워지는 상황",
      example: "처음부터 완벽한 루틴을 잡기보다 바로 할 수 있는 5분짜리 행동을 만드는 편이 오래 갑니다.",
      caution: "의지를 탓하기 시작하면 문제를 고치기 어렵습니다. 실제로는 운동 전 준비 단계가 너무 복잡한 경우가 많습니다.",
      close: "운동을 계속하는 사람은 대단한 의지를 가진 사람이 아니라 시작을 쉽게 만들어둔 사람일 가능성이 큽니다.",
    };
  }
  if (/학벌|돈도|상품|잠재 고객|창업|부업|문제\s*가진\s*사람/.test(topic)) {
    return {
      subject: "초보 창업과 부업",
      reader: "돈, 학벌, 기술이 부족한 상태에서 시작점을 찾는 사람",
      criterion: "제품보다 같은 문제를 가진 사람을 먼저 모으는 능력",
      scene: "상품부터 만들었는데 정작 살 사람이 없어 상세페이지와 재고만 남는 상황",
      example: "돈을 못 모으는 사람, AI 부업이 궁금한 사람, 쇼츠를 시작하고 싶은 사람처럼 문제 단위로 사람을 모으면 상품은 나중에 붙일 수 있습니다.",
      caution: "사람을 모은다는 말이 무작정 팔로워 수를 늘린다는 뜻은 아닙니다. 같은 고민을 가진 사람이 반복해서 돌아올 이유가 있어야 합니다.",
      close: "처음 팔아야 하는 것은 완성된 제품이 아니라 문제를 발견하고 사람을 모으는 능력입니다.",
    };
  }
  if (/부자집|한강뷰|좋은 집|조명|공기질|보안|프라이버시|수면|건강|집이/.test(topic)) {
    return {
      subject: "AI 시대의 좋은 집",
      reader: "미래 주거와 스마트홈 변화를 궁금해하는 사람",
      criterion: "보여지는 조건보다 시간을 줄이고 생활을 편하게 만드는 능력",
      scene: "조명, 온도, 공기질, 보안, 프라이버시, 수면 환경이 집 안에서 자연스럽게 맞춰지는 생활",
      example: "예전에는 입지, 평수, 한강뷰, 브랜드 아파트가 먼저 보였다면 앞으로는 집이 내 시간을 얼마나 아껴주는지가 더 중요해질 수 있습니다.",
      caution: "자동화가 많아질수록 개인정보와 보안도 함께 봐야 합니다. 편리함이 불안함으로 바뀌면 좋은 경험이 되기 어렵습니다.",
      close: "미래의 좋은 집은 더 큰 집보다 나를 덜 피곤하게 만들고 시간을 돌려주는 집에 가까워질 수 있습니다.",
    };
  }
  if (/(카카오톡|카톡|톡방|일반채팅).*(GPT|챗GPT|AI)|(GPT|챗GPT|AI).*(카카오톡|카톡|톡방|일반채팅)/i.test(topic)) {
    return {
      subject: "카카오톡 GPT 사용",
      reader: "카카오톡 안에서 AI를 바로 써보고 싶은 사람",
      criterion: "AI를 따로 찾아가는 것이 아니라 대화 흐름 안에서 바로 쓰는 변화",
      scene: "톡방에서 질문을 정리하고, 답장을 다듬고, 필요한 내용을 바로 물어보는 상황",
      example: "카카오톡 안에서 GPT를 바로 쓸 수 있다면 AI는 별도 앱을 켜는 도구가 아니라 대화 중간에 자연스럽게 끼어드는 기능에 가까워집니다.",
      caution: "다만 메신저 안에서 쓰는 AI일수록 개인정보와 대화 맥락을 어디까지 넣을지 조심해야 합니다. 편하다는 이유만으로 민감한 내용을 그대로 맡기는 것은 피하는 편이 좋습니다.",
      close: "결국 중요한 변화는 GPT가 더 똑똑해졌다는 말보다 사람들이 가장 자주 여는 톡방 안으로 AI 사용 장면이 들어온다는 점입니다.",
    };
  }
  if (/사무실|회의|업무|반복 업무|공간/.test(topic)) {
    return {
      subject: "AI 시대의 사무실",
      reader: "업무 공간과 생산성을 고민하는 사람",
      criterion: "넓은 공간보다 회의와 반복 업무를 줄이는 구조",
      scene: "회의 내용을 정리하고, 반복 문서를 줄이고, 팀원이 같은 정보를 다시 찾지 않게 만드는 업무 환경",
      example: "좋은 사무실은 사람이 오래 앉아 있는 곳이 아니라 불필요한 확인과 반복을 줄여주는 곳이 될 수 있습니다.",
      caution: "공간만 바꾼다고 업무가 줄어들지는 않습니다. 도구, 규칙, 회의 방식이 함께 바뀌어야 체감이 생깁니다.",
      close: "앞으로 좋은 사무실의 기준은 멋진 인테리어보다 사람들이 덜 헤매고 더 빨리 결정하게 만드는 능력일 수 있습니다.",
    };
  }
  if (/부모님|스마트폰|설명|자주 쓰는 상황/.test(topic)) {
    return {
      subject: "부모님 스마트폰 사용",
      reader: "부모님께 스마트폰을 알려드려야 하는 사람",
      criterion: "기능 이름보다 자주 겪는 상황부터 설명하는 방식",
      scene: "사진 보내기, 길 찾기, 문자 확인, 인증번호 입력처럼 실제로 자주 막히는 순간",
      example: "버튼 이름을 외우게 하는 것보다 어떤 상황에서 어디를 누르면 되는지 보여주는 편이 훨씬 오래 남습니다.",
      caution: "한 번에 많은 기능을 설명하면 오히려 더 헷갈릴 수 있습니다. 가장 자주 쓰는 행동부터 좁혀야 합니다.",
      close: "스마트폰 설명의 핵심은 기능을 많이 알려주는 것이 아니라 다음에 혼자 해볼 수 있는 장면을 만들어주는 것입니다.",
    };
  }
  if (/자동차|운전자|이동|차량/.test(topic)) {
    return {
      subject: "미래 자동차",
      reader: "자동차와 이동 경험의 변화를 궁금해하는 사람",
      criterion: "마력보다 운전자의 신경 쓸 일을 줄이는 능력",
      scene: "주행 보조, 안전 확인, 충전 계획, 차량 관리, 이동 중 집중 부담을 줄여주는 경험",
      example: "차가 빠른 것만으로는 충분하지 않습니다. 운전자가 덜 피곤하고 더 안전하게 이동할 수 있어야 체감 가치가 커집니다.",
      caution: "자동화 기능을 과신하면 위험합니다. 편리함과 안전 책임을 구분해서 봐야 합니다.",
      close: "미래 자동차의 경쟁력은 더 강한 힘보다 운전자의 하루를 얼마나 가볍게 만들어주는지에 가까워질 수 있습니다.",
    };
  }
  if (/여행|숙소|동선|소음|사진/.test(topic)) {
    return {
      subject: "여행 숙소 선택",
      reader: "숙소 사진만 보고 예약했다가 후회한 경험이 있는 사람",
      criterion: "예쁜 사진보다 실제로 쉬기 편한 동선과 소음",
      scene: "체크인 후 짐을 풀고, 씻고, 자고, 다시 이동하는 과정에서 피로가 줄어드는 숙소",
      example: "사진은 첫인상을 만들지만 여행의 만족도는 밤에 잘 쉬었는지와 다음 동선이 편했는지에서 갈립니다.",
      caution: "후기와 위치를 보지 않고 분위기만 보고 고르면 예쁜데 불편한 숙소가 될 수 있습니다.",
      close: "좋은 숙소는 사진이 예쁜 곳이 아니라 여행의 피로를 줄여주는 곳입니다.",
    };
  }
  if (/시니어|사연|도입부/.test(topic)) {
    return {
      subject: "시니어 사연 유튜브 채널",
      reader: "사연형 콘텐츠를 운영하거나 도입부를 개선하고 싶은 사람",
      criterion: "첫 장면에서 오래 볼 이유를 바로 만드는 제목과 도입부",
      scene: "구독자가 영상을 눌렀을 때 주인공의 상황, 갈등, 궁금증이 초반에 바로 잡히는 장면",
      example: "사연형 콘텐츠는 정보보다 감정선이 먼저입니다. 누가 어떤 상황에 놓였고 왜 끝까지 봐야 하는지가 빨리 보여야 합니다.",
      caution: "자극적인 제목만 강하게 만들면 이탈이 빨라질 수 있습니다. 제목에서 약속한 감정과 본문 흐름이 맞아야 합니다.",
      close: "시니어 사연 채널의 핵심은 더 센 표현보다 오래 따라가고 싶게 만드는 첫 장면입니다.",
    };
  }
  if (/썸네일|숫자|대비|클릭|자막/.test(topic)) {
    return {
      subject: "유튜브 썸네일과 자막",
      reader: "조회수와 클릭률을 높이고 싶은 콘텐츠 제작자",
      criterion: "예쁜 디자인보다 숫자와 메시지가 한눈에 읽히는 구조",
      scene: "핵심 숫자는 노란색, 경고는 빨간색, 해결책은 연두나 하늘색처럼 역할별로 색을 나누는 화면",
      example: "시청자는 썸네일을 오래 읽지 않습니다. 1초 안에 무엇을 봐야 하는지 보이면 클릭 가능성이 올라갑니다.",
      caution: "색을 많이 쓰면 오히려 메시지가 흐려집니다. 강조할 단어와 색의 역할을 줄이는 편이 낫습니다.",
      close: "좋은 썸네일은 화려한 이미지보다 시선이 어디로 가야 하는지 바로 알려주는 이미지입니다.",
    };
  }
  if (/프롬프트|루프|검증|테스트|다시 실행|목표/.test(topic)) {
    return {
      subject: "AI 작업 루프",
      reader: "AI에게 글쓰기나 개발 작업을 맡기는 사람",
      criterion: "좋은 질문 하나보다 목표, 실행, 검증을 반복하는 구조",
      scene: "기능을 나누고, 실행하고, 오류를 찾고, 수정한 뒤 다시 테스트하는 흐름",
      example: "프롬프트 한 번으로 끝내는 방식은 그럴듯한 초안은 만들 수 있어도 실제로 쓸 수 있는 결과까지 보장하지 못합니다.",
      caution: "루프는 무작정 다시 시키는 말이 아닙니다. 완료 기준과 확인 명령이 있어야 반복이 품질로 이어집니다.",
      close: "AI를 실전에서 잘 쓰는 기준은 질문을 예쁘게 쓰는 능력보다 결과가 쓸 만해질 때까지 검증하게 만드는 구조입니다.",
    };
  }

  return {
    subject: title,
    reader: "이 주제를 처음 접하는 독자",
    criterion: "겉으로 보이는 표현보다 실제로 무엇이 달라지는지",
    scene: `${clipTopicSentence(sentenceFromSeedText(topic, title), 150)}라는 장면`,
    example: "핵심은 원문을 그대로 늘리는 것이 아니라 독자가 바로 이해할 수 있는 상황과 판단 기준으로 풀어내는 것입니다.",
    caution: "확인되지 않은 수치나 성과를 크게 말하기보다 어떤 조건에서 유용하고 무엇을 다시 봐야 하는지 나누는 편이 안전합니다.",
    close: "결국 좋은 글은 하나의 주제에서 독자가 바로 가져갈 수 있는 기준을 남기는 글입니다.",
  };
}

function buildTopicLockedFallbackContentPackage(seedText) {
  const topic = normalizeContentSeedText(seedText) || "콘텐츠 주제";
  const title = topicLockedTitleFromSeed(topic);
  const facts = factsFromSeedText(topic).slice(0, 6);
  const profile = topicLockedProfileFromSeed(topic, title);
  const firstFact = clipTopicSentence(facts[0] || sentenceFromSeedText(topic, title), 220);
  const secondFact = clipTopicSentence(facts[1] || `${title}에서 먼저 봐야 할 것은 ${profile.criterion}입니다.`, 220);
  const thirdFact = clipTopicSentence(facts[2] || "이 기준을 잡아야 글이 다른 방향으로 새지 않고 독자가 바로 이해할 수 있습니다.", 220);
  const threadFact = clipTopicSentence(firstFact, 120);
  const threadContext = clipTopicSentence(secondFact, 120);
  const hook = `요즘 ${profile.subject}에 대한 기준이 조금 달라지고 있습니다.`;

  const blogParagraphs = [
    hook,
    `가장 먼저 봐야 할 것은 ${profile.criterion}입니다.`,
    firstFact,
    `이 주제가 중요한 이유는 ${profile.reader}에게 실제 선택 기준을 바꿔줄 수 있기 때문입니다. 겉으로 보기에는 작은 차이처럼 보여도, 반복해서 마주치는 문제라면 체감은 꽤 커집니다.`,
    secondFact,
    `여기서 필요한 건 거창한 설명보다 실제 장면입니다. ${profile.scene} 같은 장면을 떠올리면 이 주제가 왜 그냥 지나칠 이야기가 아닌지 더 쉽게 보입니다.`,
    profile.example,
    "많은 글이 여기서 실수합니다. 제목은 강하게 잡아놓고 본문에서는 너무 일반적인 말만 반복합니다. 그러면 독자는 처음 몇 줄은 읽어도 끝까지 따라오지 않습니다.",
    `그래서 본문은 ${profile.subject} 자체에서 출발해야 합니다. 다른 주제의 예시를 끌어오거나 플랫폼 운영 방법을 설명하기 시작하면 글의 초점이 바로 흐려집니다.`,
    thirdFact,
    "읽는 사람은 화려한 문장보다 내가 지금 무엇을 다르게 보면 되는지를 알고 싶어 합니다. 그래서 한 문단마다 하나의 역할을 주는 것이 좋습니다.",
    "첫 부분에서는 왜 이 이야기를 지금 봐야 하는지 말합니다. 중간에서는 실제 상황을 보여줍니다. 뒤쪽에서는 조심할 점과 판단 기준을 정리합니다.",
    `이 흐름으로 보면 ${profile.subject}의 핵심은 단순한 정보가 아니라 선택 기준입니다. 무엇을 더 봐야 하고, 무엇에 속지 말아야 하는지가 글 안에서 자연스럽게 드러나야 합니다.`,
    profile.caution,
    "특히 최신 트렌드나 방법론처럼 빠르게 퍼지는 주제는 단정적으로 말할수록 위험합니다. 아직 확인되지 않은 효과를 확신처럼 쓰면 글의 신뢰가 떨어집니다.",
    "반대로 직접 확인할 수 있는 기준을 남기면 글이 훨씬 안정적으로 읽힙니다. 독자는 큰 주장보다 실제로 적용할 수 있는 작은 기준을 더 오래 기억합니다.",
    `예를 들어 이 주제를 다시 정리한다면 '${profile.criterion}'이라는 한 문장을 중심에 두는 편이 좋습니다. 이 문장이 흔들리지 않으면 본문도 다른 방향으로 새지 않습니다.`,
    "문장도 너무 길게 끌고 갈 필요가 없습니다. 짧은 문단으로 끊어주면 모바일에서 읽기 쉽고, 중간에 핵심이 묻히지 않습니다.",
    "다만 짧게 쓴다고 내용까지 얕아지면 안 됩니다. 한 문단에는 하나의 생각만 담고, 다음 문단에서 그 생각을 실제 장면으로 이어가면 됩니다.",
    `이렇게 쓰면 ${profile.reader}이 글을 읽고 바로 자기 상황에 대입해볼 수 있습니다. 단순히 좋다에서 끝나는 것이 아니라 나는 무엇을 먼저 봐야 하지로 넘어가게 됩니다.`,
    "좋은 글은 독자를 설득하려고만 하지 않습니다. 독자가 스스로 판단할 수 있게 기준을 건네줍니다.",
    `결국 이 주제를 볼 때 중요한 건 유행어가 아닙니다. 이 기준이 실제로 작동하는지 보는 것입니다.`,
    profile.close,
  ];

  blogParagraphs.push(
    `현실에서는 이 기준이 아주 작은 장면에서 드러납니다. 거창한 변화가 아니라 사람들이 매일 반복해서 겪는 불편을 줄여주는 순간에 가치가 생깁니다.`,
    `${profile.subject}에 대해 처음 접하는 사람이라면 먼저 큰 결론을 내리기보다 자기 상황에서 어떤 부분이 가장 자주 반복되는지부터 보는 편이 좋습니다.`,
    "반대로 이 기준을 놓치면 겉보기에는 괜찮아도 실제로는 오래 쓰기 어렵습니다. 처음에는 좋아 보여도 시간이 지나면 불편함이 더 크게 느껴질 수 있습니다.",
    `그래서 ${profile.reader}에게 필요한 것은 유행을 따라가는 태도보다 기준을 좁히는 태도입니다. 무엇이 중요한지 정해져야 선택도 빨라집니다.`,
    "이 관점으로 보면 이 주제는 단순한 취향 문제가 아닙니다. 시간, 피로, 반복되는 선택, 실제 만족감이 함께 연결되는 문제입니다.",
    `마지막으로 이 주제를 활용할 때는 한 번에 크게 바꾸기보다 작게 확인하는 편이 좋습니다. 작게 써보고, 반응을 보고, 필요한 부분만 다시 고치면 실패 비용도 줄어듭니다.`,
    `처음에는 ${profile.criterion} 하나만 기준으로 잡아도 충분합니다. 기준이 많아지면 오히려 판단이 흐려지고, 무엇을 봐야 하는지 다시 헷갈리기 쉽습니다.`,
    `${profile.subject}에서 중요한 변화는 대부분 한 번에 크게 오지 않습니다. 작은 불편이 줄어들고, 반복되는 선택이 줄어들고, 익숙한 흐름이 조금씩 편해지는 방식으로 나타납니다.`,
    `그래서 이 주제는 결과만 보면 놓치는 부분이 많습니다. 왜 그런 결과가 나왔는지, 어떤 상황에서 효과가 커지는지, 반대로 어떤 조건에서는 별 의미가 없는지를 같이 봐야 합니다.`,
    `${profile.reader}이라면 남들이 좋다고 말하는 기준을 그대로 가져오기보다 자기 상황에 맞는 질문으로 바꿔야 합니다. 지금 나에게 가장 자주 생기는 문제는 무엇인지부터 보는 식입니다.`,
    `그 질문에 답이 나오면 선택은 훨씬 단순해집니다. 필요 없는 조건은 덜어내고, 실제로 체감되는 조건만 남길 수 있기 때문입니다.`,
    "이렇게 보면 이 주제는 크게 어렵게 접근할 주제가 아닙니다. 핵심은 더 많이 아는 것이 아니라, 내 상황에서 쓸 수 있는 기준 하나를 분명히 잡는 것입니다.",
    "정리하면 이 기준은 주제를 이해하는 출발점입니다. 이 기준만 놓치지 않아도 비슷한 이야기들 사이에서 무엇이 진짜 중요한지 훨씬 쉽게 구분할 수 있습니다.",
  );

  const googleBody = [
    `먼저 봐야 할 핵심은 ${profile.criterion}입니다.`,
    firstFact,
    `${profile.reader}이라면 이 주제를 단순한 정보로만 보기보다 실제 선택 기준으로 봐야 합니다. 중요한 것은 표현이 얼마나 강한지가 아니라, 지금 상황에서 무엇을 다르게 판단하게 만드는지입니다.`,
    `대표적인 장면은 ${profile.scene}입니다. 이 장면을 기준으로 보면 독자가 궁금해하는 답이 더 분명해집니다.`,
    profile.example,
    profile.caution,
    `정리하면 ${profile.subject}의 핵심은 ${profile.criterion}입니다. 이 기준을 중심으로 보면 과장된 표현을 줄이고, 독자가 바로 이해할 수 있는 글로 정리할 수 있습니다.`,
  ].join("\n\n");

  const threadsPost = {
    hook: `핵심은 ${profile.criterion}입니다.`,
    posts: [
      threadFact,
      `이 주제는 ${profile.subject}에 대해 다시 보게 만드는 이야기입니다.`,
      `겉으로 보이는 조건보다 중요한 건 ${profile.criterion}입니다.`,
      threadContext,
      profile.example,
      profile.caution,
      profile.close,
    ],
    cta: `여러분은 ${profile.subject}에서 어떤 기준을 제일 먼저 보나요?`,
  };

  return {
    contentType: "multichannel-content",
    sourceText: topic,
    threadsPost,
    googleArticle: {
      title,
      metaDescription: `${title}에서 중요한 기준과 실제 적용 전 확인할 점을 쉽게 정리했습니다.`,
      body: googleBody,
      faq: [],
    },
    sourceCaptureGuide: buildLocalSourceCaptureGuide(title, topic),
    blogPost: {
      title,
      titleCandidates: [
        title,
        `${profile.subject}에서 놓치기 쉬운 기준`,
        `${profile.criterion}이 중요한 이유`,
        `${profile.reader}가 먼저 봐야 할 것`,
        `${profile.subject}을 다시 봐야 하는 이유`,
      ],
      body: blogParagraphs.join("\n\n"),
    },
    safetyNotes: [
      "발행 전 고유명사, 수치, 날짜가 있으면 직접 확인하세요.",
      "검색 노출이나 수익을 보장하는 표현은 넣지 마세요.",
      "출처가 필요한 주제라면 sourceCaptureGuide를 원고와 분리해서 확인하세요.",
    ],
  };
}

const CONTENT_TOPIC_STOPWORDS = new Set([
  "그리고",
  "하지만",
  "그래서",
  "요즘",
  "오늘",
  "이제",
  "정말",
  "진짜",
  "사람",
  "사람들",
  "중요",
  "기준",
  "이유",
  "주제",
  "내용",
  "핵심",
  "사용",
  "가능",
  "하면",
  "한다",
  "된다",
  "있는",
  "없는",
  "것은",
  "것이",
  "수",
  "one",
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "into",
  "content",
]);

function seedTopicTokens(seedText) {
  const tokens = cleanText(seedText)
    .toLowerCase()
    .match(/[가-힣a-z0-9]{2,}/g);
  if (!tokens) return [];
  return [...new Set(tokens)]
    .filter((token) => !CONTENT_TOPIC_STOPWORDS.has(token))
    .filter((token) => token.length >= 2)
    .slice(0, 24);
}

function textMatchesSeedTopic(seedText, value) {
  const tokens = seedTopicTokens(seedText);
  if (tokens.length <= 1) return true;
  const text = cleanText(value).toLowerCase();
  if (!text) return false;
  const hits = tokens.filter((token) => text.includes(token)).length;
  const required = tokens.length >= 8 ? 3 : 2;
  return hits >= required;
}

function hasDisallowedTopicLeak(seedText, value) {
  const seed = cleanText(seedText);
  const text = cleanText(value);
  const leakRules = [
    {
      leak: /프롬프트보다 루프|챗GPT를 잘 쓰는 사람|루프가 중요|목표와 검증|다시 실행|테스트가 통과/i,
      allowed: /프롬프트|루프|검증|테스트|다시 실행|목표/i,
    },
    {
      leak: /부자집|한강뷰|좋은 집|미래의 집|스마트홈|조명|공기질|수면 환경|프라이버시/i,
      allowed: /부자집|한강뷰|좋은 집|집이|집은|스마트홈|조명|공기질|수면|프라이버시|보안/i,
    },
    {
      leak: /스탠퍼드|Science|이별 문자|AI 조언|Cheng|Jurafsky/i,
      allowed: /스탠퍼드|Science|이별 문자|AI 조언|Cheng|Jurafsky/i,
    },
  ];
  return leakRules.some((rule) => rule.leak.test(text) && !rule.allowed.test(seed));
}

function contentExpansionPublishIssues(contentPackage, seedText) {
  const issues = [];
  const generatedChannels = Array.isArray(contentPackage.generatedChannels) && contentPackage.generatedChannels.length
    ? contentPackage.generatedChannels
    : ["blog", "google", "threads"];
  const blogCopy = cleanLongText(contentPackage.blogPost?.copyText || contentPackage.blogPost?.body || "");
  const googleCopy = cleanLongText(contentPackage.googleArticle?.copyText || contentPackage.googleArticle?.body || "");
  const threadsCopy = cleanLongText(contentPackage.threadsPost?.copyText || "");
  const selectedCopies = [
    generatedChannels.includes("blog") ? blogCopy : "",
    generatedChannels.includes("google") ? googleCopy : "",
    generatedChannels.includes("threads") ? threadsCopy : "",
  ].filter(Boolean);
  const allCopy = selectedCopies.join("\n\n");

  if (!textMatchesSeedTopic(seedText, allCopy)) issues.push("전체 원고가 입력 주제와 충분히 맞지 않음");
  if (hasDisallowedTopicLeak(seedText, allCopy)) issues.push("다른 주제 문장이 섞임");
  if (generatedChannels.includes("blog") && blogCopy.length < 2200) issues.push("네이버 원고가 발행하기에 짧음");
  if (generatedChannels.includes("google") && googleCopy.length < 650) issues.push("구글 글이 발행하기에 짧음");
  if (generatedChannels.includes("threads") && threadsCopy.length < 160) issues.push("스레드 글이 발행하기에 짧음");
  if (/insufficient_quota|current quota|billing|platform\.openai\.com/i.test(allCopy)) issues.push("API 원문 오류가 원고에 섞임");
  if (/\nFAQ\n|Q\.\s|A\.\s|체크리스트 형태로 정리|발행 전에는|검색자가 빠르게 이해|핵심 내용과 주의할 점/.test(allCopy)) {
    issues.push("발행 안내문이나 FAQ가 원고에 섞임");
  }
  if (/프롬프트보다 루프가 중요해지는 이유/.test(allCopy) && !/프롬프트|루프|검증|테스트|다시 실행|목표/i.test(seedText)) {
    issues.push("이전 루프 주제 문장이 섞임");
  }

  return [...new Set(issues)];
}

function replaceOffTopicContentSections(contentPackage, fallback, seedText) {
  const sourceText = seedText || fallback.sourceText || "";
  const qualityIssues = [];

  const threadsText = [
    contentPackage.threadsPost?.hook,
    ...(contentPackage.threadsPost?.posts || []),
    contentPackage.threadsPost?.cta,
    contentPackage.threadsPost?.copyText,
  ].join("\n");
  if (!textMatchesSeedTopic(sourceText, threadsText) || hasDisallowedTopicLeak(sourceText, threadsText)) {
    qualityIssues.push("스레드 글이 입력 주제와 다름");
    contentPackage.threadsPost = { ...fallback.threadsPost };
    contentPackage.threadsPost.copyText = formatThreadsCopyText(contentPackage.threadsPost);
  }

  const googleText = [
    contentPackage.googleArticle?.title,
    contentPackage.googleArticle?.metaDescription,
    contentPackage.googleArticle?.body,
    contentPackage.googleArticle?.copyText,
  ].join("\n");
  if (!textMatchesSeedTopic(sourceText, googleText) || hasDisallowedTopicLeak(sourceText, googleText)) {
    qualityIssues.push("구글 글이 입력 주제와 다름");
    contentPackage.googleArticle = { ...fallback.googleArticle };
    contentPackage.googleArticle.copyText = formatGoogleArticleCopyText(contentPackage.googleArticle);
  }

  const blogText = [
    contentPackage.blogPost?.title,
    ...(contentPackage.blogPost?.titleCandidates || []),
    contentPackage.blogPost?.body,
    contentPackage.blogPost?.copyText,
  ].join("\n");
  if (!textMatchesSeedTopic(sourceText, blogText) || hasDisallowedTopicLeak(sourceText, blogText)) {
    qualityIssues.push("네이버 원고가 입력 주제와 다름");
    contentPackage.blogPost = { ...fallback.blogPost };
    contentPackage.blogPost.copyText = formatBlogPostCopyText(contentPackage.blogPost);
  }

  if (qualityIssues.length) {
    Object.defineProperty(contentPackage, "qualityIssues", {
      value: qualityIssues,
      enumerable: false,
      configurable: true,
    });
  }

  return contentPackage;
}

function buildFocusedFallbackContentPackage(seedText) {
  const topic = normalizeContentSeedText(seedText) || "AI 시대에 달라지는 생활 기준";
  const title = localContentTopicTitle(topic);
  const facts = factsFromSeedText(topic);
  const firstFact = facts[0] || sentenceFromSeedText(topic, title);
  const secondFact = facts[1] || "겉으로 보이는 조건보다 실제로 시간을 줄이고 생활을 편하게 만드는 기준이 더 중요해지고 있습니다.";
  const thirdFact = facts[2] || "이 변화는 단순한 유행이 아니라 사람들이 공간, 제품, 서비스, 일상을 판단하는 방식 자체를 바꿀 수 있습니다.";
  const isSmartHomeTopic = /부자집|집|아파트|한강뷰|입지|조명|온도|공기질|보안|프라이버시|수면|건강|생활|공간/i.test(topic);

  const angle = isSmartHomeTopic
    ? {
        hook: "앞으로 부자집의 기준은 한강뷰보다 내 시간을 얼마나 아껴주느냐가 될 수 있습니다.",
        core: "AI 시대의 좋은 집은 더 크고 비싼 공간만을 뜻하지 않습니다. 조명, 온도, 공기질, 보안, 수면 환경처럼 매일 신경 쓰던 일을 집이 대신 조절해준다면 그 집은 단순한 주거 공간을 넘어 생활 운영 시스템에 가까워집니다.",
        example: "예를 들어 아침에는 조명과 온도가 자연스럽게 맞춰지고, 외출할 때는 보안과 에너지 사용이 자동으로 정리되며, 밤에는 수면에 맞춰 공기질과 소음 환경이 조정되는 식입니다. 이런 변화는 화려한 인테리어보다 훨씬 직접적으로 시간을 아껴줍니다.",
        caution: "다만 모든 스마트홈 기능이 곧 좋은 집을 의미하지는 않습니다. 자동화가 많아도 설정이 복잡하거나 개인정보 관리가 불안하면 오히려 피로가 늘어날 수 있습니다. 앞으로의 기준은 기능의 개수가 아니라 내가 신경 쓸 일을 실제로 줄여주는지에 가까워집니다.",
        close: "결국 미래의 부자집은 과시용 공간보다 회복, 일, 건강, 보안, 시간을 함께 관리해주는 공간에 가까워질 가능성이 큽니다.",
      }
    : {
        hook: `${title}에서 진짜 봐야 할 건 겉모습보다 기준이 어떻게 바뀌는지입니다.`,
        core: `${firstFact} 이 주제에서 중요한 부분은 단순한 새로움이 아니라 실제 생활이나 판단 기준에 어떤 변화를 만드는지입니다.`,
        example: `${secondFact} 처음에는 작은 차이처럼 보일 수 있지만, 반복되는 일이나 선택 기준을 바꾸기 시작하면 체감은 훨씬 커집니다.`,
        caution: `${thirdFact} 다만 새롭다는 이유만으로 효과를 크게 말하기보다 어떤 상황에서 유용하고 어떤 부분은 아직 확인이 필요한지 나누어 보는 편이 좋습니다.`,
        close: "결국 중요한 건 거창한 결론보다 지금 바로 판단에 쓸 수 있는 기준을 남기는 것입니다.",
      };

  const blogParagraphs = [
    angle.hook,
    firstFact,
    "예전에는 좋은 선택을 판단할 때 눈에 잘 보이는 조건이 먼저였습니다. 크기, 가격, 위치, 브랜드, 디자인처럼 한눈에 비교하기 쉬운 기준이 중요했습니다.",
    "하지만 AI가 생활 안으로 들어오면 기준이 조금 달라집니다. 이제는 무엇을 소유했는지보다 그것이 내 시간을 얼마나 줄여주는지, 내 피로를 얼마나 덜어주는지, 매일 반복되는 선택을 얼마나 가볍게 만들어주는지가 더 중요해집니다.",
    angle.core,
    angle.example,
    "여기서 핵심은 편리함의 깊이입니다. 버튼 하나를 더 누르는 기능은 처음에는 신기하지만 오래가지는 않습니다. 반대로 내가 자주 신경 쓰던 일을 조용히 줄여주는 기능은 시간이 갈수록 가치가 커집니다.",
    "집을 예로 들면 더 분명합니다. 좋은 집은 단지 쉬는 곳이 아니라 하루의 리듬을 회복시키는 곳입니다. 잠을 잘 자게 해주고, 집중하기 좋은 환경을 만들고, 외출 전후의 불안함을 줄여주고, 가족의 생활 패턴을 덜 피곤하게 만들어준다면 그 자체로 큰 가치가 생깁니다.",
    "이런 변화는 부의 기준에도 영향을 줄 수 있습니다. 과거에는 남에게 보여지는 조건이 중요했다면, 앞으로는 내가 쓰는 시간과 에너지를 얼마나 지켜주는지가 더 중요해질 수 있습니다.",
    "사람들이 실제로 돈을 쓰는 이유도 결국 여기와 연결됩니다. 더 편하게 쉬고 싶고, 더 안전하게 지내고 싶고, 더 적은 신경으로 하루를 운영하고 싶기 때문입니다. 기술이 이 욕구를 제대로 건드리면 단순한 장식보다 강한 선택 이유가 됩니다.",
    "반대로 겉보기에는 화려해도 매일 쓰기 불편하면 가치는 금방 줄어듭니다. 자동화 기능이 많아도 가족이 이해하기 어렵거나, 설정이 자주 꼬이거나, 필요할 때 바로 작동하지 않으면 좋은 경험으로 남기 어렵습니다.",
    "그래서 앞으로의 기준은 더 세밀해질 가능성이 큽니다. 단순히 기능이 있는지가 아니라 그 기능이 얼마나 조용하게 작동하는지, 사용자가 얼마나 덜 개입해도 되는지, 문제가 생겼을 때 얼마나 쉽게 되돌릴 수 있는지가 중요해집니다.",
    "이 관점은 집뿐 아니라 사무실, 자동차, 호텔, 병원 같은 공간에도 적용됩니다. 좋은 공간은 사람을 더 많이 움직이게 하는 곳이 아니라 필요한 순간에 알아서 정리되고, 보호하고, 회복하게 만드는 곳에 가까워집니다.",
    "물론 넓은 평수나 좋은 입지가 의미 없어지는 것은 아닙니다. 다만 그것만으로 충분하지 않은 시대가 올 수 있다는 뜻입니다. 같은 가격의 집이라도 생활을 자동으로 정리해주는 집과 모든 것을 사람이 직접 챙겨야 하는 집의 체감 가치는 달라질 수밖에 없습니다.",
    angle.caution,
    "특히 개인정보와 보안은 반드시 같이 봐야 합니다. 생활 데이터를 다루는 기능이 많아질수록 편리함과 위험은 함께 커집니다. 좋은 자동화는 사용자를 편하게 만들어야지, 사용자를 더 불안하게 만들면 안 됩니다.",
    "그래서 앞으로 이런 주제를 볼 때는 기능 이름보다 실제 장면을 먼저 떠올리는 편이 좋습니다. 아침에 무엇이 줄어드는지, 잠들기 전 무엇을 덜 신경 쓰게 되는지, 외출할 때 어떤 불안이 줄어드는지를 보면 가치가 더 분명해집니다.",
    "또 하나 중요한 점은 모든 사람에게 같은 기준이 적용되지 않는다는 것입니다. 누군가에게는 보안이 가장 중요하고, 누군가에게는 수면과 건강 관리가 더 중요할 수 있습니다. 재택근무를 많이 하는 사람에게는 업무 환경 자동화가 더 큰 기준이 될 수 있습니다.",
    "결국 좋은 기술은 사람을 더 바쁘게 만드는 것이 아니라 덜 신경 쓰게 만드는 쪽으로 가야 합니다. 설정할 것이 많고 확인할 것이 많다면 그것은 고급 기능처럼 보여도 실제 생활에서는 부담이 될 수 있습니다.",
    "그래서 이 주제의 핵심은 단순히 AI가 집 안에 들어온다는 이야기가 아닙니다. 생활의 기준이 눈에 보이는 조건에서 보이지 않는 시간 절약과 회복감으로 이동할 수 있다는 이야기입니다.",
    angle.close,
    "지금 당장 모든 집이 그렇게 바뀌지는 않겠지만, 좋은 집을 보는 질문은 조금씩 바뀔 가능성이 큽니다. 이 집은 얼마나 넓은가에서, 이 집은 나를 얼마나 덜 피곤하게 만드는가로 이동하는 것입니다.",
    "이 관점으로 보면 미래의 좋은 공간은 더 화려한 공간이 아니라 더 조용하게 나를 돕는 공간입니다. 내가 매일 반복해서 신경 쓰던 일을 줄여주고, 내 시간을 되돌려주는 공간이 앞으로 더 큰 가치를 갖게 될 수 있습니다.",
  ];

  const googleBody = [
    angle.hook,
    angle.core,
    "이 변화가 중요한 이유는 기준이 바뀌기 때문입니다. 예전에는 눈에 보이는 조건이 선택의 중심이었다면, 앞으로는 시간을 줄여주고 피로를 낮춰주는 기능이 더 큰 차이를 만들 수 있습니다.",
    angle.example,
    angle.caution,
    "따라서 이 주제를 볼 때는 기능이 많은지보다 실제로 생활이 단순해지는지를 확인해야 합니다. 좋은 자동화는 사용자가 계속 관리해야 하는 일이 아니라, 사용자가 잊고 지내도 자연스럽게 도움이 되는 구조에 가깝습니다.",
  ].join("\n\n");

  const threadsPost = {
    hook: angle.hook,
    posts: [
      "예전에는 좋은 집을 말할 때 입지, 평수, 뷰, 브랜드를 먼저 봤습니다.",
      "그런데 AI가 생활 안으로 들어오면 기준이 조금 달라질 수 있습니다.",
      "집이 조명, 온도, 공기질, 보안, 수면 환경을 알아서 맞춰준다면 그건 단순한 공간이 아닙니다.",
      "내가 매일 신경 쓰던 일을 줄여주는 생활 운영 시스템에 가까워집니다.",
      "앞으로 좋은 집의 기준은 더 비싼 집보다 나를 덜 피곤하게 만드는 집일 수 있습니다.",
    ],
    cta: "당신이 생각하는 미래의 좋은 집 기준은 뭔가요?",
  };

  return {
    contentType: "multichannel-content",
    sourceText: topic,
    threadsPost,
    googleArticle: {
      title,
      metaDescription: `${title}에서 실제로 달라지는 기준과 생활에 미치는 영향을 쉽게 정리했습니다.`,
      body: googleBody,
      faq: [],
    },
    sourceCaptureGuide: buildLocalSourceCaptureGuide(title, topic),
    blogPost: {
      title,
      titleCandidates: [
        title,
        "AI 시대, 좋은 집의 기준은 어떻게 바뀔까",
        "미래의 부자집은 시간을 아껴주는 집일 수 있다",
        "한강뷰보다 중요한 미래 집의 조건",
      ],
      body: blogParagraphs.join("\n\n"),
    },
    safetyNotes: [
      "실제 제품명이나 기능을 언급할 때는 공식 페이지에서 제공 여부를 확인하세요.",
      "부동산 가치나 투자 수익을 보장하는 표현은 쓰지 마세요.",
      "개인정보, 보안, 건강 데이터와 관련된 내용은 단정하지 말고 확인 기준을 남기세요.",
    ],
  };
}

function buildLocalContentExpansionPackageBase(seedText) {
  return buildTopicLockedFallbackContentPackage(seedText);
  const topic = normalizeContentSeedText(seedText) || "AI 콘텐츠 아이디어";
  const topicTitle = localContentTopicTitle(topic);
  const facts = factsFromSeedText(topic);
  const firstFact = facts[0] || sentenceFromSeedText(topic);
  const secondFact = facts[1] || "겉으로는 작은 변화처럼 보여도 실제로는 선택 기준이 달라지는 지점이 있습니다.";
  const thirdFact = facts[2] || "처음 보는 사람도 바로 이해할 수 있게 배경과 활용 장면을 함께 봐야 합니다.";
  const paragraphs = [
    `요즘 이 이야기가 눈에 들어오는 이유는 단순합니다. ${firstFact}`,
    `${secondFact} 그래서 중요한 건 멋진 표현보다 실제로 무엇이 달라지는지 보는 것입니다.`,
    `${thirdFact} 처음부터 결론만 말하면 빠르지만, 왜 그런 판단이 나오는지 모르면 실제로 적용하기 어렵습니다.`,
    "많은 사람이 새로운 도구나 방법을 볼 때 기능부터 봅니다. 하지만 실제로 오래 쓰이는 건 기능보다 생활이나 작업 흐름을 바꾸는 부분입니다.",
    "예를 들어 콘텐츠를 만드는 사람이라면 이 변화가 제목을 고르는 방식, 글을 쓰는 순서, 독자에게 설명하는 방식에 영향을 줄 수 있습니다.",
    "처음 보는 독자에게 필요한 건 어려운 용어가 아닙니다. 지금 내 상황에서 무엇을 확인해야 하고, 어떤 선택을 피해야 하는지입니다.",
    "그래서 글을 쓸 때도 원문을 그대로 늘리는 것보다 핵심 장면을 먼저 잡는 편이 좋습니다. 독자가 바로 떠올릴 수 있는 상황을 보여주면 글이 훨씬 쉽게 읽힙니다.",
    "중간에는 예시가 필요합니다. 실제로 어떤 사람이 이 내용을 쓰면 좋은지, 반대로 어떤 사람에게는 아직 이른지 나눠주면 글이 단단해집니다.",
    "주의할 점도 있습니다. 새롭다는 이유만으로 효과를 크게 말하면 글의 신뢰가 떨어집니다. 확인되지 않은 수치나 성과는 단정하지 않는 편이 안전합니다.",
    "대신 직접 써본 기준, 비교한 기준, 다시 확인한 기준을 적으면 독자가 판단하기 쉬워집니다.",
    "네이버 블로그 글에서는 이런 부분이 특히 중요합니다. 검색으로 들어온 사람은 빠른 답을 원하지만, 오래 읽게 만드는 건 작성자의 해석과 실제 적용 장면입니다.",
    "구글 검색용 글이라면 첫 문단에서 답을 먼저 주고, 뒤에서 배경과 방법을 설명하는 흐름이 좋습니다.",
    "스레드라면 더 짧아야 합니다. 한 문장으로 멈추게 만들고, 다음 문장에서 왜 중요한지 바로 이어가야 합니다.",
    "결국 같은 소재라도 채널마다 역할이 다릅니다. 블로그는 깊이, 구글 글은 명확한 답, 스레드는 반응을 만드는 첫 문장이 중요합니다.",
    "이 흐름을 실제로 써보면 장점이 분명합니다. 한 가지 생각을 여러 번 억지로 반복하는 것이 아니라, 독자가 들어오는 경로에 맞게 다시 정리할 수 있습니다.",
    "처음 보는 사람에게는 쉬운 설명이 필요하고, 이미 관심이 있는 사람에게는 더 구체적인 적용 방법이 필요합니다.",
    "그래서 글 안에서는 너무 큰 결론보다 작은 판단 기준을 남기는 편이 좋습니다. 독자는 거창한 선언보다 지금 바로 써먹을 수 있는 기준에 더 오래 머무릅니다.",
    "예를 들어 도구를 소개하는 글이라면 기능 이름만 나열하기보다 어떤 상황에서 시간을 줄여주는지 보여줘야 합니다.",
    "루틴이나 방법을 소개하는 글이라면 순서가 중요합니다. 무엇을 먼저 하고, 무엇을 나중에 해야 하는지 알려줘야 독자가 따라오기 쉽습니다.",
    "색상이나 디자인처럼 감각적인 주제라면 결과가 어떻게 달라지는지 구체적인 장면으로 보여주는 편이 좋습니다.",
    "사연형 콘텐츠나 채널 운영 이야기라면 독자가 공감할 만한 감정선을 먼저 잡아야 합니다. 정보만 있으면 차갑고, 감정만 있으면 흐려집니다.",
    "좋은 글은 두 가지를 같이 잡습니다. 읽는 사람이 고개를 끄덕일 만한 현실감과, 글을 다 읽고 남는 하나의 기준입니다.",
    "본문이 너무 짧으면 이 기준이 남기 어렵습니다. 반대로 문장이 너무 길면 독자가 중간에서 포기합니다.",
    "그래서 짧은 문단을 여러 개 이어가되, 같은 말을 반복하지 않게 구성하는 것이 중요합니다.",
    "또한 제목에서 약속한 내용을 본문이 실제로 풀어줘야 합니다. 제목은 강한데 본문이 일반론이면 독자는 바로 실망합니다.",
    "본문 안에서는 한 번쯤 반대 상황도 짚어주는 것이 좋습니다. 언제 유용하고, 언제 조심해야 하는지를 나누면 글의 신뢰가 올라갑니다.",
    "마지막에는 독자가 다음 행동을 떠올릴 수 있어야 합니다. 저장할지, 직접 해볼지, 다른 글을 찾아볼지 결정할 수 있게 마무리해야 합니다.",
    "이때 문장을 어렵게 만들 필요는 없습니다. 짧은 문장으로도 충분히 깊이 있는 글을 만들 수 있습니다.",
    "핵심은 한 문단마다 하나의 역할을 주는 것입니다. 어떤 문단은 배경을 설명하고, 어떤 문단은 예시를 보여주고, 어떤 문단은 조심할 점을 정리합니다.",
    "이렇게 역할이 나뉘면 글이 길어져도 산만해지지 않습니다. 독자는 필요한 부분을 빠르게 찾고, 끝까지 읽을 이유도 생깁니다.",
    "특히 초보 독자를 대상으로 한다면 더 쉽게 써야 합니다. 전문용어보다 실제 상황을 먼저 보여주는 편이 반응이 좋습니다.",
    "정리하면 이 이야기는 그냥 지나칠 만한 메모가 아닙니다. 지금 하고 있는 작업 방식이나 콘텐츠 흐름을 점검하게 만드는 신호로 볼 수 있습니다.",
    "처음에는 작게 적용해보는 것이 좋습니다. 바로 큰 결론을 내리기보다 한 번 써보고, 반응을 보고, 필요한 부분만 다시 고치면 됩니다.",
    "이렇게 보면 하나의 짧은 메모도 여러 콘텐츠로 자연스럽게 확장할 수 있습니다. 중요한 건 더 많이 쓰는 것이 아니라 독자가 이해할 수 있는 순서로 다시 풀어내는 것입니다.",
  ];

  return {
    contentType: "multichannel-content",
    sourceText: topic,
    threadsPost: {
      hook: `${topicTitle}에서 놓치면 안 되는 지점이 있습니다.`,
      posts: [
        firstFact,
        facts[1] || "이 주제는 겉으로 보이는 편리함보다 실제 판단에 미치는 영향을 봐야 합니다.",
        facts[2] || "특히 사람의 선택과 관계가 걸린 문제라면 답변의 균형을 따져봐야 합니다.",
        "듣기 좋은 말이 항상 좋은 조언은 아닙니다.",
        "발행 전에는 수치, 연구명, 인용 표현을 다시 확인해야 합니다.",
        "AI 초안은 출발점이고 최종 판단은 사람이 해야 합니다.",
      ],
      cta: "이 주제에서 가장 불편하게 느껴지는 부분은 무엇인가요?",
    },
    googleArticle: {
      title: topicTitle,
      metaDescription: `${topicTitle}에서 실제로 달라지는 점과 발행 전에 확인해야 할 부분을 자연스럽게 정리했습니다.`,
      body: paragraphs.slice(0, 7).join("\n\n"),
      faq: [
        { question: "이 주제에서 가장 먼저 확인할 점은 무엇인가요?", answer: "핵심 주장, 수치, 연구명이나 출처가 실제로 맞는지 먼저 확인해야 합니다." },
        { question: "AI 초안을 바로 발행해도 되나요?", answer: "바로 발행하기보다 사실 확인과 본인 관점을 추가한 뒤 올리는 편이 안전합니다." },
        { question: "독자가 가장 궁금해할 부분은 무엇인가요?", answer: "이 내용이 왜 중요한지, 내 행동이나 판단에 어떤 영향을 주는지입니다." },
      ],
    },
    sourceCaptureGuide: buildLocalSourceCaptureGuide(topicTitle, topic),
    blogPost: {
      title: topicTitle,
      titleCandidates: [
        topicTitle,
        `${topicTitle}에서 꼭 확인해야 할 점`,
        "AI 초안을 발행 전 다시 확인해야 하는 이유",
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

function buildTopicBasedSourceCaptureGuide(topicTitle, topic) {
  const compactTopic = cleanText(topicTitle || topic || "콘텐츠 주제").replace(/\s+/g, " ").slice(0, 80);
  const topicForSearch = cleanText(topic || topicTitle || compactTopic).replace(/\s+/g, " ").slice(0, 120);
  const isKakaoGptTopic = /카카오|카카오톡|톡방|일반채팅|Kakao|ChatGPT|GPT/i.test(`${compactTopic} ${topicForSearch}`);
  const officialSources = isKakaoGptTopic
    ? [
        {
          label: "카카오 공식 공지 검색 후보",
          url: `https://www.google.com/search?q=${encodeURIComponent("site:kakaocorp.com 카카오톡 GPT 공식 공지")}`,
          whyUse: "카카오톡 기능 제공 여부를 공식 발표나 도움말에서 직접 확인하기 위한 검색 후보입니다.",
        },
        {
          label: "OpenAI 공식 공지 검색 후보",
          url: `https://www.google.com/search?q=${encodeURIComponent("site:openai.com KakaoTalk ChatGPT official")}`,
          whyUse: "OpenAI 측 공식 언급이나 제휴 안내가 있는지 확인하기 위한 검색 후보입니다.",
        },
      ]
    : [
        {
          label: `${compactTopic} 공식 발표 검색 후보`,
          url: `https://www.google.com/search?q=${encodeURIComponent(`${topicForSearch} 공식 발표`)}`,
          whyUse: "정확한 공식 출처가 확인되지 않았을 때 먼저 열어볼 공식 발표 검색 후보입니다.",
        },
        {
          label: `${compactTopic} 공식 도움말 검색 후보`,
          url: `https://www.google.com/search?q=${encodeURIComponent(`${topicForSearch} 공식 도움말 사용 조건`)}`,
          whyUse: "기능 범위, 계정 제한, 제공 조건을 확인하기 위한 도움말 검색 후보입니다.",
        },
      ];
  const searchQueries = isKakaoGptTopic
    ? [
        "카카오톡 GPT 일반채팅 공식 공지",
        "카카오톡 ChatGPT 톡방 사용 가능 조건",
        "카카오톡 GPT 실제 사용 화면",
        "OpenAI KakaoTalk ChatGPT official",
      ]
    : [
        `${compactTopic} 공식 발표`,
        `${compactTopic} 사용 가능 조건`,
        `${compactTopic} 최신 날짜 확인`,
        `${compactTopic} 실제 사용 화면`,
      ];
  const captureTargets = [
    {
      label: "공식 발표 또는 도움말 상단",
      whatToCapture: "제목, 게시 날짜, 공식 URL이 함께 보이는 영역",
    },
    {
      label: "실제 사용 가능 화면",
      whatToCapture: "기능이 실제로 보이는 채팅창, 설정 화면, 안내 메시지 등 직접 확인 가능한 화면",
    },
    {
      label: "검색 결과 비교 화면",
      whatToCapture: "같은 주제를 검색했을 때 반복적으로 보이는 질문, 날짜, 공식 출처 후보",
    },
  ];
  const verificationNotes = [
    "이 목록은 확정 출처가 아니라 발행 전 직접 확인할 후보입니다.",
    "공식 발표나 도움말이 없으면 출처처럼 쓰지 말고 직접 사용 화면 캡처와 확인 날짜만 남기세요.",
    "캡처에는 제목, 날짜, URL 중 최소 2개가 보이게 두는 편이 좋습니다.",
    "조회수, 검색 노출, 사용 가능 범위를 보장하는 문장은 쓰지 마세요.",
  ];

  return normalizeSourceCaptureGuide(
    {
      officialSources,
      searchQueries,
      captureTargets,
      verificationNotes,
    },
    topicForSearch,
  );
}

function buildLocalSourceCaptureGuide(topicTitle, topic) {
  return buildTopicBasedSourceCaptureGuide(topicTitle, topic);
  const compactTopic = cleanText(topicTitle || topic || "콘텐츠 주제").replace(/\s+/g, " ").slice(0, 80);
  const officialSources = [
    {
      label: "Google Search Central",
      url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
      whyUse: "구글 검색용 글의 사람 중심 콘텐츠, 신뢰성, 검색 의도 기준을 확인할 때 참고한다.",
    },
    {
      label: "Naver Search Advisor",
      url: "https://searchadvisor.naver.com/",
      whyUse: "네이버 검색 노출을 보장하지 않고, 사이트/문서 품질과 수집 상태를 확인할 때 참고한다.",
    },
  ];
  const searchQueries = [
    `${compactTopic} 공식 발표`,
    `${compactTopic} official source`,
    `${compactTopic} 네이버 블로그 후기`,
    `${compactTopic} 최신 날짜 확인`,
  ];
  const captureTargets = [
    {
      label: "공식 발표 상단",
      whatToCapture: "제목, 게시 날짜, 공식 URL이 함께 보이는 영역",
    },
    {
      label: "핵심 기능 또는 수치 설명",
      whatToCapture: "본문에서 글의 근거가 되는 기능명, 수치, 제한사항 문단",
    },
    {
      label: "검색 결과 비교 화면",
      whatToCapture: "동일 주제를 검색했을 때 반복적으로 보이는 질문, 날짜, 공식 출처 후보",
    },
  ];
  const verificationNotes = [
    "이 목록은 확인 후보이며, 발행 전 실제 페이지를 열어 날짜와 원문을 직접 확인해야 한다.",
    "캡처에는 제목, 날짜, URL 중 최소 2개가 보이게 남기는 편이 좋다.",
    "AI 이미지 대신 공식 페이지 캡처나 직접 사용 화면을 우선 사용한다.",
    "검색 노출, 인용, 조회수 상승을 보장하는 문장은 쓰지 않는다.",
  ];

  return normalizeSourceCaptureGuide(
    {
      officialSources,
      searchQueries,
      captureTargets,
      verificationNotes,
    },
    topic,
  );
}

function formatThreadsCopyText(threadsPost = {}) {
  return [
    threadsPost.hook || "",
    "",
    ...(threadsPost.posts || []).map((post) => post),
    "",
    threadsPost.cta || "",
  ]
    .filter((line) => line !== null && line !== undefined)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function normalizeSourceCaptureGuide(value = {}, seedText = "") {
  const baseTitle = localContentTopicTitle(seedText || "콘텐츠 주제");
  const fallback = value && Object.keys(value).length ? null : buildLocalSourceCaptureGuide(baseTitle, seedText || baseTitle);
  const source = fallback || value || {};
  const officialSources = normalizeSourceGuideItems(source.officialSources || source.official_sources || source.sources).slice(0, 6);
  const searchQueries = normalizeStringList(source.searchQueries || source.search_queries || source.queries).slice(0, 8);
  const captureTargets = normalizeCaptureTargets(source.captureTargets || source.capture_targets || source.screenshotTargets || source.screenshots).slice(0, 6);
  const verificationNotes = normalizeStringList(source.verificationNotes || source.verification_notes || source.notes).slice(0, 6);
  const normalized = {
    officialSources: officialSources.length ? officialSources : [
      {
        label: "Google Search",
        url: `https://www.google.com/search?q=${encodeURIComponent(cleanText(seedText || baseTitle))}`,
        whyUse: "공식 출처를 찾기 위한 검색 후보입니다. 발행 전 직접 확인해야 합니다.",
      },
    ],
    searchQueries: searchQueries.length ? searchQueries : [
      `${cleanText(seedText || baseTitle).slice(0, 80)} 공식 출처`,
      `${cleanText(seedText || baseTitle).slice(0, 80)} 최신 날짜`,
      `${cleanText(seedText || baseTitle).slice(0, 80)} 사용 후기`,
    ],
    captureTargets: captureTargets.length ? captureTargets : [
      { label: "공식 페이지 상단", whatToCapture: "제목, 날짜, URL이 보이는 영역" },
      { label: "핵심 근거 문단", whatToCapture: "수치, 기능, 제한사항이 적힌 부분" },
    ],
    verificationNotes: verificationNotes.length ? verificationNotes : [
      "출처 후보는 확인 완료가 아니라 발행 전 확인할 목록입니다.",
      "캡처에는 날짜와 URL이 보이게 남기세요.",
    ],
  };
  normalized.copyText = cleanLongText(source.copyText || source.copy_text || formatSourceCaptureGuideCopyText(normalized));
  return normalized;
}

function normalizeSourceGuideItems(value) {
  const list = Array.isArray(value) ? value : [];
  return list
    .map((item) => {
      if (typeof item === "string") {
        return {
          label: cleanText(item),
          url: normalizeUrl(item),
          whyUse: "발행 전 직접 확인할 출처 후보입니다.",
        };
      }

      return {
        label: cleanText(item.label || item.name || item.sourceName || "출처 후보"),
        url: normalizeUrl(item.url || item.sourceUrl || ""),
        whyUse: cleanText(item.whyUse || item.reason || item.note || "발행 전 직접 확인할 출처 후보입니다."),
      };
    })
    .filter((item) => item.label || item.url || item.whyUse);
}

function normalizeCaptureTargets(value) {
  const list = Array.isArray(value) ? value : [];
  return list
    .map((item, index) => {
      if (typeof item === "string") {
        return { label: `캡처 후보 ${index + 1}`, whatToCapture: cleanText(item) };
      }

      return {
        label: cleanText(item.label || item.name || `캡처 후보 ${index + 1}`),
        whatToCapture: cleanText(item.whatToCapture || item.capture || item.target || item.description || ""),
      };
    })
    .filter((item) => item.label || item.whatToCapture);
}

function formatSourceCaptureGuideCopyText(guide = {}) {
  const officialSources = (guide.officialSources || [])
    .map((item) => `- ${item.label}${item.url ? `: ${item.url}` : ""}${item.whyUse ? `\n  이유: ${item.whyUse}` : ""}`)
    .join("\n");
  const searchQueries = (guide.searchQueries || []).map((item) => `- ${item}`).join("\n");
  const captureTargets = (guide.captureTargets || []).map((item) => `- ${item.label}: ${item.whatToCapture}`).join("\n");
  const verificationNotes = (guide.verificationNotes || []).map((item) => `- ${item}`).join("\n");

  return [
    "공식 출처 후보",
    officialSources,
    "",
    "검색 키워드",
    searchQueries,
    "",
    "캡처 후보",
    captureTargets,
    "",
    "확인 필요",
    verificationNotes,
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatGoogleArticleCopyText(googleArticle = {}) {
  const title = cleanText(googleArticle.title || "");
  const body = stripLeadingTitleFromBody(title, googleArticle.body || "");

  return [title, "", body]
    .filter(Boolean)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatBlogPostCopyText(blogPost = {}) {
  const title = cleanText(blogPost.title || "");
  let body = cleanLongText(blogPost.body || "");
  if (title && body.startsWith(title)) {
    body = body.slice(title.length).trim();
  }
  body = cleanLongText(
    body
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter((paragraph) => paragraph && !/^[.。!?]+$/.test(paragraph))
      .join("\n\n"),
  );

  return [title, body]
    .filter(Boolean)
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatContentExpansionCopyText(contentPackage = {}) {
  const blocks = [];
  if (contentPackage.blogPost?.copyText) blocks.push("Naver", contentPackage.blogPost.copyText);
  if (contentPackage.googleArticle?.copyText) blocks.push("Google", contentPackage.googleArticle.copyText);
  if (contentPackage.threadsPost?.copyText) blocks.push("Threads", contentPackage.threadsPost.copyText);
  if (contentPackage.sourceCaptureGuide?.copyText) blocks.push("Sources and Capture Guide", contentPackage.sourceCaptureGuide.copyText);

  return blocks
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
