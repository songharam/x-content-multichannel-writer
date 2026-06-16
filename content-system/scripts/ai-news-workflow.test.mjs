import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";

const projectRoot = path.resolve(import.meta.dirname, "..", "..");
const require = createRequire(import.meta.url);
const {
  BLOG_TOPIC_CATEGORIES,
  createBlogPackageResult,
  createImageAssetsResult,
  createNewsResult,
  createTopicIdeasResult,
} = require(path.join(projectRoot, "lib/app-api.js"));

const selectedNewsItem = {
  title: "OpenAI announces a new AI product",
  sourceName: "OpenAI",
  sourceUrl: "https://openai.com/news/",
  date: "2026-06-01",
  summary: "A concise source-backed summary.",
  whyHot: "It changes how creators use AI this week.",
  blogAngle: "What changed and how to use it safely.",
};

test("simple blog categories expose ten public topic lanes", () => {
  assert.equal(BLOG_TOPIC_CATEGORIES.length, 10);
  assert.equal(new Set(BLOG_TOPIC_CATEGORIES.map((category) => category.id)).size, 10);
  assert.ok(BLOG_TOPIC_CATEGORIES.every((category) => category.id && category.name && category.prompt));
});

test("content expansion API turns one topic memo into Naver, Google, and Threads outputs without an admin code", async () => {
  const usageStore = new Map();
  let fetchCalled = 0;
  const seedText = "Topic memo: AI creators should stop posting summaries and turn one idea into useful channel-specific content.";
  const googleBody = Array.from({ length: 12 }, (_, index) =>
    `Google section ${index + 1}. This paragraph explains search intent, practical context, and what the reader should check before applying the idea.`,
  ).join("\n\n");
  const blogBody = Array.from({ length: 42 }, (_, index) =>
    `Naver paragraph ${index + 1}. This is a publish-ready long-form paragraph that expands the topic memo into a natural blog article with context, examples, and a useful reader takeaway.`,
  ).join("\n\n");

  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "reader-content-1",
      date: "2026-06-16",
    },
    {
      usageStore,
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
        serverDailyAiLimit: 30,
        userDailyAiLimit: 3,
      },
      fetchImpl: async (_url, request) => {
        fetchCalled += 1;
        const requestBody = JSON.parse(request.body);
        assert.match(requestBody.input, /Threads/i);
        assert.match(requestBody.input, /Google/i);
        assert.match(requestBody.input, /blog/i);
        assert.match(requestBody.input, /AI creators/);

        return new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              package: {
                contentType: "multichannel-content",
                sourceText: seedText,
                threadsPost: {
                  hook: "Most creators waste good ideas by posting them only once.",
                  posts: [
                    "One topic can become three useful assets.",
                    "Threads needs a fast hook and a reason to reply.",
                    "Google needs clear intent and direct answers.",
                    "Naver readers need depth, examples, and a clean flow.",
                    "The point is not more content. It is better packaging.",
                  ],
                  cta: "Which channel do you want to grow first?",
                },
                googleArticle: {
                  title: "How to turn one topic into content for search",
                  metaDescription: "A practical guide to turning one short idea into Naver, Google search, and Threads content.",
                  body: googleBody,
                  faq: [
                    { question: "Can one topic become a full article?", answer: "Yes, if the article adds context, examples, and search intent." },
                    { question: "What should Google content include?", answer: "It should include a clear title, meta description, direct answer, body, and FAQ." },
                    { question: "What should be avoided?", answer: "Avoid thin summaries, duplicated wording, and unsupported claims." },
                  ],
                },
                blogPost: {
                  title: "One topic can become a full content system",
                  titleCandidates: [
                    "One topic can become a full content system",
                    "How to turn a short topic into a blog article",
                    "Why creators should repurpose one idea across channels",
                  ],
                  body: blogBody,
                },
                safetyNotes: ["Do not guarantee rankings.", "Add personal examples before publishing.", "Check factual claims before posting."],
              },
            }),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 200);
  assert.equal(body.mode, "live");
  assert.equal(fetchCalled, 1);
  assert.equal(body.package.contentType, "multichannel-content");
  assert.match(body.package.sourceText, /AI creators/);
  assert.match(body.package.threadsPost.hook, /creators/);
  assert.ok(body.package.threadsPost.posts.length >= 5);
  assert.match(body.package.threadsPost.copyText, /Which channel/);
  assert.match(body.package.googleArticle.title, /content/);
  assert.match(body.package.googleArticle.metaDescription, /Threads/);
  assert.ok(body.package.googleArticle.body.length > 900);
  assert.ok(body.package.googleArticle.faq.length >= 3);
  assert.match(body.package.googleArticle.copyText, /FAQ/);
  assert.match(body.package.blogPost.title, /content system/);
  assert.ok(body.package.blogPost.body.length > 3000);
  assert.match(body.package.blogPost.copyText, /Naver paragraph/);
  assert.match(body.package.copyText, /Threads/);
  assert.match(body.package.copyText, /Google/);
  assert.match(body.package.copyText, /Naver/);
  assert.equal(body.usage.userRemaining, 2);
  assert.doesNotMatch(JSON.stringify(body), /openai-test-key/);
});

