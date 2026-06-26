import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const index = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const script = fs.readFileSync(new URL("../../script.js", import.meta.url), "utf8");
const styles = fs.readFileSync(new URL("../../styles.css", import.meta.url), "utf8");
const ogImageExists = fs.existsSync(new URL("../../og-image.png", import.meta.url));
const publicDashboard = index.slice(index.indexOf('id="newsDashboard"'), index.indexOf('<details id="advancedTools"'));

test("public UI is a simple one-topic to three-channel writing app", () => {
  assert.match(index, /Naver Google Threads Writer/);

  for (const id of [
    "newsDashboard",
    "seedTopicInput",
    "targetChannelSelect",
    "generateBlogPackageButton",
    "blogPackageResult",
    "copyThreadsButton",
    "copyGoogleButton",
    "copyBlogPostButton",
    "copySourceGuideButton",
    "copyBlogPackageButton",
    "simpleUsageStatus",
    "diagnosticsPanel",
    "runDiagnosticsButton",
    "diagnosticsResult",
    "advancedTools",
  ]) {
    assert.match(index, new RegExp(`id="${id}"`));
  }

  for (const text of [
    "콘텐츠 주제 하나로",
    "스레드",
    "구글 검색용",
    "생성할 글 선택",
    "선택한 글 생성",
    "네이버 원고 복사",
    "하루 3번",
    "스레드 복사",
    "구글 글 복사",
    "네이버 원고 복사",
    "출처 후보 복사",
    "전체 복사",
  ]) {
    assert.match(publicDashboard, new RegExp(text));
  }

  assert.match(index, /고급 도구/);
});

test("public UI removes category, topic-card, image-generation, and admin-code controls from the simple flow", () => {
  for (const removedId of [
    "categorySelect",
    "fetchTopicsButton",
    "newsCards",
    "selectedNewsPanel",
    "imageAssetMode",
    "copyImageSlotsButton",
    "generateImagesButton",
    "copyImagePromptsButton",
    "newsAccessCode",
    "audienceMode",
  ]) {
    assert.doesNotMatch(publicDashboard, new RegExp(`id="${removedId}"`));
  }

  assert.doesNotMatch(publicDashboard, /이미지 생성 방식|이미지 위치만 복사|이미지 프롬프트|관리자 코드|카테고리 선택|주제 추천/);
  assert.doesNotMatch(index + script, /publishToNaver|autoPublish|자동 발행/);
});

test("public UI script uses one seed text and the blog-package API for a selected channel", () => {
  for (const token of [
    "const seedTopicInput",
    "function generateContentExpansionPackage(",
    "function getTargetChannel(",
    "targetChannel",
    "function renderContentExpansionResult(",
    "function renderUsageStatus(",
    "function getSimpleClientId(",
    "copyThreadsPost",
    "copyGoogleArticle",
    "copyBlogPost",
    "copySourceCaptureGuide",
    "copySimpleBlogPackage",
    "blogPackageResult?.scrollIntoView",
    "seedText",
    "contentType",
    "multichannel-content",
    "generatedChannels",
    "userDailyAiLimit",
    "globalRemaining",
    "/api/blog-package",
    "/api/health",
  ]) {
    assert.ok(script.includes(token), `missing ${token}`);
  }

  assert.doesNotMatch(script, /generateBlogPackageButton\?\.addEventListener\("click", generateSelectedTopicBlogPackage\)/);
  assert.match(script, /generateBlogPackageButton\?\.addEventListener\("click", generateContentExpansionPackage\)/);
});

test("public UI blocks generation until the OpenAI API key is connected", () => {
  for (const token of [
    "let apiHealthState",
    "function setApiHealthState(",
    "async function ensureOpenAiReadyForGeneration(",
    "if (!(await ensureOpenAiReadyForGeneration()))",
    "OpenAI API 키가 이 서버에 연결되지 않아 원고를 만들 수 없습니다",
    "generateBlogPackageButton.title",
  ]) {
    assert.ok(script.includes(token), `missing ${token}`);
  }

  assert.match(script, /const canGenerateContent = Boolean\(apiHealthState\.ready\)/);
  assert.match(script, /generateBlogPackageButton\.disabled = simpleWorkflowBusy \|\| !canGenerateContent/);
});

