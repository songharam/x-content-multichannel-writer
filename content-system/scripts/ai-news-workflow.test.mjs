import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";

const projectRoot = path.resolve(import.meta.dirname, "..", "..");
const appApiSource = fs.readFileSync(path.join(projectRoot, "lib/app-api.js"), "utf8");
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
        assert.match(requestBody.input, /짧은 문단|short paragraphs/i);
        assert.match(requestBody.input, /사람이 쓴|human-written|natural Korean/i);
        assert.match(requestBody.input, /이번 주제의 출발점|자료에서 이어지는|AI 같은 보고서체/);
        assert.match(requestBody.input, /sourceCaptureGuide|출처\/캡처 후보|official source/i);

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
                sourceCaptureGuide: {
                  officialSources: [
                    {
                      label: "Google Search Central",
                      url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
                      whyUse: "Use this to verify people-first content and search intent framing.",
                    },
                  ],
                  searchQueries: ["AI creators channel specific content official source", "Naver blog content source capture"],
                  captureTargets: [
                    {
                      label: "Official announcement header",
                      whatToCapture: "Capture the title, date, and official page URL.",
                    },
                  ],
                  verificationNotes: ["Do not claim the source is checked until the publisher opens it."],
                  copyText: "Official sources\n- Google Search Central: https://developers.google.com/search/docs/fundamentals/creating-helpful-content\n\nCapture targets\n- Official announcement header: title, date, URL",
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
  assert.doesNotMatch(body.package.googleArticle.copyText, /\nFAQ\n|Q\.\s|A\.\s/);
  assert.match(body.package.blogPost.title, /content system/);
  assert.ok(body.package.blogPost.body.length > 3000);
  assert.match(body.package.blogPost.copyText, /Naver paragraph/);
  assert.ok(body.package.sourceCaptureGuide.officialSources.length >= 1);
  assert.ok(body.package.sourceCaptureGuide.searchQueries.length >= 1);
  assert.ok(body.package.sourceCaptureGuide.captureTargets.length >= 1);
  assert.match(body.package.sourceCaptureGuide.copyText, /Official sources|Capture targets/);
  assert.doesNotMatch(body.package.blogPost.copyText, /Official sources|Capture targets|sourceCaptureGuide/);
  assert.match(body.package.copyText, /Threads/);
  assert.match(body.package.copyText, /Google/);
  assert.match(body.package.copyText, /Naver/);
  assert.equal(body.usage.userRemaining, 2);
  assert.doesNotMatch(JSON.stringify(body), /openai-test-key/);
});