test("content expansion fallback still returns three copy-ready outputs when OpenAI is not configured", async () => {
  const response = await createBlogPackageResult(
    {
      seedText: "AI content automation can help creators turn one topic into posts for several platforms.",
      clientId: "reader-content-2",
      date: "2026-06-16",
    },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );

  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 200);
  assert.equal(body.mode, "local");
  assert.equal(body.package.contentType, "multichannel-content");
  assert.ok(body.package.threadsPost.copyText.length > 200);
  assert.ok(body.package.googleArticle.copyText.length > 800);
  assert.ok(body.package.blogPost.copyText.length > 2500);
  assert.match(body.package.copyText, /Threads/);
  assert.match(body.package.copyText, /Google/);
  assert.match(body.package.copyText, /Naver/);
});

test("topic ideas API returns ten AI topics and enforces a three-call user limit without an admin code", async () => {
  const usageStore = new Map();
  let fetchCalled = 0;
  const liveTopics = Array.from({ length: 10 }, (_, index) => ({
    id: `ai-news-${index + 1}`,
    title: `오늘 AI 핫이슈 ${index + 1}`,
    hook: `클릭을 부르는 훅 ${index + 1}`,
    whyHot: `오늘 사람들이 관심 가질 이유 ${index + 1}`,
    blogAngle: `네이버 블로그 관점 ${index + 1}`,
    sourceHint: "공식 발표와 신뢰 가능한 보도를 확인하세요.",
    caution: "확인되지 않은 수치나 결과를 단정하지 마세요.",
  }));
  const options = {
    usageStore,
    config: {
      model: "gpt-5",
      openaiApiKey: "openai-test-key",
      contentAdminCode: "owner-only",
      serverDailyAiLimit: 30,
      userDailyAiLimit: 3,
    },
    fetchImpl: async (_url, request) => {
      fetchCalled += 1;
      assert.match(JSON.parse(request.body).input, /AI 뉴스/);
      return new Response(JSON.stringify({ output_text: JSON.stringify({ topics: liveTopics }) }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    },
  };

  for (let index = 0; index < 3; index += 1) {
    const response = await createTopicIdeasResult(
      { categoryId: "ai-news", clientId: "reader-1", date: "2026-06-07" },
      options,
    );
    assert.equal(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.equal(body.mode, "live");
    assert.equal(body.topics.length, 10);
    assert.equal(body.usage.userRemaining, 2 - index);
  }

  const limitResponse = await createTopicIdeasResult(
    { categoryId: "ai-news", clientId: "reader-1", date: "2026-06-07" },
    options,
  );
  const limitBody = JSON.parse(limitResponse.body);
  assert.equal(limitResponse.statusCode, 200);
  assert.equal(limitBody.mode, "limit-fallback");
  assert.equal(limitBody.topics.length, 10);
  assert.equal(limitBody.usage.userRemaining, 0);
  assert.equal(fetchCalled, 3);
});

test("blog package API can write from a selected public topic without image generation or an admin code", async () => {
  let fetchCalled = 0;
  const response = await createBlogPackageResult(
    {
      categoryId: "youtube-shorts",
      clientId: "reader-2",
      date: "2026-06-07",
      topicIdea: {
        title: "쇼츠 자막 색상 공식",
        hook: "색 하나로 클릭률이 달라지는 이유",
        whyHot: "짧은 영상 제작자가 바로 적용할 수 있는 주제다.",
        blogAngle: "초보자도 따라 할 수 있는 색상 선택 기준으로 정리한다.",
        sourceHint: "유튜브 크리에이터 공식 자료와 실전 사례를 함께 확인한다.",
        caution: "클릭률 상승을 보장하지 않는다.",
      },
    },
    {
      usageStore: new Map(),
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
        serverDailyAiLimit: 30,
        userDailyAiLimit: 3,
      },
      fetchImpl: async (_url, request) => {
        fetchCalled += 1;
        const prompt = JSON.parse(request.body).input;
        assert.match(prompt, /쇼츠 자막 색상 공식/);
        assert.match(prompt, /대괄호 자리표시자/);
        return new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              package: {
                title: "유튜브/쇼츠: 쇼츠 자막 색상 공식 정리",
                titleCandidates: Array.from({ length: 10 }, (_, index) => `쇼츠 자막 색상 공식 제목 ${index + 1}`),
                metaDescription: "쇼츠 자막 색상 공식을 네이버 블로그용으로 정리합니다.",
                thumbnailCopy: ["쇼츠 자막 색상 공식"],
                intro: "유튜브/쇼츠: 쇼츠 자막 색상 공식은 짧은 영상 제작자가 바로 확인할 만한 주제입니다.",
                body: Array.from({ length: 28 }, (_, index) =>
                  `## 본문 ${index + 1}\n유튜브/쇼츠: 쇼츠 자막 색상 공식을 공식 자료와 실제 제작 흐름 기준으로 정리합니다. 독자는 핵심 숫자, 위험 경고, 해결책 색상을 나눠 확인할 수 있습니다. [내 생각 추가 자리]에는 직접 만든 썸네일 사례와 테스트 후기를 넣으면 좋습니다.`,
                ).join("\n\n"),
                summary: ["핵심 색상 기준을 정리했습니다."],
                qa: [
                  { question: "누구에게 중요할까?", answer: "쇼츠 제작자에게 중요합니다." },
                  { question: "바로 적용해도 될까?", answer: "작은 영상부터 테스트하세요." },
                  { question: "무엇을 조심해야 할까?", answer: "효과를 보장하는 표현은 피하세요." },
                ],
                sources: [{ name: "Creator source", url: "https://example.com/source", date: "2026-06-07" }],
                imagePrompts: [],
                imageSlots: [],
                citationChecklist: ["출처 확인", "날짜 확인", "직접 경험 추가", "보장 표현 금지"],
              },
            }),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 200);
  assert.equal(body.mode, "live");
  assert.equal(fetchCalled, 1);
  assert.match(body.package.title, /쇼츠 자막 색상 공식/);
  assert.equal(body.package.imagePrompts.length, 0);
  assert.equal(body.package.imageSlots.length, 0);
  assert.equal(Array.isArray(body.package.safetyNotes), true);
  assert.ok(body.package.safetyNotes.length >= 3);
  assert.doesNotMatch(body.package.body, /이미지\s*\d+\s*삽입 위치|이미지 삽입 위치|image prompt/i);
  assert.doesNotMatch(body.package.copyText, /이미지\s*\d+\s*삽입 위치|이미지 삽입 위치|관련 이미지 프롬프트|image prompt/i);
  assert.doesNotMatch(body.package.copyText, /^#{1,6}\s/m);
  assert.doesNotMatch(body.package.copyText, /https?:\/\//);
  assert.doesNotMatch(body.package.copyText, /\[[^\]]+\]/);
  assert.doesNotMatch(body.package.copyText, /발행 전 체크|검색 인용|네이버 최종 붙여넣기용|초안|출처 박스/);
  assert.match(body.package.copyText.split(/\r?\n/)[0], /쇼츠 자막 색상 공식/);
  assert.doesNotMatch(body.package.copyText.split(/\r?\n/)[0], /^유튜브\/쇼츠\s*:/);
  assert.doesNotMatch(body.package.copyText, /(^|\n)유튜브\/쇼츠\s*:/);
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "hookStrength"));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "popularBlogPattern"));
  assert.equal(body.usage.userRemaining, 2);
});

