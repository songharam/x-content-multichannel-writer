import fs from "node:fs";
import path from "node:path";
import { buildNaverBlogItemTemplate } from "./blog-workflow.mjs";

const root = path.resolve(import.meta.dirname, "..");

const types = {
  "threads-draft": {
    dir: "outputs/threads-drafts",
    title: "Threads Draft",
    template: (title) => `# ${title}

## Source


## Draft

\`\`\`text

\`\`\`

## Notes

- Hook:
- Topic:
- Format:
- Risk:
`,
  },
  sponsor: {
    dir: "outputs/sponsor-drafts",
    title: "Sponsor Draft",
    template: (title) => `# ${title}

## Campaign

- Brand:
- Agency:
- Contact:
- Amount:
- Format:
- Post date:
- Pin period:
- Payment status:

## Required Checks

- [ ] business/agency verified
- [ ] guide received
- [ ] required wording checked
- [ ] ad disclosure checked
- [ ] draft approved
- [ ] payment terms confirmed
- [ ] final user confirmation before posting

## Draft

\`\`\`text
#광고

\`\`\`

## Final Link


## Result Notes

`,
  },
  shorts: {
    dir: "outputs/shorts-scripts",
    title: "Shorts Script",
    template: (title) => `# ${title}

## Topic


## 15s Script

\`\`\`text

\`\`\`

## 30s Script

\`\`\`text

\`\`\`

## Flow/Veo Prompt

\`\`\`text
Create a 9:16 realistic vertical short video.

Scene:

Action:

Camera:

Korean dialogue:
""

Meaning in English:
""

Important:
- Speak Korean only
- Do not translate the Korean line
- Do not paraphrase
- No random English text
\`\`\`

## Captions

`,
  },
  research: {
    dir: "outputs/research-briefs",
    title: "Research Brief",
    template: (title) => `# ${title}

## Sources

- 

## Verified Facts

- 

## Why It Matters


## Caveats

- 

## Threads Angle


## Draft

\`\`\`text

\`\`\`
`,
  },
  "naver-blog": {
    dir: "outputs/naver-blog-drafts",
    title: "Naver Blog Draft",
    template: buildNaverBlogItemTemplate,
  },
};

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "untitled";
}

function today() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const [type, ...titleParts] = process.argv.slice(2);
const title = titleParts.join(" ").trim();

if (!type || !types[type] || !title) {
  console.error("Usage: node content-system/scripts/new-item.mjs <threads-draft|sponsor|shorts|research|naver-blog> <title>");
  process.exit(1);
}

const config = types[type];
const outDir = path.join(root, config.dir);
fs.mkdirSync(outDir, { recursive: true });

const fileName = `${today()}-${slugify(title)}.md`;
const filePath = path.join(outDir, fileName);

if (fs.existsSync(filePath)) {
  console.error(`Already exists: ${filePath}`);
  process.exit(1);
}

fs.writeFileSync(filePath, config.template(title), "utf8");
console.log(filePath);