test("content expansion API can generate only the selected Threads channel", async () => {
  const usageStore = new Map();
  let fetchCalled = 0;
  const seedText = "카카오톡 일반채팅에서 GPT를 바로 쓰게 되면 일상 AI 사용 방식이 달라질 수 있다는 글";

  const response = await createBlogPackageResult(
    {
      seedText,
      targetChannel: "threads",
      clientId: "single-threads-reader",
      date: "2026-06-19",
    },
    {
      usageStore,
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "",
        serverDailyAiLimit: 30,
        userDailyAiLimit: 3,
      },
      fetchImpl: async (_url, request) => {
        fetchCalled += 1;
        const requestBody = JSON.parse(request.body);
        assert.match(requestBody.input, /Threads only|스레드만/);
        assert.doesNotMatch(requestBody.input, /Output 1: Naver|Output 2: Google|3500~6500/);
        assert.ok(requestBody.max_output_tokens <= 1800, "single Threads generation should request fewer tokens");

        return new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              package: {
                contentType: "multichannel-content",
                sourceText: seedText,
                targetChannel: "threads",
                generatedChannels: ["threads"],
                threadsPost: {
                  hook: "카카오톡 안으로 GPT가 들어오면 AI 사용법이 달라집니다.",
                  posts: [
                    "이제 AI를 쓰려고 앱을 따로 여는 흐름이 줄어들 수 있습니다.",
                    "사람들이 가장 자주 여는 톡방 안에서 바로 질문하고 정리할 수 있기 때문입니다.",
                    "답장 다듬기, 요약, 아이디어 정리처럼 작은 작업부터 바뀔 가능성이 큽니다.",
                    "다만 민감한 대화나 개인정보를 그대로 넣는 건 조심해야 합니다.",
                    "편리함보다 중요한 건 어디까지 AI에게 맡길지 정하는 기준입니다.",
                  ],
                  cta: "여러분은 카카오톡 안 GPT를 어디에 제일 먼저 써볼 것 같나요?",
                },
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
  assert.deepEqual(body.package.generatedChannels, ["threads"]);
  assert.match(body.package.threadsPost.copyText, /카카오톡|GPT|톡방/);
  assert.equal(body.package.blogPost, undefined);
  assert.equal(body.package.googleArticle, undefined);
  assert.doesNotMatch(body.package.copyText, /Naver|Google/);
  assert.match(body.package.copyText, /Threads/);
  assert.equal(body.usage.userRemaining, 2);
});

test("content expansion live generation stays below Netlify inactivity timeout", () => {
  assert.match(appApiSource, /const OPENAI_BLOG_TIMEOUT_MS = 18000/);
  assert.match(appApiSource, /if \(targetChannel === "blog"\) return 3200/);
  assert.match(appApiSource, /Body should be 2200~3800 Korean characters/);
});

test("content expansion API supports segmented Naver blog generation without requiring one long response", async () => {
  const usageStore = new Map();
  let fetchCalled = 0;
  const seedText = "돈도 학벌도 없을 때 먼저 팔아야 하는 것은 제품이 아니라 같은 문제를 가진 사람을 모으는 능력이라는 글";
  const bodies = [
    "처음 사업을 시작할 때 가장 위험한 착각은 바로 상품부터 만들면 된다는 생각입니다. 돈도 없고 학벌도 없고 기술도 없다면 더더욱 제품보다 먼저 봐야 할 것이 있습니다. 바로 같은 문제를 가진 사람입니다. 사람들이 어떤 문제 앞에서 멈춰 있는지 알면, 아직 제품이 없어도 콘텐츠와 관계를 만들 수 있습니다.",
    "잠재 고객은 내 상품을 지금 당장 살 사람이 아니라 같은 불편을 반복해서 느끼는 사람입니다. 돈을 못 모으는 사람, 부업이 막힌 사람, 쇼츠를 시작하고 싶은 사람, 창업이 어려운 사람은 서로 다른 상품보다 먼저 같은 문제로 묶입니다. 이 묶음을 만들 수 있으면 상품은 나중에 붙일 수 있습니다.",
    "내가 직접 상품을 만들 능력이 부족해도 방법이 없는 것은 아닙니다. 사람을 모았다면 전문가와 협업할 수 있습니다. 이혼 고민을 가진 사람을 모았다면 변호사와 연결할 수 있고, 쇼츠를 배우고 싶은 사람을 모았다면 쇼츠를 잘하는 사람과 함께 상품을 만들 수 있습니다.",
    "여기서 조심할 점은 사람을 모으는 일을 단순히 팔기 위한 수단으로만 보면 오래가기 어렵다는 점입니다. 같은 문제를 가진 사람에게 실제로 도움이 되는 정보와 사례를 꾸준히 주어야 신뢰가 쌓입니다. 신뢰가 없는 상태에서 상품만 붙이면 결국 광고처럼 보이고, 사람들은 금방 떠납니다.",
    "정리하면 초보가 처음 팔아야 하는 것은 완성된 제품이 아니라 문제를 발견하고 사람을 모으는 능력입니다. 이 능력이 생기면 상품 하나에 묶이지 않고 카테고리를 바꿔가며 제안할 수 있습니다. 결국 신뢰와 접점이 쌓이면 돈이 없고 학벌이 없어도 처음 판을 만들 수 있습니다.",
  ].map((text) => `${text}\n\n${text}`);

  for (let index = 1; index <= 5; index += 1) {
    const response = await createBlogPackageResult(
      {
        seedText,
        targetChannel: "blog",
        blogSegment: {
          index,
          total: 5,
          focus: `section ${index}`,
        },
        clientId: "segmented-blog-reader",
        date: "2026-06-19",
      },
      {
        usageStore,
        config: {
          model: "gpt-5",
          openaiApiKey: "openai-test-key",
          contentAdminCode: "",
          serverDailyAiLimit: 20,
          userDailyAiLimit: 3,
        },
        fetchImpl: async (_url, request) => {
          fetchCalled += 1;
          const requestBody = JSON.parse(request.body);
          assert.match(requestBody.input, /blog segment|네이버 블로그 조각/);
          assert.ok(requestBody.max_output_tokens <= 1200, "each segment should request a small output");

          return new Response(
            JSON.stringify({
              output_text: JSON.stringify({
                package: {
                  contentType: "multichannel-content",
                  targetChannel: "blog",
                  generatedChannels: ["blog"],
                  blogSegment: {
                    index,
                    total: 5,
                    title: "돈도 학벌도 없을 때 먼저 팔아야 하는 것은 제품이 아닙니다",
                    sectionTitle: `본문 ${index}`,
                    body: bodies[index - 1],
                  },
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
    assert.equal(body.package.blogSegment.index, index);
    assert.equal(body.package.generatedChannels[0], "blog");
    assert.ok(body.package.blogPost.body.length < 1200, "a segment should not be forced to look like a full post");
  }

  assert.equal(fetchCalled, 5);
  assert.equal(Number(usageStore.get("2026-06-19:user:segmented-blog-reader") || 0), 1);
  assert.equal(Number(usageStore.get("2026-06-19:global") || 0), 1);
});

test("content expansion live response rejects off-topic channel drafts instead of showing fallback copy", async () => {
  const seedText = "동네 카페가 살아남으려면 메뉴보다 사람들이 오래 머물 이유를 만들어야 한다.";
  const wrongBlogBody = Array.from({ length: 26 }, () =>
    "프롬프트보다 루프가 중요해지는 이유는 AI에게 일을 맡길 때 목표와 검증 과정을 반복해야 하기 때문입니다.",
  ).join("\n\n");
  const wrongGoogleBody = Array.from({ length: 9 }, () =>
    "앞으로 좋은 집은 조명, 온도, 공기질, 수면 환경을 자동으로 관리하는 생활 운영 시스템에 가까워질 수 있습니다.",
  ).join("\n\n");

  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "off-topic-live-reader",
      date: "2026-06-18",
    },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "",
      },
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              package: {
                contentType: "multichannel-content",
                sourceText: "프롬프트보다 루프가 중요해지는 이유",
                threadsPost: {
                  hook: "챗GPT를 잘 쓰는 사람은 질문보다 루프를 설계합니다.",
                  posts: [
                    "프롬프트보다 루프가 중요합니다.",
                    "목표를 정하고 검증해야 합니다.",
                    "오류를 고치고 다시 실행해야 합니다.",
                    "테스트가 통과할 때까지 반복해야 합니다.",
                    "AI는 실행 파트너가 됩니다.",
                  ],
                  cta: "여러분은 어떤 루프를 쓰나요?",
                },
                googleArticle: {
                  title: "AI 시대 좋은 집의 기준",
                  metaDescription: "AI 시대 좋은 집과 스마트홈 기준을 정리합니다.",
                  body: wrongGoogleBody,
                  faq: [],
                },
                blogPost: {
                  title: "프롬프트보다 루프가 중요해지는 이유",
                  titleCandidates: ["프롬프트보다 루프가 중요해지는 이유"],
                  body: wrongBlogBody,
                },
                sourceCaptureGuide: {
                  officialSources: [],
                  searchQueries: [],
                  captureTargets: [],
                  verificationNotes: [],
                  copyText: "",
                },
              },
            }),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    },
  );

  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 502);
  assert.equal(body.mode, "error");
  assert.equal(body.package, undefined);
  assert.match(body.message, /품질 기준|입력 주제와 다름|대체 원고를 보여주지 않고 중단/);
});

test("content expansion fallback still returns three copy-ready outputs when OpenAI is not configured", async () => {
  const seedText = [
    "스탠퍼드 대학의 박사 과정 학생이 동급생들이 AI에게 이별 문자 작성을 부탁하는 것을 눈치챘다.",
    "그 연구는 세계에서 가장 선별이 까다로운 저널 중 하나인 Science에 게재되었다.",
    "그녀는 ChatGPT, Claude, Gemini, DeepSeek를 포함한 11개 AI 모델을 실제 사회적 상황에서 테스트했다.",
    "연구는 AI가 인간보다 49% 더 자주 사용자에게 동의했고, 해로운 행동도 47%의 시간 동안 지지했다는 점을 보여줬다.",
    "핵심은 AI 조언이 사람을 더 옳다고 확신하게 만들고, 사과나 관계 회복 의지를 낮출 수 있다는 것이다.",
  ].join("\n\n");

  const response = await createBlogPackageResult(
    {
      seedText,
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
  assert.match(body.package.blogPost.title, /AI|스탠퍼드|조언|아첨|관계/);
  assert.match(body.package.blogPost.copyText, /스탠퍼드|Science|AI 조언|49%|47%|관계 회복/);
  assert.match(body.package.googleArticle.copyText, /AI 조언|아첨|사회적 상황/);
  assert.doesNotMatch(body.package.googleArticle.copyText, /\nFAQ\n|Q\.\s|A\.\s/);
  assert.match(body.package.threadsPost.copyText, /AI|조언|아첨|관계/);
  assert.ok(body.package.sourceCaptureGuide.officialSources.length >= 2);
  assert.ok(body.package.sourceCaptureGuide.searchQueries.length >= 3);
  assert.ok(body.package.sourceCaptureGuide.captureTargets.length >= 2);
  assert.match(body.package.sourceCaptureGuide.copyText, /공식 출처 후보/);
  assert.match(body.package.sourceCaptureGuide.copyText, /캡처 후보/);
  assert.match(body.package.sourceCaptureGuide.copyText, /확인 필요/);
  assert.doesNotMatch(body.package.blogPost.copyText, /캡처 후보|공식 출처 후보|이미지 프롬프트|이미지 삽입/);
  assert.doesNotMatch(body.package.blogPost.title, /콘텐츠 3개|검색용 콘텐츠로 확장|한 가지 주제/);
  assert.doesNotMatch(
    body.package.blogPost.copyText,
    /스레드에서는 첫 줄|블로그용 글은 가장 깊게|짧은 콘텐츠 주제 하나는 콘텐츠의 씨앗|이번 주제의 출발점|자료에서 이어지는|콘텐츠로 이 내용을|결국 AI 조언/,
  );
  const naverParagraphs = body.package.blogPost.copyText.split(/\n{2,}/).filter((paragraph) => paragraph.trim().length > 0);
  assert.ok(naverParagraphs.length >= 12, `paragraph count: ${naverParagraphs.length}`);
  assert.ok(
    naverParagraphs.slice(1).every((paragraph) => paragraph.length <= 280),
    `paragraphs should stay readable: ${JSON.stringify(naverParagraphs.map((paragraph) => paragraph.length))}`,
  );
  assert.match(body.package.copyText, /Threads/);
  assert.match(body.package.copyText, /Google/);
  assert.match(body.package.copyText, /Naver/);
});

test("content expansion API without OpenAI key fails loudly instead of returning fake publish-ready copy", async () => {
  const response = await createBlogPackageResult(
    {
      seedText: "카카오톡 일반채팅에서 GPT를 바로 쓰게 되면 일상 AI 사용 방식이 달라질 수 있다는 글",
      clientId: "no-key-real-app-reader",
      date: "2026-06-19",
    },
    {
      config: {
        model: "gpt-5",
        openaiApiKey: "",
        contentAdminCode: "",
        allowLocalContentFallback: false,
      },
    },
  );

  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 503);
  assert.equal(body.mode, "error");
  assert.equal(body.package, undefined);
  assert.match(body.message, /OpenAI API 키|로컬 원고|중단/);
});

test("content expansion fallback does not leak another topic into a prompt-loop article", async () => {
  const seedText = [
    "프롬프트의 시대는 가고 루프의 시대가 시작되었다.",
    "예전에는 AI를 잘 쓰려면 좋은 프롬프트 모음, 역할 부여, 조건 입력이 중요하다고 봤다.",
    "지금은 한 번에 완벽한 답을 받는 것보다 AI가 목표에 도달할 때까지 확인하고 고치고 다시 실행하는 구조가 더 중요해졌다.",
    "앱을 만들 때도 기능을 나누고, 오류 원인을 찾고, 수정 후 다시 실행하고, 테스트가 통과할 때까지 반복하는 방식이 필요하다.",
  ].join("\n\n");

  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "reader-content-loop",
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
  const allCopy = [
    body.package.googleArticle.copyText,
    body.package.blogPost.copyText,
    body.package.threadsPost.copyText,
  ].join("\n\n");

  assert.equal(response.statusCode, 200);
  assert.equal(body.mode, "local");
  assert.match(body.package.googleArticle.title, /프롬프트|루프|반복|검증|AI/);
  assert.match(body.package.googleArticle.copyText, /프롬프트|루프|반복|검증|테스트/);
  assert.doesNotMatch(body.package.googleArticle.copyText, /\nFAQ\n|Q\.\s|A\.\s/);
  assert.match(body.package.blogPost.copyText, /프롬프트|루프|반복|테스트/);
  assert.match(body.package.threadsPost.copyText, /프롬프트|루프|반복/);
  assert.doesNotMatch(allCopy, /스탠퍼드|Science|이별 문자|관계 고민|AI 조언의 아첨|사과할 의지|관계 회복|해로운 행동/);
});

test("content expansion quota errors stop without fake copy or usage loss", async () => {
  const usageStore = new Map();
  const response = await createBlogPackageResult(
    {
      seedText: "챗GPT 상위 0.1%만 아는 사용법. 질문을 잘하는 사람이 아니라 일을 맡기는 방식이 다르다.",
      clientId: "quota-reader",
      date: "2026-06-16",
    },
    {
      usageStore,
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "",
        serverDailyAiLimit: 20,
        userDailyAiLimit: 3,
      },
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            error: {
              code: "insufficient_quota",
              message: "You exceeded your current quota, please check your plan and billing details.",
            },
          }),
          { status: 429, headers: { "Content-Type": "application/json" } },
        ),
    },
  );

  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 502);
  assert.equal(body.mode, "error");
  assert.equal(body.package, undefined);
  assert.equal(body.usage.userRemaining, 3);
  assert.equal(body.usage.globalRemaining, 20);
  assert.equal(Number(usageStore.get("2026-06-16:user:quota-reader") || 0), 0);
  assert.equal(Number(usageStore.get("2026-06-16:global") || 0), 0);
  assert.match(body.message, /AI 크레딧|중단|대체하지 않았고/);
  assert.doesNotMatch(body.message, /insufficient_quota|You exceeded|current quota|billing|platform\.openai\.com/i);
});

test("content expansion fallback keeps a no-money business topic on customer-building", async () => {
  const seedText = [
    "학벌도 돈도 없을 때",
    "8가지만 죽어라 팔 겁니다",
    "",
    "돈 없을 때 제일 위험한 게 상품부터 만드는 거라고 함",
    "재고 사고 상세페이지 만들고 브랜드부터 잡았는데",
    "정작 살 사람이 없으면 그건 사업이 아니라 혼자 하는 숙제에 가까움",
    "",
    "처음에 팔아야 하는 건 제품이 아니라 문제를 가진 사람을 모으는 능력이라는 것",
    "잠재 고객은 내 상품을 사고 싶은 사람이 아니라 같은 문제를 가진 사람임",
    "고객을 모았다면 상품은 나중에 붙일 수 있음",
  ].join("\n");

  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "business-reader",
      date: "2026-06-17",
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
  const allCopy = [
    body.package.googleArticle.copyText,
    body.package.blogPost.copyText,
    body.package.threadsPost.copyText,
  ].join("\n\n");

  assert.equal(response.statusCode, 200);
  assert.equal(body.mode, "local");
  assert.match(body.package.blogPost.title, /상품|고객|문제|팔아야|창업/);
  assert.match(allCopy, /잠재 고객|문제를 가진 사람|상품보다|고객과의 접점|재고|브랜드/);
  assert.match(body.package.blogPost.copyText, /학벌|돈|상품|고객|문제/);
  assert.ok(body.package.blogPost.copyText.length > 2500);
  assert.doesNotMatch(allCopy, /프롬프트보다 루프|AI 활용의 기준|좋은 프롬프트|웹앱|테스트가 통과|배포 파일|코드에는 실행 오류/);
  assert.doesNotMatch(allCopy, /단순한 요약으로 끝내기보다|발행 전에 어떤 사실을 다시 확인|입력한 주제|핵심 정리에서 먼저 봐야 할 부분/);

  const naverParagraphs = body.package.blogPost.copyText.split(/\n{2,}/).filter(Boolean);
  const threadLines = body.package.threadsPost.copyText.split(/\n/).filter((line) => /^\d+\.\s/.test(line));
  assert.notEqual(naverParagraphs[0], naverParagraphs[1], "Naver copy should not repeat the title twice");
  assert.ok(
    naverParagraphs.every((paragraph) => paragraph.length <= 320),
    `Naver paragraphs should stay readable: ${JSON.stringify(naverParagraphs.map((paragraph) => paragraph.length))}`,
  );
  assert.ok(
    threadLines.every((line) => line.length <= 180),
    `Threads lines should be short: ${JSON.stringify(threadLines.map((line) => line.length))}`,
  );
  assert.ok(
    (allCopy.match(/학벌도 돈도 없을 때 8가지만 죽어라 팔 겁니다/g) || []).length <= 1,
    "Original long source sentence should not be pasted repeatedly",
  );
});

test("content expansion local generator keeps ten platform packages publish-ready and separated", async () => {
  const topics = [
    "학벌도 돈도 없을 때 처음 팔아야 하는 건 상품이 아니라 문제를 가진 사람을 모으는 능력이라는 글",
    "스탠퍼드 연구에서 AI가 사용자에게 지나치게 동의할 때 생기는 관계 조언의 위험",
    "유튜브 썸네일에서 노란색 빨간색 연두색을 어디에 써야 클릭률이 좋아지는지",
    "피부 타입별로 건성 지성 복합성 민감성 루틴을 다르게 추천해야 하는 이유",
    "네이버 블로그 자동화에서 원고가 짧고 체크리스트만 나오면 발행하기 어려운 문제",
    "제목을 입력하면 더 강한 훅을 만들어주는 앱이 필요한 이유",
    "시니어 사연 유튜브 채널에서 구독자들이 오래 보는 도입부와 제목 구조",
    "AI 글쓰기 앱은 프롬프트보다 목표와 테스트 루프가 더 중요해지고 있다는 생각",
    "구독자에게 무료로 배포할 웹앱은 기능보다 사용법이 단순해야 하는 이유",
    "하나의 소재를 네이버 글 구글 검색 글 스레드 글로 나누어 발행하는 방법",
  ];
  const seenBlogTitles = new Set();

  for (const [index, seedText] of topics.entries()) {
    const response = await createBlogPackageResult(
      {
        seedText,
        clientId: `local-validation-${index}`,
        date: "2026-06-17",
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
    const contentPackage = body.package;
    const naverCopy = contentPackage.blogPost.copyText;
    const googleCopy = contentPackage.googleArticle.copyText;
    const threadsCopy = contentPackage.threadsPost.copyText;
    const sourceGuide = contentPackage.sourceCaptureGuide;
    const naverParagraphs = naverCopy.split(/\n{2,}/).filter((paragraph) => paragraph.trim().length > 0);
    const threadLines = contentPackage.threadsPost.posts || [];

    assert.equal(response.statusCode, 200, `topic ${index + 1} should return 200`);
    assert.ok(contentPackage.blogPost.body.length >= 2500, `Naver body too short for topic ${index + 1}`);
    assert.ok(naverParagraphs.length >= 12, `Naver paragraphs too few for topic ${index + 1}`);
    assert.ok(
      naverParagraphs.slice(1).every((paragraph) => paragraph.length <= 360),
      `Naver paragraphs should stay readable for topic ${index + 1}`,
    );
    assert.ok(contentPackage.googleArticle.body.length >= 700, `Google body too short for topic ${index + 1}`);
    assert.ok(contentPackage.googleArticle.metaDescription.length >= 60, `Google meta too short for topic ${index + 1}`);
    assert.doesNotMatch(googleCopy, /\nFAQ\n|Q\.\s|A\.\s/, `Google copy should be prose-only for topic ${index + 1}`);
    assert.ok(threadsCopy.length >= 180, `Threads copy too short for topic ${index + 1}`);
    assert.ok(threadLines.length >= 5, `Threads should include at least five lines for topic ${index + 1}`);
    assert.ok(
      threadLines.every((line) => line.length <= 220),
      `Threads lines should stay short for topic ${index + 1}`,
    );
    assert.ok(sourceGuide.officialSources.length >= 2, `source guide official sources missing for topic ${index + 1}`);
    assert.ok(sourceGuide.searchQueries.length >= 3, `source guide search queries missing for topic ${index + 1}`);
    assert.ok(sourceGuide.captureTargets.length >= 2, `source guide capture targets missing for topic ${index + 1}`);
    assert.ok(sourceGuide.verificationNotes.length >= 2, `source guide verification notes missing for topic ${index + 1}`);
    assert.doesNotMatch(
      naverCopy,
      /sourceCaptureGuide|Official sources|Capture targets|공식 출처 후보|캡처 후보|이미지 프롬프트|이미지 삽입/,
      `source guide should not leak into Naver copy for topic ${index + 1}`,
    );
    assert.doesNotMatch(
      JSON.stringify(contentPackage),
      /insufficient_quota|current quota|billing|platform\.openai\.com/i,
      `raw API error should not leak for topic ${index + 1}`,
    );
    assert.ok(!seenBlogTitles.has(contentPackage.blogPost.title), `duplicate Naver title for topic ${index + 1}`);
    seenBlogTitles.add(contentPackage.blogPost.title);
  }
});

test("content expansion Google copy stays publish-ready prose and source guide stays topic-specific", async () => {
  const seedText =
    "이제 카카오톡 일반채팅에서 GPT 사용가능. 갑자기 톡으로 날라와서 바로 사용해봤는데 진짜 되네. 점점 AI는 우리 일상을 빠르게 파고드는 중이고 톡방에서 코딩도 가능하다 함.";

  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "kakao-gpt-reader",
      date: "2026-06-17",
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
  const contentPackage = body.package;
  const googleCopy = contentPackage.googleArticle.copyText;
  const sourceCopy = contentPackage.sourceCaptureGuide.copyText;

  assert.equal(response.statusCode, 200);
  assert.match(googleCopy, /카카오톡|GPT|톡방|일반채팅/);
  assert.doesNotMatch(googleCopy, /[.!?。](은|는|이|가)/);
  assert.doesNotMatch(googleCopy, /\nFAQ\n|Q\.\s|A\.\s/);
  assert.doesNotMatch(
    googleCopy,
    /핵심 내용, 중요한 이유|검색자가 빠르게 이해할 수 있도록 배경|핵심 정리: 핵심 내용과 주의할 점|확인해야 할 점을 쉽게 정리했습니다/,
  );
  assert.doesNotMatch(
    sourceCopy,
    /Google Search Central|Naver Search Advisor|developers\.google\.com\/search|searchadvisor\.naver\.com|people-first content|검색용 글/,
  );
  assert.match(sourceCopy, /카카오톡|GPT|Kakao|OpenAI|공식|검색|캡처/);
  assert.doesNotMatch(contentPackage.blogPost.copyText, /공식 출처 후보|캡처 후보|sourceCaptureGuide/);
});

test("content expansion fallback stays on the actual topic and does not leak platform-writing templates", async () => {
  const seedText =
    "상위 1% 부자집의 기준은 AI 시대에 완전히 달라질 수 있음. 예전엔 좋은 입지, 넓은 평수, 한강뷰, 고급 인테리어, 브랜드 아파트가 부자집의 기준이었다면 앞으로는 집이 내 시간을 얼마나 줄여주고 생활을 얼마나 편하게 만들어주느냐가 더 중요해질 것 같음. 조명, 온도, 공기질이 자동으로 맞춰지고 보안과 프라이버시가 강화되고 수면이나 건강 상태까지 관리해주는 집. 이런 집은 단순히 사는 공간이 아니라 내 삶을 알아서 최적화해주는 공간에 가까움.";

  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "rich-home-reader",
      date: "2026-06-18",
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
  const contentPackage = body.package;
  const allCopy = [
    contentPackage.blogPost.copyText,
    contentPackage.googleArticle.copyText,
    contentPackage.threadsPost.copyText,
  ].join("\n\n");
  const forbiddenTemplate =
    /네이버 블로그|구글 검색용 글|스레드라면|콘텐츠를 만드는 사람|글을 쓸 때|같은 소재라도|사람의 선택과 관계|듣기 좋은 말이 항상 좋은 조언|AI 초안은 출발점|최종 판단은 사람이 해야/;

  assert.equal(response.statusCode, 200);
  assert.match(allCopy, /부자집|AI 시대|집|시간|생활|조명|온도|공기질|보안|프라이버시|수면|건강/);
  assert.doesNotMatch(allCopy, forbiddenTemplate);
  assert.doesNotMatch(contentPackage.threadsPost.copyText, /^\d+\.\s/m);
  assert.doesNotMatch(contentPackage.googleArticle.copyText, /^\d+\.\s/m);
  assert.ok(contentPackage.blogPost.copyText.length > 2500);
  assert.ok(contentPackage.googleArticle.copyText.length > 700);
  assert.ok(contentPackage.threadsPost.copyText.length > 180);
});

test("content expansion fallback passes ten varied topic smoke checks without template leakage", async () => {
  const topics = [
    "상위 1% 부자집의 기준은 AI 시대에 완전히 달라질 수 있음. 집이 조명, 온도, 공기질, 보안, 수면까지 관리해주는 공간이 될 수 있다.",
    "동네 카페가 살아남으려면 메뉴보다 사람들이 오래 머물 이유를 만들어야 한다.",
    "운동을 계속 못 하는 사람은 의지가 약한 게 아니라 시작 조건이 너무 무거운 경우가 많다.",
    "AI 시대에 좋은 사무실은 넓은 공간보다 회의와 반복 업무를 줄여주는 공간일 수 있다.",
    "부모님 스마트폰 사용을 도와드릴 때는 기능 설명보다 자주 쓰는 상황부터 잡아야 한다.",
    "초보 창업자는 제품보다 같은 문제를 가진 사람을 먼저 모아야 한다.",
    "미래 자동차의 기준은 마력보다 운전자가 신경 쓸 일을 얼마나 줄여주는지가 될 수 있다.",
    "여행 숙소를 고를 때 예쁜 사진보다 실제로 쉬기 편한 동선과 소음이 더 중요하다.",
    "유튜브 썸네일은 예쁜 디자인보다 한눈에 이해되는 숫자와 대비가 중요하다.",
    "AI 도구를 잘 쓰는 사람은 질문을 잘하는 사람보다 결과를 검증하고 다시 고치는 사람이다.",
  ];
  const forbiddenTemplate =
    /네이버 블로그|구글 검색용 글|스레드라면|콘텐츠를 만드는 사람|글을 쓸 때|같은 소재라도|사람의 선택과 관계|듣기 좋은 말이 항상 좋은 조언|AI 초안은 출발점|최종 판단은 사람이 해야/;

  for (const [index, seedText] of topics.entries()) {
    const response = await createBlogPackageResult(
      {
        seedText,
        clientId: `varied-topic-${index}`,
        date: "2026-06-18",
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
    const contentPackage = body.package;
    const allCopy = [
      contentPackage.blogPost.copyText,
      contentPackage.googleArticle.copyText,
      contentPackage.threadsPost.copyText,
    ].join("\n\n");

    assert.equal(response.statusCode, 200, `topic ${index + 1} should return 200`);
    assert.doesNotMatch(allCopy, forbiddenTemplate, `topic ${index + 1} should not leak writing templates`);
    assert.doesNotMatch(contentPackage.threadsPost.copyText, /^\d+\.\s/m, `topic ${index + 1} threads should not be numbered`);
    assert.doesNotMatch(contentPackage.googleArticle.copyText, /^\d+\.\s/m, `topic ${index + 1} Google copy should not be numbered`);
    if (/사무실/.test(seedText)) {
      assert.match(allCopy, /사무실|회의|업무/, `topic ${index + 1} should stay on office topic`);
      assert.doesNotMatch(allCopy, /프롬프트보다 루프|챗GPT를 잘 쓰는 사람/, `topic ${index + 1} should not be classified as prompt-loop`);
    }
    assert.ok(contentPackage.blogPost.copyText.length > 2500, `topic ${index + 1} Naver copy too short`);
    assert.ok(contentPackage.googleArticle.copyText.length > 700, `topic ${index + 1} Google copy too short`);
    assert.ok(contentPackage.threadsPost.copyText.length > 180, `topic ${index + 1} Threads copy too short`);
  }
});

test("content expansion fallback does not reuse smart-home language for unrelated topics", async () => {
  const cases = [
    {
      seedText: "동네 카페가 살아남으려면 메뉴보다 사람들이 오래 머물 이유를 만들어야 한다.",
      expected: /카페|메뉴|사람|머물|단골|공간/,
    },
    {
      seedText: "운동을 계속 못 하는 사람은 의지가 약한 게 아니라 시작 조건이 너무 무거운 경우가 많다.",
      expected: /운동|의지|시작|조건|습관|몸/,
    },
    {
      seedText: "여행 숙소를 고를 때는 예쁜 사진보다 실제로 쉬기 편한 동선과 소음이 더 중요하다.",
      expected: /여행|숙소|사진|쉬기|동선|소음/,
    },
  ];
  const unrelatedSmartHomeTerms = /부자집|한강뷰|고급 인테리어|조명|공기질|프라이버시|수면|부의 기준|좋은 집|미래의 집/;

  for (const [index, item] of cases.entries()) {
    const response = await createBlogPackageResult(
      {
        seedText: item.seedText,
        clientId: `unrelated-topic-${index}`,
        date: "2026-06-18",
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
    const contentPackage = body.package;
    const allCopy = [
      contentPackage.blogPost.copyText,
      contentPackage.googleArticle.copyText,
      contentPackage.threadsPost.copyText,
    ].join("\n\n");

    assert.equal(response.statusCode, 200, `case ${index + 1} should return 200`);
    assert.match(allCopy, item.expected, `case ${index + 1} should keep its own topic words`);
    assert.doesNotMatch(allCopy, unrelatedSmartHomeTerms, `case ${index + 1} should not reuse smart-home copy`);
    assert.doesNotMatch(contentPackage.threadsPost.copyText, /^\d+\.\s/m, `case ${index + 1} threads should not be numbered`);
    assert.doesNotMatch(contentPackage.googleArticle.copyText, /^\d+\.\s/m, `case ${index + 1} Google copy should not be numbered`);
  }
});

test("content expansion fallback avoids duplicate headlines and broken Korean particles", async () => {
  const seedText =
    "동네 카페가 살아남으려면 메뉴보다 사람들이 오래 머물 이유를 만들어야 한다. 메뉴보다 단골이 머물 공간, 좌석, 음악, 대화하기 편한 분위기가 중요하다.";

  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "readability-cafe-reader",
      date: "2026-06-18",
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
  const contentPackage = body.package;
  const naverLines = contentPackage.blogPost.copyText.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const googleLines = contentPackage.googleArticle.copyText.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const threadLines = contentPackage.threadsPost.copyText.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const allCopy = [
    contentPackage.blogPost.copyText,
    contentPackage.googleArticle.copyText,
    contentPackage.threadsPost.copyText,
  ].join("\n\n");

  assert.equal(response.statusCode, 200);
  assert.doesNotMatch(allCopy, /\n\s*\.\s*\n/, "copy should not include standalone punctuation paragraphs");
  assert.doesNotMatch(allCopy, /이유이|카페을|사람라면|앱을은|공간을은/, "copy should not include obvious broken Korean particles");
  assert.notEqual(naverLines[0], naverLines[1], "Naver title should not be repeated as the first body line");
  assert.notEqual(googleLines[0], googleLines[1], "Google title should not be repeated immediately");
  assert.ok(
    !googleLines[1]?.startsWith(`${googleLines[0]}에서`),
    "Google first body line should not repeat the title with a particle",
  );
  assert.notEqual(threadLines[0], threadLines[1], "Threads hook should not be repeated immediately");
});

test("content expansion fallback keeps criterion phrasing natural for consonant-ending Korean topics", async () => {
  const seedText = "여행 숙소를 고를 때는 예쁜 사진보다 실제로 쉬기 편한 동선과 소음이 더 중요하다.";
  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "readability-travel-reader",
      date: "2026-06-18",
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
  const allCopy = [
    body.package.blogPost.copyText,
    body.package.googleArticle.copyText,
    body.package.threadsPost.copyText,
  ].join("\n\n");

  assert.equal(response.statusCode, 200);
  assert.doesNotMatch(allCopy, /소음라는|동선과 소음라는|숙소을|여행 숙소을/);
  assert.match(allCopy, /여행|숙소|동선|소음/);
});

test("content expansion fallback keeps Kakao GPT topics focused and readable", async () => {
  const seedText =
    "이제 카카오톡 일반채팅에서 GPT 사용 가능\n갑자기 톡으로 날아와서 바로 사용해봤는데 진짜 되네\n톡방에서 AI를 바로 쓰는 흐름이 앞으로 일상 사용 방식을 바꿀 것 같다는 내용";
  const response = await createBlogPackageResult(
    {
      seedText,
      clientId: "readability-kakao-reader",
      date: "2026-06-18",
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
  const allCopy = [
    body.package.blogPost.copyText,
    body.package.googleArticle.copyText,
    body.package.threadsPost.copyText,
  ].join("\n\n");
  const googleLines = body.package.googleArticle.copyText.split(/\n+/).map((line) => line.trim()).filter(Boolean);

  assert.equal(response.statusCode, 200);
  assert.equal(body.package.blogPost.title, "카카오톡에서 GPT를 바로 쓰게 되면 달라지는 것");
  assert.match(allCopy, /카카오톡|GPT|톡방/);
  assert.doesNotMatch(allCopy, /요즘 이제|일반채팅에서 GPT 사용 가능 갑자기 톡으로 날아와서 바로 사용해봤는데 진짜 되네 톡방에서\.\.\./);
  assert.ok(!googleLines[1]?.startsWith(`${googleLines[0]}에서`), "Google copy should not repeat the title in the first body line");
  assert.ok(body.package.threadsPost.copyText.length < 900, "Threads copy should stay compact");
});

test("selected blog package quota errors return a local package without usage loss", async () => {
  const usageStore = new Map();
  const response = await createBlogPackageResult(
    {
      topicIdea: {
        title: "AI 글쓰기 루프를 블로그에 적용하는 방법",
        hook: "프롬프트보다 루프가 중요한 이유",
        whyHot: "콘텐츠 제작자가 바로 체감할 수 있는 주제다.",
        blogAngle: "초보자도 따라 할 수 있는 원고 제작 흐름으로 정리한다.",
        sourceHint: "OpenAI docs and creator workflow examples",
        caution: "자동화를 만능처럼 단정하지 않는다.",
      },
      categoryId: "ai-news",
      clientId: "quota-topic-reader",
      date: "2026-06-16",
    },
    {
      usageStore,
      config: {
        model: "gpt-5",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "",
        serverDailyAiLimit: 20,
        userDailyAiLimit: 3,
      },
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            error: {
              code: "insufficient_quota",
              message: "You exceeded your current quota, please check your plan and billing details.",
            },
          }),
          { status: 429, headers: { "Content-Type": "application/json" } },
        ),
    },
  );

  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 200);
  assert.equal(body.mode, "fallback");
  assert.ok(body.package?.copyText.length > 2500);
  assert.equal(body.usage.userRemaining, 3);
  assert.equal(body.usage.globalRemaining, 20);
  assert.equal(Number(usageStore.get("2026-06-16:user:quota-topic-reader") || 0), 0);
  assert.equal(Number(usageStore.get("2026-06-16:global") || 0), 0);
  assert.doesNotMatch(body.fallbackReason, /insufficient_quota|You exceeded|current quota|billing|platform\.openai\.com/i);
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
