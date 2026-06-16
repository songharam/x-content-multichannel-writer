import test from "node:test";
import assert from "node:assert/strict";
import {
  buildNaverBlogItemTemplate,
  imageFileNameForSourceIndex,
  planBlogPackage,
  resolveTrustedSources,
  slugifyTitle,
  trustedSourceSearchQueries,
} from "./blog-workflow.mjs";

test("slugifyTitle keeps Korean titles usable for folder names", () => {
  assert.equal(slugifyTitle("Manus AI 업무 자동화 후기!"), "manus-ai-업무-자동화-후기");
});

test("buildNaverBlogItemTemplate creates a publish-ready blog draft scaffold", () => {
  const template = buildNaverBlogItemTemplate("Manus AI 업무 자동화 후기");

  assert.match(template, /^# Manus AI 업무 자동화 후기/m);
  assert.match(template, /## 검색 의도/);
  assert.match(template, /## 공식 출처/);
  assert.match(template, /## 직접 경험 메모/);
  assert.match(template, /## 네이버 블로그 초안/);
  assert.match(template, /## 태그/);
  assert.match(template, /자동 발행 금지/);
});

test("planBlogPackage describes the required files for one Naver post package", () => {
  const planned = planBlogPackage({
    title: "Manus AI 업무 자동화 후기",
    date: "2026-05-29",
    sources: ["https://example.com/manus"],
  });

  assert.equal(planned.slug, "manus-ai-업무-자동화-후기");
  assert.equal(planned.folderName, "2026-05-29-manus-ai-업무-자동화-후기");
  assert.deepEqual(Object.keys(planned.files).sort(), [
    "checklist.md",
    "draft.md",
    "image-plan.md",
    "research.md",
    "sources.md",
  ]);
  assert.match(planned.files["sources.md"], /https:\/\/example.com\/manus/);
  assert.match(planned.files["research.md"], /신뢰 출처 조사/);
  assert.match(planned.files["image-plan.md"], /images\/01-official-home\.png/);
  assert.match(planned.files["draft.md"], /이미지 1 삽입/);
  assert.match(planned.files["draft.md"], /Q&A 검색 의도/);
  assert.match(planned.files["draft.md"], /최신 확인 날짜/);
  assert.match(planned.files["checklist.md"], /네이버 직접 발행/);
});

test("trustedSourceSearchQueries favors official and reliable sources", () => {
  const queries = trustedSourceSearchQueries("Manus AI 업무 자동화 후기");

  assert.ok(queries.includes("Manus AI 업무 자동화 후기 공식"));
  assert.ok(queries.includes("Manus AI 업무 자동화 후기 docs"));
  assert.ok(queries.includes("Manus AI 업무 자동화 후기 pricing"));
  assert.ok(queries.includes("Manus AI 업무 자동화 후기 github"));
  assert.ok(queries.includes("Manus AI 업무 자동화 후기 보도자료"));
});

test("resolveTrustedSources infers official sources for known AI tools", () => {
  assert.deepEqual(resolveTrustedSources("Manus AI 업무 자동화 후기", []), ["https://manus.im"]);
  assert.ok(resolveTrustedSources("네이버 메이트 월 30만원 받는 법", [])[0].includes("navercorp.com"));
  assert.deepEqual(resolveTrustedSources("사용자 지정 주제", ["https://example.com"]), ["https://example.com"]);
});

test("imageFileNameForSourceIndex maps official source captures to expected image names", () => {
  assert.equal(imageFileNameForSourceIndex(0), "01-official-home.png");
  assert.equal(imageFileNameForSourceIndex(1), "02-official-source.png");
});
