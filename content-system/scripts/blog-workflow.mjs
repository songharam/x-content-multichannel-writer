import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export function slugifyTitle(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "untitled";
}

export function todayStamp(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function trustedSourceSearchQueries(title) {
  return [
    `${title} 공식`,
    `${title} official`,
    `${title} docs`,
    `${title} pricing`,
    `${title} github`,
    `${title} 보도자료`,
    `${title} site:naver.com`,
  ];
}

export function resolveTrustedSources(title, sources = []) {
  if (sources.length) return sources;

  const normalized = String(title).toLowerCase();
  const inferred = [];

  if (normalized.includes("manus")) inferred.push("https://manus.im");
  if (normalized.includes("chatgpt") || normalized.includes("openai")) inferred.push("https://openai.com");
  if (normalized.includes("codex")) inferred.push("https://developers.openai.com/codex");
  if (normalized.includes("claude")) inferred.push("https://www.anthropic.com/claude");
  if (normalized.includes("gemini")) inferred.push("https://ai.google.dev/gemini-api/docs");
  if (normalized.includes("grok")) inferred.push("https://grok.com");
  if (normalized.includes("네이버 메이트") || normalized.includes("naver mate")) {
    inferred.push("https://www.navercorp.com/media/pressReleasesDetail?seq=10034302");
  }

  return [...new Set(inferred)];
}

export function buildNaverBlogItemTemplate(title, { date = todayStamp(), sources = [] } = {}) {
  const sourceLines = sources.length
    ? sources.map((source) => `- ${source}`).join("\n")
    : "- [공식 출처 추가]";

  return `# ${title}

## 검색 의도

- 독자가 실제로 궁금해할 질문:
- 네이버 AI 브리핑에 인용될 만한 정보:
- 글에서 바로 해결해야 할 문제:
- Q&A 검색 의도:
  - ${title}은 무엇인가요?
  - ${title}은 실제 업무에 쓸만한가요?
  - ${title}의 장점과 한계는 무엇인가요?

## 핵심 키워드

- 메인 키워드:
- 보조 키워드:
- 피해야 할 과장 표현:
- 최신 확인 날짜: ${date}

## 공식 출처

${sourceLines}

## 직접 경험 메모

- [ ] 내가 직접 확인한 화면:
- [ ] 실제로 써본 기능:
- [ ] 좋았던 점:
- [ ] 불편했던 점:
- [ ] 돈/시간 관점에서 의미 있는 점:

## 캡처/이미지 계획

- [ ] 공식 사이트 첫 화면
- [ ] 기능/가격/문서 화면
- [ ] 직접 테스트한 화면
- [ ] 비교표 또는 요약표

## 네이버 블로그 초안

### 제목 후보

1. 
2. 
3. 

### 도입

[이미지 1 삽입]
파일: images/01-official-home.png
캡션: ${title} 공식 페이지 또는 대표 화면
alt: ${title} 공식 페이지 화면

### 본문 구조

1. 이 도구가 뭔지
2. 어떤 문제를 해결하는지
3. 직접 써보면 어디에 쓸 수 있는지
4. 장점과 한계
5. 누가 쓰면 좋은지

[이미지 2 삽입]
파일: images/02-feature-or-pricing.png
캡션: 핵심 기능, 가격, 문서 중 확인이 필요한 화면
alt: ${title} 핵심 기능 또는 가격 정보 화면

[이미지 3 삽입]
파일: images/03-direct-test.png
캡션: 직접 테스트하거나 사용자가 확인한 화면
alt: ${title} 직접 테스트 화면

### Q&A

Q. ${title}은 누구에게 맞나요?
A. [직접 경험 추가] 기준으로 실제 사용 범위를 적는다.

Q. 바로 자동화해도 되나요?
A. 자료 정리와 초안 생성에는 쓸 수 있지만 최종 검수는 사람이 해야 한다.

### 결론

최신 확인 날짜: ${date}

## 태그

AI, AI툴, 업무자동화, 생산성, 네이버메이트

## 발행 전 체크리스트

- [ ] 자동 발행 금지
- [ ] 사용자가 최종 수정 후 네이버에 직접 발행
- [ ] 출처 링크 확인
- [ ] 무단 이미지/후기 복붙 없음
- [ ] 직접 경험 문장 2개 이상 포함
- [ ] 과장 수익 표현 없음
`;
}

export function buildResearchFile(title, { date = todayStamp(), sources = [] } = {}) {
  const sourceLines = sources.length
    ? sources.map((source) => `- [ ] 확인 필요: ${source}`).join("\n")
    : "- [ ] 공식 홈페이지 또는 공식 문서 찾기";
  const queryLines = trustedSourceSearchQueries(title)
    .map((query) => `- ${query}`)
    .join("\n");

  return `# ${title} Research

## 신뢰 출처 조사

${sourceLines}

## 우선 검색 쿼리

${queryLines}

## 확인해야 할 사실

- [ ] 서비스/도구의 정확한 이름
- [ ] 공식 설명 기준 핵심 기능
- [ ] 가격, 제한, 제공 범위
- [ ] 최신 업데이트 또는 공지
- [ ] GitHub/문서/보도자료 등 검증 가능한 근거
- [ ] 사용자가 직접 확인한 경험과 공식자료가 충돌하지 않는지

## 네이버 AI 브리핑 대응 메모

- 독자가 바로 묻는 질문에 짧고 명확하게 답한다.
- 실제 경험과 공식 출처를 같은 문단에서 연결한다.
- 장점만 쓰지 말고 한계와 주의사항을 같이 쓴다.
- 날짜가 중요한 정보는 발행 직전 다시 확인한다.
- 최신 확인 날짜: ${date}

## 사용 금지

- 남의 블로그 후기 사칭
- 출처 없는 가격/수익 단정
- 자동 발행 또는 로그인 자동화
`;
}

export function buildImagePlanFile(title) {
  return `# ${title} Image Plan

## Images Folder

- \`images/01-official-home.png\`
- \`images/02-feature-or-pricing.png\`
- \`images/03-direct-test.png\`
- \`images/04-summary-table.png\`

## 이미지 삽입 위치

### 이미지 1 삽입

- 위치: 도입 바로 아래
- 파일: \`images/01-official-home.png\`
- 캡션: ${title} 공식 페이지 또는 대표 화면
- alt: ${title} 공식 페이지 화면
- 캡처 불가 시: 공식 URL을 sources.md에 남기고 수동 캡처 지시문 유지

### 이미지 2 삽입

- 위치: 핵심 기능/가격 설명 문단 아래
- 파일: \`images/02-feature-or-pricing.png\`
- 캡션: 핵심 기능, 가격, 문서 중 확인이 필요한 화면
- alt: ${title} 핵심 기능 또는 가격 정보 화면
- 캡처 불가 시: 수동 캡처 필요

### 이미지 3 삽입

- 위치: 직접 경험 메모 문단 아래
- 파일: \`images/03-direct-test.png\`
- 캡션: 사용자가 직접 테스트한 화면
- alt: ${title} 직접 테스트 화면
- 캡처 불가 시: 사용자가 직접 캡처 후 삽입

### 이미지 4 삽입

- 위치: 결론 전 요약 문단
- 파일: \`images/04-summary-table.png\`
- 캡션: 장점, 한계, 추천 대상을 정리한 표
- alt: ${title} 장점 한계 요약표

## 안전 기준

- 공식자료/직접 캡처/사용자 실제 경험 이미지만 사용한다.
- 남의 블로그 이미지, 유료 자료, 로그인 화면, 개인정보 화면은 사용하지 않는다.
- 이미지가 없으면 무리해서 채우지 말고 수동 캡처 지시문을 남긴다.
`;
}

export function findHeadlessBrowser() {
  const candidates = [
    process.env.BROWSER_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ].filter(Boolean);

  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

export function imageFileNameForSourceIndex(index) {
  if (index === 0) return "01-official-home.png";
  return `${String(index + 1).padStart(2, "0")}-official-source.png`;
}

export function captureSourceScreenshots({ imagesDir, sources = [], browserPath = findHeadlessBrowser() }) {
  if (!sources.length) {
    return {
      captured: [],
      skipped: ["공식 출처 URL이 없어 수동 캡처가 필요합니다."],
    };
  }

  if (!browserPath) {
    return {
      captured: [],
      skipped: ["Edge/Chrome headless 실행 파일을 찾지 못해 수동 캡처가 필요합니다."],
    };
  }

  const captured = [];
  const skipped = [];

  for (let index = 0; index < sources.length; index += 1) {
    const source = sources[index];
    const fileName = imageFileNameForSourceIndex(index);
    const outPath = path.join(imagesDir, fileName);

    try {
      execFileSync(
        browserPath,
        [
          "--headless=new",
          "--disable-gpu",
          "--hide-scrollbars",
          "--window-size=1365,900",
          `--screenshot=${outPath}`,
          source,
        ],
        { stdio: "ignore", timeout: 30_000 },
      );
      captured.push({ source, fileName });
    } catch {
      skipped.push(`${source} 캡처 실패. ${fileName} 위치에 수동 캡처 필요.`);
    }
  }

  return { captured, skipped };
}

export function buildSourcesFile(title, sources = []) {
  const sourceLines = sources.length
    ? sources.map((source) => `- ${source}`).join("\n")
    : "- ";

  return `# ${title} Sources

## Official Sources

${sourceLines}

## Capture Notes

- 공식자료/직접 캡처/사용자 실제 경험 중심으로 사용한다.
- 남의 블로그 후기나 이미지를 무단으로 가져오지 않는다.
- 로그인, 결제, 개인정보 화면은 캡처하지 않는다.
`;
}

export function buildChecklistFile(title) {
  return `# ${title} Checklist

## Research

- [ ] 공식 사이트 확인
- [ ] 공식 문서 또는 가격/기능 페이지 확인
- [ ] research.md의 신뢰 출처 조사 항목 확인
- [ ] 날짜가 중요한 정보는 발행일 기준으로 재확인
- [ ] 출처 URL을 sources.md에 저장

## Assets

- [ ] images 폴더에 사용할 캡처 저장
- [ ] image-plan.md의 이미지 삽입 위치 확인
- [ ] 캡처마다 출처/용도 메모
- [ ] 저작권 애매한 이미지는 제외

## Draft

- [ ] 제목 후보 3개 이상
- [ ] 네이버 검색 의도 반영
- [ ] Q&A 검색 의도 반영
- [ ] 직접 경험 문장 2개 이상
- [ ] 최신 확인 날짜 표시
- [ ] 장점과 한계 둘 다 포함
- [ ] 네이버 직접 발행 전 최종 확인

## Safety

- [ ] 자동 발행 없음
- [ ] 로그인 자동화 없음
- [ ] 남의 후기 사칭 없음
- [ ] 과장된 수익 보장 표현 없음
`;
}

export function planBlogPackage({ title, date = todayStamp(), sources = [] }) {
  const slug = slugifyTitle(title);
  const folderName = `${date}-${slug}`;
  const trustedSources = resolveTrustedSources(title, sources);

  return {
    slug,
    folderName,
    files: {
      "sources.md": buildSourcesFile(title, trustedSources),
      "research.md": buildResearchFile(title, { date, sources: trustedSources }),
      "image-plan.md": buildImagePlanFile(title),
      "draft.md": buildNaverBlogItemTemplate(title, { date, sources: trustedSources }),
      "checklist.md": buildChecklistFile(title),
    },
    sources: trustedSources,
  };
}

export function createBlogPackage({ root, title, date = todayStamp(), sources = [], capture = false }) {
  const planned = planBlogPackage({ title, date, sources });
  const outDir = path.join(root, "outputs", "naver-blog", planned.folderName);

  if (fs.existsSync(outDir)) {
    throw new Error(`Already exists: ${outDir}`);
  }

  fs.mkdirSync(path.join(outDir, "images"), { recursive: true });

  for (const [fileName, content] of Object.entries(planned.files)) {
    fs.writeFileSync(path.join(outDir, fileName), content, "utf8");
  }

  let captureResult = null;
  if (capture) {
    captureResult = captureSourceScreenshots({
      imagesDir: path.join(outDir, "images"),
      sources: planned.sources,
    });
  }

  return {
    ...planned,
    outDir,
    imagesDir: path.join(outDir, "images"),
    captureResult,
  };
}