test("public UI hides provider HTML timeout pages behind a Korean error message", () => {
  for (const token of [
    "function readableApiErrorMessage(",
    "Inactivity Timeout",
    "Netlify 함수 응답 시간이 초과되었습니다",
  ]) {
    assert.ok(script.includes(token), `missing ${token}`);
  }

  assert.doesNotMatch(script, /throw new Error\(message\);\s*\n\s*}\s*\n\s*return text \? JSON\.parse/);
  assert.match(script, /throw new Error\(readableApiErrorMessage\(message/);
});

test("public UI generates Naver blog as multiple short segments", () => {
  for (const token of [
    "async function generateSegmentedBlogPackage(",
    "const BLOG_SEGMENT_STEPS",
    "blogSegment",
    "mergeBlogSegmentPackage",
    "네이버 원고 ${index}/${total}",
  ]) {
    assert.ok(script.includes(token), `missing ${token}`);
  }

  assert.match(script, /if \(targetChannel === "blog"\)\s*{\s*await generateSegmentedBlogPackage\(seedText\)/);
});

test("public UI clears stale generated results when the seed text changes", () => {
  const inputHandlerStart = script.indexOf('seedTopicInput?.addEventListener("input"');
  assert.ok(inputHandlerStart > 0, "seed input handler should exist");
  const inputHandlerEnd = script.indexOf("});", inputHandlerStart);
  const inputHandler = script.slice(inputHandlerStart, inputHandlerEnd + 3);

  for (const token of [
    "simpleBlogPackage = null",
    "localStorage.removeItem(STORAGE.simpleBlogPackage)",
    "renderBlogPackageResult(null)",
    "setNewsStatus",
  ]) {
    assert.ok(inputHandler.includes(token), `missing ${token}`);
  }
});

test("public UI renders separated copy-ready blocks for Naver, Google, and Threads", () => {
  for (const token of [
    "content-result-grid",
    "content-result-block",
    "threadsPost.copyText",
    "googleArticle.copyText",
    "blogPost.copyText",
    "copyThreadsButton",
    "copyGoogleButton",
    "copyBlogPostButton",
    "copySourceGuideButton",
    "blog-copy-preview",
    "source-capture-panel",
    "sourceCaptureGuide",
    "renderSourceCaptureGuide",
    "copy-success",
    "copy-failed",
  ]) {
    assert.ok(script.includes(token), `missing ${token}`);
  }

  assert.match(styles, /grid-template-rows:\s*auto minmax\(0,\s*1fr\) auto/);
  assert.match(styles, /\.content-result-block \.blog-copy-preview/);
  assert.match(styles, /\.source-capture-panel/);
  assert.match(styles, /\.news-hero h2/);
});

test("public UI has a clipboard fallback when browser clipboard permission fails", () => {
  assert.match(script, /async function copyTextWithFallback/);
  assert.match(script, /navigator\.clipboard\?\.writeText/);
  assert.match(script, /catch\s*\(/);
  assert.match(script, /document\.execCommand\("copy"\)/);
  assert.match(script, /button\.classList\.add\("copy-success"\)/);
});

test("public UI keeps safety copy and social share metadata", () => {
  assert.match(index, /AI가 초안을 생성하므로/);
  assert.match(index, /콘텐츠 주제/);
  assert.match(index, /property="og:title"/);
  assert.match(index, /property="og:description"/);
  assert.match(index, /property="og:image"/);
  assert.match(index, /name="twitter:card"/);
  assert.match(index, /summary_large_image/);
  assert.match(index, /og-image\.png/);
  assert.equal(ogImageExists, true);
});

test("advanced tools stay collapsed behind the simple public app", () => {
  assert.match(index, /<details id="advancedTools"/);
  assert.match(index, /id="contentMode"/);
  assert.match(index, /id="savedLibrary"/);
  assert.match(index, /id="voiceSamples"/);
});
