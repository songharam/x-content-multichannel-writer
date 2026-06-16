import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const index = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const script = fs.readFileSync(new URL("../../script.js", import.meta.url), "utf8");
const ogImageExists = fs.existsSync(new URL("../../og-image.png", import.meta.url));
const publicDashboard = index.slice(index.indexOf('id="newsDashboard"'), index.indexOf('<details id="advancedTools"'));

test("public UI is a simple one-topic to three-channel writing app", () => {
  for (const id of [
    "newsDashboard",
    "seedTopicInput",
    "generateBlogPackageButton",
    "blogPackageResult",
    "copyThreadsButton",
    "copyGoogleButton",
    "copyBlogPostButton",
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
    "X 글 주제 하나로",
    "Threads",
    "구글 검색용",
    "블로그용",
    "하루 3번",
    "3개 글 생성",
    "Threads 복사",
    "구글 글 복사",
    "블로그 원고 복사",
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

test("public UI script uses one seed text and the blog-package API for all three outputs", () => {
  for (const token of [
    "const seedTopicInput",
    "function generateContentExpansionPackage(",
    "function renderContentExpansionResult(",
    "function renderUsageStatus(",
    "function getSimpleClientId(",
    "copyThreadsPost",
    "copyGoogleArticle",
    "copyBlogPost",
    "copySimpleBlogPackage",
    "seedText",
    "contentType",
    "x-content-expansion",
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

test("public UI renders separated copy-ready blocks for Threads, Google, and blog", () => {
  for (const token of [
    "content-result-grid",
    "content-result-block",
    "threadsPost.copyText",
    "googleArticle.copyText",
    "blogPost.copyText",
    "copyThreadsButton",
    "copyGoogleButton",
    "copyBlogPostButton",
    "blog-copy-preview",
    "copy-success",
    "copy-failed",
  ]) {
    assert.ok(script.includes(token), `missing ${token}`);
  }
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
  assert.match(index, /X 글 주제/);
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