test("news API returns five clearly labeled sample cards when no OpenAI key exists", async () => {
  const response = await createNewsResult(
    {},
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );

  assert.equal(response.statusCode, 200);
  const body = JSON.parse(response.body);
  assert.equal(body.mode, "sample");
  assert.equal(body.news.length, 5);

  for (const item of body.news) {
    assert.equal(typeof item.title, "string");
    assert.equal(typeof item.sourceName, "string");
    assert.match(item.sourceUrl, /^https?:\/\//);
    assert.match(item.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(typeof item.whyHot, "string");
    assert.equal(typeof item.qualityScores?.officialSource, "number");
    assert.equal(typeof item.qualityScores?.publishedDate, "number");
    assert.equal(typeof item.qualityScores?.hotness, "number");
    assert.equal(typeof item.qualityScores?.blogValue, "number");
    assert.equal(typeof item.qualityScores?.lowHypeRisk, "number");
    assert.equal(typeof item.qualityScores?.total, "number");
    assert.ok(Array.isArray(item.avoidClaims));
    assert.ok(item.avoidClaims.length >= 1);
  }
});

test("image assets API returns five prompt fallback assets without exposing or requiring an OpenAI key", async () => {
  const blogResponse = await createBlogPackageResult(
    { newsItem: selectedNewsItem },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );
  const blogPackage = JSON.parse(blogResponse.body).package;

  const response = await createImageAssetsResult(
    { newsItem: selectedNewsItem, blogPackage },
    {
      config: {
        model: "gpt-5",
        imageModel: "gpt-image-1",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.mode, "prompt-fallback");
  assert.equal(body.assets.length, 5);
  assert.equal(body.assets[0].kind, "thumbnail");
  assert.ok(body.assets.slice(1).every((asset) => asset.kind === "inline"));
  assert.ok(body.assets.every((asset) => asset.filename.endsWith(".png")));
  assert.ok(body.assets.every((asset) => asset.prompt && asset.alt && asset.caption && asset.afterSection));
  assert.ok(body.assets.every((asset) => !asset.b64Json));
  assert.equal(body.assets[0].filename, "01-thumbnail.png");
});

test("blog package fallback is a long Naver-ready post with paste sections", async () => {
  const response = await createBlogPackageResult(
    { newsItem: selectedNewsItem },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  const blogPackage = body.package;
  assert.equal(body.mode, "local");
  assert.ok(blogPackage.titleCandidates.length >= 10, `title candidates: ${blogPackage.titleCandidates.length}`);
  assert.ok(blogPackage.body.length >= 4500, `body was ${blogPackage.body.length} chars`);
  assert.ok(blogPackage.body.includes("[이미지 1 삽입 위치]"));
  assert.ok(blogPackage.body.includes("[내 생각 추가 자리]"));
  assert.ok(blogPackage.body.includes("최신 확인 날짜"));
  assert.ok(blogPackage.body.includes("Q&A"));
  assert.ok(blogPackage.body.includes("출처"));
  assert.ok(blogPackage.qa.length >= 3, `qa length: ${blogPackage.qa.length}`);
  assert.ok(blogPackage.imageSlots.length >= 5, `image slots: ${blogPackage.imageSlots.length}`);
  assert.ok(blogPackage.citationChecklist.length >= 8, `citation checks: ${blogPackage.citationChecklist.length}`);
  assert.ok(blogPackage.copyText.includes("## 네이버 최종 붙여넣기용"));
  assert.ok(blogPackage.copyText.includes("## 이미지 삽입 위치"));
  assert.ok(blogPackage.copyText.includes("## 발행 전 체크"));
  assert.ok(blogPackage.copyText.includes("검색 노출과 인용 여부는 플랫폼 상황에 따라 달라집니다"));
  assert.ok(blogPackage.publishQuality.score >= 95, `publish quality was ${blogPackage.publishQuality.score}`);
  assert.doesNotMatch(blogPackage.body, /무조건|검색 인용 확정|인용 보장/);
  assert.doesNotMatch(blogPackage.copyText, /무조건|검색 인용 확정|인용 보장/);
});

test("public topic fallback copy is a prose-only blog article without writer feedback", async () => {
  const response = await createBlogPackageResult(
    {
      categoryId: "ai-news",
      date: "2026-06-09",
      topicIdea: {
        title: "오늘 AI 도구를 쓰는 사람이 먼저 확인해야 할 변화",
        hook: "AI 뉴스 독자가 오늘 바로 확인할 만한 포인트",
        whyHot: "AI 도구 선택 기준이 바뀔 수 있는 주제다.",
        blogAngle: "초보자도 이해할 수 있게 문제, 확인 방법, 내 생각 추가 자리 순서로 정리한다.",
        sourceHint: "공식 발표, 플랫폼 도움말, 신뢰 가능한 보도, 실제 검색 결과를 발행 전에 확인한다.",
        caution: "수익, 조회수, 검색 노출을 보장하지 않는다.",
      },
    },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );

  const body = JSON.parse(response.body);
  const copyText = body.package.copyText;
  assert.equal(response.statusCode, 200);
  assert.equal(body.mode, "local");
  assert.ok(copyText.length >= 4300, `copy length: ${copyText.length}`);
  assert.doesNotMatch(copyText, /체크리스트|발행 전|보강하면 좋은 부분|내 생각 추가 자리|검색 인용|출처 박스|작성자의 실제 확인 과정|본문 중간에 추가|문장을 남기는 것이 좋다|제목 후보|마지막에 출처/);
  assert.doesNotMatch(copyText, /^-\s/m);
  assert.doesNotMatch(copyText, /^\d+\.\s/m);
  assert.doesNotMatch(copyText, /^#{1,6}\s/m);
  assert.doesNotMatch(copyText, /https?:\/\//);
});

test("subscriber mode returns safe local content without consuming OpenAI calls", async () => {
  let fetchCalled = false;
  const config = {
    model: "gpt-5",
    openaiApiKey: "openai-test-key",
    contentAdminCode: "owner-only",
    serverDailyAiLimit: 1,
    userDailyAiLimit: 1,
  };

  const newsResponse = await createNewsResult(
    { audienceMode: "subscriber", clientId: "public-reader" },
    {
      config,
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("subscriber mode should not call OpenAI");
      },
    },
  );

  assert.equal(newsResponse.statusCode, 200);
  const newsBody = JSON.parse(newsResponse.body);
  assert.equal(newsBody.mode, "sample");
  assert.equal(newsBody.news.length, 5);

  const blogResponse = await createBlogPackageResult(
    { audienceMode: "subscriber", clientId: "public-reader", newsItem: selectedNewsItem },
    {
      config,
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("subscriber mode should not call OpenAI");
      },
    },
  );

  assert.equal(blogResponse.statusCode, 200);
  const blogBody = JSON.parse(blogResponse.body);
  assert.equal(blogBody.mode, "local");
  assert.ok(blogBody.package.body.includes("[내 생각 추가 자리]"));
  assert.equal(fetchCalled, false);
});

test("admin AI usage enforces both per-user and global daily limits", async () => {
  const usageStore = new Map();
  let fetchCalled = 0;
  const config = {
    model: "gpt-5",
    openaiApiKey: "openai-test-key",
    contentAdminCode: "owner-only",
    serverDailyAiLimit: 2,
    userDailyAiLimit: 1,
  };
  const fetchImpl = async () => {
    fetchCalled += 1;
    return new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          news: [
            {
              title: "OpenAI announces a new AI product",
              sourceName: "OpenAI",
              sourceUrl: "https://openai.com/news/",
              date: "2026-06-01",
              summary: "A concise source-backed summary.",
              whyHot: "It changes how creators use AI this week.",
              blogAngle: "What changed and how to use it safely.",
            },
          ],
        }),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  const first = await createNewsResult(
    { audienceMode: "admin", accessCode: "owner-only", clientId: "reader-a", date: "2026-06-06" },
    { config, fetchImpl, usageStore },
  );
  const sameUserSecond = await createNewsResult(
    { audienceMode: "admin", accessCode: "owner-only", clientId: "reader-a", date: "2026-06-06" },
    { config, fetchImpl, usageStore },
  );
  const secondUser = await createNewsResult(
    { audienceMode: "admin", accessCode: "owner-only", clientId: "reader-b", date: "2026-06-06" },
    { config, fetchImpl, usageStore },
  );
  const globalLimitHit = await createNewsResult(
    { audienceMode: "admin", accessCode: "owner-only", clientId: "reader-c", date: "2026-06-06" },
    { config, fetchImpl, usageStore },
  );

  assert.equal(first.statusCode, 200);
  assert.equal(JSON.parse(first.body).usage.userRemaining, 0);
  assert.equal(JSON.parse(first.body).usage.globalRemaining, 1);
  assert.equal(sameUserSecond.statusCode, 429);
  assert.match(sameUserSecond.body, /Daily AI generation limit reached/);
  assert.equal(secondUser.statusCode, 200);
  assert.equal(globalLimitHit.statusCode, 429);
  assert.equal(fetchCalled, 2);
});

test("image assets API can return prompt-only assets even when an OpenAI key is configured", async () => {
  let fetchCalled = false;

  const blogResponse = await createBlogPackageResult(
    { newsItem: selectedNewsItem },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );
  const blogPackage = JSON.parse(blogResponse.body).package;

  const response = await createImageAssetsResult(
    {
      accessCode: "owner-only",
      imageMode: "prompts",
      newsItem: selectedNewsItem,
      blogPackage,
    },
    {
      config: {
        model: "gpt-5",
        imageModel: "gpt-image-1",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("OpenAI image fetch should not run in prompt-only mode");
      },
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.mode, "prompt-only");
  assert.equal(body.assets.length, 5);
  assert.equal(fetchCalled, false);
  assert.ok(body.assets.every((asset) => !asset.b64Json));
});

test("image assets API can generate only the thumbnail to control cost", async () => {
  const blogResponse = await createBlogPackageResult(
    { newsItem: selectedNewsItem },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );
  const blogPackage = JSON.parse(blogResponse.body).package;
  const requestBodies = [];

  const response = await createImageAssetsResult(
    {
      accessCode: "owner-only",
      imageMode: "thumbnail",
      newsItem: selectedNewsItem,
      blogPackage,
    },
    {
      config: {
        model: "gpt-5",
        imageModel: "gpt-image-1",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async (_url, request) => {
        requestBodies.push(JSON.parse(request.body));
        return new Response(
          JSON.stringify({
            data: [{ b64_json: Buffer.from("fake-thumbnail").toString("base64") }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.mode, "generated");
  assert.equal(body.assets.length, 1);
  assert.equal(body.assets[0].kind, "thumbnail");
  assert.equal(body.assets[0].filename, "01-thumbnail.png");
  assert.equal(requestBodies.length, 1);
});

test("image assets API requires the admin code before generating images", async () => {
  let fetchCalled = false;

  const response = await createImageAssetsResult(
    { newsItem: selectedNewsItem, blogPackage: { imageSlots: [] } },
    {
      config: {
        model: "gpt-5",
        imageModel: "gpt-image-1",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("OpenAI image fetch should not run without the admin code");
      },
    },
  );

  assert.equal(response.statusCode, 401);
  assert.equal(response.body, "AI generation requires the admin code");
  assert.equal(fetchCalled, false);
});

test("image assets API generates one thumbnail and four inline image files through OpenAI", async () => {
  const blogResponse = await createBlogPackageResult(
    { newsItem: selectedNewsItem },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );
  const blogPackage = JSON.parse(blogResponse.body).package;
  const requestBodies = [];

  const response = await createImageAssetsResult(
    { accessCode: "owner-only", newsItem: selectedNewsItem, blogPackage },
    {
      config: {
        model: "gpt-5",
        imageModel: "gpt-image-1",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async (url, request) => {
        requestBodies.push({ url, body: JSON.parse(request.body), authorization: request.headers.Authorization });
        return new Response(
          JSON.stringify({
            data: [{ b64_json: Buffer.from(`fake-image-${requestBodies.length}`).toString("base64") }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.mode, "generated");
  assert.equal(body.assets.length, 5);
  assert.equal(requestBodies.length, 5);
  assert.ok(requestBodies.every((request) => request.url === "https://api.openai.com/v1/images/generations"));
  assert.ok(requestBodies.every((request) => request.authorization === "Bearer openai-test-key"));
  assert.ok(requestBodies.every((request) => request.body.model === "gpt-image-1"));
  assert.ok(requestBodies.every((request) => request.body.prompt.includes("Naver blog")));
  assert.equal(body.assets[0].filename, "01-thumbnail.png");
  assert.equal(body.assets[1].filename, "02-inline-1.png");
  assert.ok(body.assets.every((asset) => asset.b64Json && asset.mimeType === "image/png"));
  assert.equal(JSON.stringify(body).includes("openai-test-key"), false);
});

test("news API requires the admin code before using OpenAI", async () => {
  let fetchCalled = false;

  const response = await createNewsResult(
    {},
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("OpenAI fetch should not run without the admin code");
      },
    },
  );

  assert.equal(response.statusCode, 401);
  assert.equal(response.body, "AI generation requires the admin code");
  assert.equal(fetchCalled, false);
});

test("news API enforces a server-side daily OpenAI usage limit", async () => {
  const usageStore = new Map();
  let fetchCalled = 0;
  const config = {
    model: "gpt-5",
    openaiApiKey: "openai-test-key",
    contentAdminCode: "owner-only",
    serverDailyAiLimit: 1,
  };
  const fetchImpl = async () => {
    fetchCalled += 1;
    return new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          news: [
            {
              title: "OpenAI announces a new AI product",
              sourceName: "OpenAI",
              sourceUrl: "https://openai.com/news/",
              date: "2026-06-01",
              summary: "A concise source-backed summary.",
              whyHot: "It changes how creators use AI this week.",
              blogAngle: "What changed and how to use it safely.",
            },
          ],
        }),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  const first = await createNewsResult({ accessCode: "owner-only", date: "2026-06-06" }, { config, fetchImpl, usageStore });
  const second = await createNewsResult({ accessCode: "owner-only", date: "2026-06-06" }, { config, fetchImpl, usageStore });

  assert.equal(first.statusCode, 200);
  assert.equal(second.statusCode, 429);
  assert.equal(second.body, "Daily AI generation limit reached");
  assert.equal(fetchCalled, 1);
});

test("image assets API counts generated images against the server-side daily limit", async () => {
  const usageStore = new Map();
  let fetchCalled = 0;
  const blogResponse = await createBlogPackageResult(
    { newsItem: selectedNewsItem },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );
  const blogPackage = JSON.parse(blogResponse.body).package;

  const response = await createImageAssetsResult(
    {
      accessCode: "owner-only",
      imageMode: "all",
      newsItem: selectedNewsItem,
      blogPackage,
    },
    {
      config: {
        model: "gpt-5",
        imageModel: "gpt-image-1",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
        serverDailyAiLimit: 3,
      },
      usageStore,
      fetchImpl: async () => {
        fetchCalled += 1;
        return new Response(
          JSON.stringify({
            data: [{ b64_json: Buffer.from("fake-image").toString("base64") }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  assert.equal(response.statusCode, 429);
  assert.equal(response.body, "Daily AI generation limit reached");
  assert.equal(fetchCalled, 0);
});

test("news API asks the Responses API to use web search for current AI news", async () => {
  let requestBody = null;

  const response = await createNewsResult(
    { accessCode: "owner-only" },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async (_url, request) => {
        requestBody = JSON.parse(request.body);
        return new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              news: [
                {
                  title: "OpenAI announces a new AI product",
                  sourceName: "OpenAI",
                  sourceUrl: "https://openai.com/news/",
                  date: "2026-06-01",
                  summary: "A concise source-backed summary.",
                  whyHot: "It changes how creators use AI this week.",
                  blogAngle: "What changed and how to use it safely.",
                },
              ],
            }),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  assert.equal(response.statusCode, 200);
  assert.equal(requestBody.model, "gpt-5");
  assert.ok(requestBody.tools.some((tool) => tool.type === "web_search"));

  const body = JSON.parse(response.body);
  assert.equal(body.mode, "live");
  assert.equal(body.news.length, 1);
  assert.equal(body.news[0].sourceUrl, "https://openai.com/news/");
  assert.equal(typeof body.news[0].qualityScores.officialSource, "number");
  assert.ok(Array.isArray(body.news[0].avoidClaims));
  assert.match(requestBody.input, /officialSource|publishedDate|hotness|blogValue|lowHypeRisk|avoidClaims/);
});

test("news API de-duplicates live items and prefers official sources with scoring", async () => {
  const response = await createNewsResult(
    { accessCode: "owner-only", date: "2026-06-02" },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              news: [
                {
                  title: "OpenAI launches new coding agent",
                  sourceName: "Tech Example",
                  sourceUrl: "https://example.com/openai-coding-agent",
                  date: "2026-06-01",
                  summary: "A secondary article about the launch.",
                  whyHot: "Creators and developers are discussing it today.",
                  blogAngle: "Explain what changes for AI creators.",
                  qualityScores: {
                    officialSource: 40,
                    publishedDate: 95,
                    hotness: 82,
                    blogValue: 80,
                    lowHypeRisk: 60,
                  },
                  avoidClaims: ["Do not claim guaranteed productivity gains."],
                },
                {
                  title: "OpenAI launches new coding agent",
                  sourceName: "OpenAI",
                  sourceUrl: "https://openai.com/news/coding-agent",
                  date: "2026-06-01",
                  summary: "The official announcement for the same launch.",
                  whyHot: "It can change how AI creators automate coding work this week.",
                  blogAngle: "Break down what changed, who should care, and what to test first.",
                  qualityScores: {
                    officialSource: 100,
                    publishedDate: 95,
                    hotness: 88,
                    blogValue: 92,
                    lowHypeRisk: 86,
                  },
                  avoidClaims: ["Do not imply it replaces all developers."],
                },
                {
                  title: "NVIDIA releases new AI infrastructure update",
                  sourceName: "NVIDIA Blog",
                  sourceUrl: "https://blogs.nvidia.com/blog/ai-infrastructure-update/",
                  date: "2026-06-02",
                  summary: "A separate official infrastructure update.",
                  whyHot: "It affects AI service cost and speed discussions.",
                  blogAngle: "Explain infrastructure changes in plain Korean for creators.",
                },
              ],
            }),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.news.length, 2);
  assert.equal(body.news[0].title, "OpenAI launches new coding agent");
  assert.equal(body.news[0].sourceUrl, "https://openai.com/news/coding-agent");
  assert.equal(body.news[0].sourceType, "official");
  assert.ok(body.news[0].qualityScores.officialSource >= 90);
  assert.ok(body.news[0].qualityScores.total >= body.news[1].qualityScores.total);
  assert.ok(body.news.every((item) => item.avoidClaims.length >= 1));
});

test("news API falls back instead of hanging when live search times out", async () => {
  const response = await createNewsResult(
    { accessCode: "owner-only" },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () => {
        throw new Error("OpenAI request timed out");
      },
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.mode, "fallback");
  assert.equal(body.news.length, 5);
  assert.match(body.fallbackReason, /timed out|실시간/i);
});

test("blog package API returns a publish-ready local package without OpenAI", async () => {
  const response = await createBlogPackageResult(
    {
      newsItem: {
        title: "OpenAI announces a new AI product",
        sourceName: "OpenAI",
        sourceUrl: "https://openai.com/news/",
        date: "2026-06-01",
        summary: "A concise source-backed summary.",
        whyHot: "It changes how creators use AI this week.",
        blogAngle: "What changed and how to use it safely.",
      },
    },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
      },
    },
  );

  assert.equal(response.statusCode, 200);
  const body = JSON.parse(response.body);
  assert.equal(body.mode, "local");
  assert.match(body.package.title, /OpenAI announces/);
  assert.ok(body.package.intro.length > 0);
  assert.ok(body.package.body.length > 0);
  assert.ok(body.package.body.length >= 4500);
  assert.ok(body.package.body.length <= 7000);
  assert.ok(body.package.titleCandidates.length >= 5);
  assert.ok(body.package.titleCandidates.every((title) => typeof title === "string" && title.length >= 8));
  assert.equal(typeof body.package.metaDescription, "string");
  assert.ok(body.package.metaDescription.length >= 60);
  assert.ok(body.package.metaDescription.length <= 180);
  assert.ok(body.package.thumbnailCopy.length >= 2);
  assert.match(body.package.body, /이미지 1 삽입 위치/);
  assert.match(body.package.body, /최신 확인 날짜/);
  assert.ok(body.package.summary.length >= 3);
  assert.ok(body.package.qa.length >= 2);
  assert.ok(body.package.sources.length >= 1);
  assert.ok(body.package.imagePrompts.length >= 2);
  assert.ok(body.package.imageSlots.length >= 5);
  assert.ok(body.package.imageSlots.every((slot) => slot.caption && slot.alt && slot.prompt));
  assert.ok(body.package.citationChecklist.length >= 6);
  assert.equal(body.package.sources[0].date, "2026-06-01");
  assert.equal(typeof body.package.publishQuality.score, "number");
  assert.ok(body.package.publishQuality.checks.length >= 8);
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "bodyLength" && check.label.includes("글자 수")));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "titleCandidates" && check.label.includes("제목")));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "introStrength" && check.label.includes("도입부")));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "qa" && check.label.includes("Q&A")));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "sources" && check.label.includes("출처")));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "freshDate" && check.label.includes("최신 날짜")));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "imageSlots" && check.label.includes("이미지")));
  assert.ok(body.package.publishQuality.checks.some((check) => check.id === "citationReadiness" && check.label.includes("검색 인용")));
  assert.ok(body.package.publishQuality.recommendations.every((item) => item.label && item.fixText));
  assert.ok(body.package.copyText.includes(body.package.titleCandidates[0]));
  assert.ok(body.package.copyText.includes(body.package.metaDescription));
  assert.match(body.package.copyText, /발행 전 품질 점검/);
  assert.match(body.package.copyText, /글자 수/);
  assert.doesNotMatch(body.package.copyText, /autoPublish|publishToNaver|검색 인용 확정|인용 보장|자동 발행/);
  assert.match(body.package.copyText, /출처/);
  assert.match(body.package.copyText, /Q&A/);
  assert.match(body.package.copyText, /이미지 삽입 위치/);
  assert.match(body.package.copyText, /검색 인용 준비 체크/);
});

test("blog package API scores weak live drafts and returns fix text recommendations", async () => {
  const weakBody = Array.from({ length: 34 }, (_, index) =>
    `검증 문단 ${index + 1}. AI 뉴스 내용을 설명하지만 공식 출처 날짜와 직접 경험, 이미지 위치 안내가 부족한 문장입니다.`,
  ).join("\n");

  const response = await createBlogPackageResult(
    { accessCode: "owner-only", newsItem: selectedNewsItem },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              package: {
                title: "OpenAI 업데이트 짧은 정리",
                titleCandidates: [
                  "OpenAI 업데이트 짧은 정리",
                  "OpenAI 업데이트 확인",
                  "OpenAI 뉴스",
                  "OpenAI 변화",
                  "OpenAI 블로그 소재",
                ],
                metaDescription: "OpenAI 업데이트를 정리합니다. 공식 출처 확인이 필요합니다.",
                thumbnailCopy: ["OpenAI 업데이트"],
                intro: "OpenAI 업데이트를 정리합니다.",
                body: weakBody,
                summary: ["OpenAI 업데이트 요약"],
                qa: [{ question: "누구에게 중요할까?", answer: "AI 사용자에게 중요합니다." }],
                sources: [{ name: "OpenAI", url: "https://openai.com/news/", date: "2026-06-01" }],
                imagePrompts: ["thumbnail prompt"],
                imageSlots: [],
                citationChecklist: ["공식 출처 URL과 날짜 표시"],
              },
            }),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  const quality = body.package.publishQuality;
  const introCheck = quality.checks.find((check) => check.id === "introStrength");
  const citationCheck = quality.checks.find((check) => check.id === "citationReadiness");

  assert.equal(body.mode, "live");
  assert.ok(quality.score < 90);
  assert.ok(introCheck.score < 80);
  assert.equal(citationCheck.status, "ok");
  assert.ok(quality.recommendations.some((item) => item.id === "introStrength" && item.fixText.includes("도입부")));
  assert.match(body.package.copyText, /발행 전 품질 점검/);
  assert.match(body.package.copyText, /보완 문장/);
});

test("blog package API falls back to a local package when OpenAI is too slow", async () => {
  const response = await createBlogPackageResult(
    {
      accessCode: "owner-only",
      newsItem: {
        title: "OpenAI announces a new AI product",
        sourceName: "OpenAI",
        sourceUrl: "https://openai.com/news/",
        date: "2026-06-01",
        summary: "A concise source-backed summary.",
        whyHot: "It changes how creators use AI this week.",
        blogAngle: "What changed and how to use it safely.",
      },
    },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () => {
        throw new Error("OpenAI request timed out");
      },
    },
  );

  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.mode, "fallback");
  assert.ok(body.package.body.length >= 4500);
  assert.ok(body.package.body.length <= 7000);
  assert.ok(body.package.titleCandidates.length >= 5);
  assert.ok(body.package.metaDescription.length >= 60);
  assert.ok(body.package.thumbnailCopy.length >= 2);
  assert.ok(body.package.imageSlots.length >= 5);
  assert.ok(body.package.imageSlots.every((slot) => slot.caption && slot.alt && slot.prompt));
  assert.ok(body.package.citationChecklist.length >= 6);
  assert.ok(body.package.copyText.includes(body.package.metaDescription));
  assert.doesNotMatch(body.package.copyText, /autoPublish|publishToNaver|검색 인용 확정|인용 보장|자동 발행/);
  assert.match(body.package.copyText, /출처/);
  assert.match(body.package.copyText, /이미지 삽입 위치/);
  assert.match(body.package.copyText, /검색 인용 준비 체크/);
  assert.match(body.fallbackReason, /timed out|로컬/i);
});
