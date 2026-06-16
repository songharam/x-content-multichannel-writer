import { writeFile } from "node:fs/promises";

const devtoolsUrl = process.argv[2] ?? "http://127.0.0.1:9232";
const appUrl = process.argv[3] ?? "http://127.0.0.1:5177/";
const screenshotPath = process.argv[4] ?? "content-workbench-simple-topics.png";
const mobileScreenshotPath = screenshotPath.replace(/\.png$/i, "-mobile.png");

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitFor(condition, description) {
  const deadline = Date.now() + 5000;

  while (Date.now() < deadline) {
    if (await condition()) return;
    await wait(100);
  }

  throw new Error(`Timed out waiting for ${description}`);
}

async function main() {
  const version = await (await fetch(`${devtoolsUrl}/json/version`)).json();
  const socket = new WebSocket(version.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;

    pending.get(message.id)(message);
    pending.delete(message.id);
  });

  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));

  function send(method, params = {}, sessionId = null) {
    return new Promise((resolve) => {
      const message = { id: ++id, method, params };
      if (sessionId) message.sessionId = sessionId;
      pending.set(message.id, resolve);
      socket.send(JSON.stringify(message));
    });
  }

  const target = await send("Target.createTarget", { url: appUrl });
  const attached = await send("Target.attachToTarget", {
    targetId: target.result.targetId,
    flatten: true,
  });
  const sessionId = attached.result.sessionId;

  await send("Runtime.enable", {}, sessionId);
  await send("Page.enable", {}, sessionId);
  await send("Network.enable", {}, sessionId);
  await send("Network.setCacheDisabled", { cacheDisabled: true }, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
  await send("Page.reload", { ignoreCache: true }, sessionId);

  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, sessionId);

    if (result.result.exceptionDetails) {
      const details = result.result.exceptionDetails;
      const message = details.exception?.description || details.exception?.value || details.text || "Runtime evaluation failed";
      throw new Error(message);
    }

    return result.result.result.value;
  }

  await waitFor(
    () => evaluate('Boolean(document.querySelector("#newsDashboard") && document.querySelector("#fetchTopicsButton"))'),
    "simple topic dashboard",
  );

  const mockSource = `(() => {
    localStorage.clear();
    window.__copiedTexts = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.__copiedTexts.push(String(text));
        }
      }
    });
    window.fetch = (url, options = {}) => {
      const path = String(url);
      if (path.includes("/api/health")) {
        return Promise.resolve(new Response(JSON.stringify({
          ready: true,
          protected: true,
          requiresAdminCode: true,
          model: "gpt-5",
          serverDailyAiLimit: 20,
          userDailyAiLimit: 3,
          publicMode: "subscriber-safe",
          status: "ready"
        }), { status: 200, headers: { "Content-Type": "application/json" } }));
      }
      if (path.includes("/api/topics")) {
        window.__topicPayload = JSON.parse(options.body || "{}");
        return Promise.resolve(new Response(JSON.stringify({
          mode: "live",
          category: { id: window.__topicPayload.categoryId || "ai-news", name: "AI 뉴스" },
          usage: { userLimit: 3, userRemaining: 2, globalLimit: 20, globalRemaining: 19 },
          topics: Array.from({ length: 10 }, (_, index) => ({
            id: "topic-" + (index + 1),
            categoryId: window.__topicPayload.categoryId || "ai-news",
            categoryName: "AI 뉴스",
            date: "2026-06-07",
            title: "오늘 블로그 주제 " + (index + 1),
            hook: "클릭을 부르는 훅 " + (index + 1),
            whyHot: "오늘 사람들이 관심 가질 이유 " + (index + 1),
            blogAngle: "네이버 블로그 관점 " + (index + 1),
            sourceHint: "공식 자료와 신뢰 가능한 보도 확인",
            caution: "검색 노출이나 수익을 보장하지 않기"
          }))
        }), { status: 200, headers: { "Content-Type": "application/json" } }));
      }
      if (path.includes("/api/blog-package")) {
        window.__blogPayload = JSON.parse(options.body || "{}");
        const selectedTitle = window.__blogPayload.topicIdea?.title || "오늘 블로그 주제";
        const labeledTitle = "유튜브/쇼츠: " + selectedTitle;
        const longBody = Array.from({ length: 24 }, (_, index) =>
          "## 본문 " + (index + 1) + "\\n" +
          labeledTitle + "를 공식 자료와 최신 확인 날짜 기준으로 정리합니다. 네이버 블로그에 바로 붙여넣기 쉽도록 문제, 확인 방법, 주의점, [내 생각 추가 자리]를 함께 넣습니다. 검색 노출과 인용 여부는 보장하지 않고 출처 기반으로 설명합니다."
        ).join("\\n\\n");
        return Promise.resolve(new Response(JSON.stringify({
          mode: "live",
          usage: { userLimit: 3, userRemaining: 1, globalLimit: 20, globalRemaining: 18 },
          package: {
            title: labeledTitle + " 핵심 정리",
            titleCandidates: Array.from({ length: 10 }, (_, index) => selectedTitle + " 제목 후보 " + (index + 1)),
            metaDescription: selectedTitle + "를 네이버 블로그용으로 정리합니다.",
            thumbnailCopy: [selectedTitle],
            intro: labeledTitle + "는 오늘 확인할 만한 블로그 주제입니다.",
            body: longBody,
            summary: ["핵심 요약 1", "핵심 요약 2", "핵심 요약 3"],
            qa: [
              { question: "누구에게 중요할까?", answer: "AI 콘텐츠 제작자에게 중요합니다." },
              { question: "바로 적용해도 될까?", answer: "작게 테스트한 뒤 적용하세요." },
              { question: "무엇을 조심해야 할까?", answer: "효과를 보장하는 표현은 피하세요." }
            ],
            sources: [{ name: "공식 확인 자료", url: "https://example.com/source", date: "2026-06-07" }],
            imagePrompts: [],
            imageSlots: [],
            citationChecklist: ["출처 확인", "최신 날짜 확인", "직접 경험 추가", "보장 표현 금지"],
            publishQuality: {
              score: 88,
              summary: "발행 전 출처 확인 필요",
              checks: [
                { id: "bodyLength", label: "글자 수", score: 96, status: "ok", detail: "본문 " + longBody.length + "자", fixText: "본문 길이는 충분합니다." }
              ],
              recommendations: []
            },
            copyText: "# " + selectedTitle + " 핵심 정리\\n\\n" + longBody
          }
        }), { status: 200, headers: { "Content-Type": "application/json" } }));
      }
      return Promise.reject(new Error("Unexpected fetch " + path));
    };
  })()`;

  await send("Page.addScriptToEvaluateOnNewDocument", { source: mockSource }, sessionId);
  await evaluate(mockSource);
  await send("Page.reload", { ignoreCache: true }, sessionId);
  await waitFor(
    () => evaluate('Boolean(document.querySelector("#categorySelect") && document.querySelector("#fetchTopicsButton"))'),
    "dashboard after mock install",
  );

  await evaluate('document.querySelector("#categorySelect").value = "youtube-shorts"');
  await evaluate('document.querySelector("#fetchTopicsButton").click()');
  await waitFor(() => evaluate('document.querySelectorAll("[data-topic-index]").length === 10'), "ten topic cards");

  await evaluate('document.querySelector("[data-topic-index=\\"2\\"]").click()');
  await waitFor(() => evaluate('document.querySelector("#selectedNewsPanel").textContent.includes("오늘 블로그 주제 3")'), "selected topic");

  await evaluate('document.querySelector("#generateBlogPackageButton").click()');
  await waitFor(() => evaluate('document.querySelector("#blogPackageResult").textContent.includes("바로 올릴 원고")'), "blog result");
  await waitFor(() => evaluate('document.querySelectorAll("[data-topic-index]").length === 9'), "used topic removed");

  await evaluate('document.querySelector("#copyTitleButton").click()');
  await evaluate('document.querySelector("#copyCleanBlogButton").click()');
  await evaluate('document.querySelector("#copyBodyButton").click()');
  await evaluate('document.querySelector("#copyBlogPackageButton").click()');

  const desktopStatus = await evaluate(`(() => ({
    title: document.querySelector("h1")?.textContent.trim(),
    topicCards: document.querySelectorAll("[data-topic-index]").length,
    selectedText: document.querySelector("#selectedNewsPanel")?.textContent || "",
    blogText: document.querySelector("#blogPackageResult")?.textContent || "",
    usageText: document.querySelector("#simpleUsageStatus")?.textContent || "",
    copiedCount: window.__copiedTexts.length,
    hasCleanCopyButton: Boolean(document.querySelector("#copyCleanBlogButton")),
    hasUsedTopicCard: Array.from(document.querySelectorAll(".news-card")).some((card) => card.textContent.includes("오늘 블로그 주제 3")),
    hasSafetyPanel: Boolean(document.querySelector(".blog-result-warning-panel")),
    copiedHasImageSlot: window.__copiedTexts.some((text) => /이미지\s*\d*\s*삽입|이미지\s*프롬프트|image prompt/i.test(text)),
    copiedHasMarkdownHeading: window.__copiedTexts.slice(1).some((text) => /^#{1,6}\s/m.test(text)),
    copiedHasUrl: window.__copiedTexts.slice(1).some((text) => /https?:\/\//.test(text)),
    copiedHasUploadNoise: window.__copiedTexts.slice(1).some((text) => /발행 전 체크|검색 인용|네이버 최종 붙여넣기용|초안|출처 박스/.test(text)),
    copiedHasCategoryLabel: window.__copiedTexts.some((text) => /(^|\n)유튜브\/쇼츠\s*:/m.test(text)),
    resultShowsSourceBox: (document.querySelector("#blogPackageResult")?.textContent || "").includes("출처 박스"),
    resultShowsCitationChecklist: (document.querySelector("#blogPackageResult")?.textContent || "").includes("검색 인용 준비 체크"),
    hasImageButtons: Boolean(document.querySelector("#generateImagesButton, #copyImagePromptsButton, #copyImageSlotsButton")),
    hasAdminControls: Boolean(document.querySelector("#newsAccessCode, #audienceMode")),
    hasHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  }))()`);

  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true }, sessionId);
  await writeFile(screenshotPath, Buffer.from(screenshot.result.data, "base64"));

  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId);
  await send("Page.reload", { ignoreCache: true }, sessionId);
  await waitFor(() => evaluate('Boolean(document.querySelector("#fetchTopicsButton"))'), "mobile dashboard");
  const mobileStatus = await evaluate(`(() => ({
    viewportWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    hasHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    actionColumns: getComputedStyle(document.querySelector(".news-actions")).gridTemplateColumns.split(" ").length,
    fetchButtonWidth: Math.round(document.querySelector("#fetchTopicsButton").getBoundingClientRect().width)
  }))()`);

  const mobileScreenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true }, sessionId);
  await writeFile(mobileScreenshotPath, Buffer.from(mobileScreenshot.result.data, "base64"));

  const passed =
    desktopStatus.title.includes("오늘 핫한 주제") &&
    desktopStatus.topicCards === 9 &&
    !desktopStatus.hasUsedTopicCard &&
    desktopStatus.blogText.includes("바로 올릴 원고") &&
    desktopStatus.hasSafetyPanel &&
    desktopStatus.hasCleanCopyButton &&
    !desktopStatus.copiedHasImageSlot &&
    !desktopStatus.copiedHasMarkdownHeading &&
    !desktopStatus.copiedHasUrl &&
    !desktopStatus.copiedHasUploadNoise &&
    !desktopStatus.copiedHasCategoryLabel &&
    !desktopStatus.resultShowsSourceBox &&
    !desktopStatus.resultShowsCitationChecklist &&
    desktopStatus.usageText.includes("1/3") &&
    desktopStatus.copiedCount === 4 &&
    !desktopStatus.hasImageButtons &&
    !desktopStatus.hasAdminControls &&
    !desktopStatus.hasHorizontalOverflow &&
    !mobileStatus.hasHorizontalOverflow;

  console.log(JSON.stringify({ desktopStatus, mobileStatus, screenshotPath, mobileScreenshotPath, passed }, null, 2));

  await send("Target.closeTarget", { targetId: target.result.targetId });
  socket.close();

  if (!passed) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
