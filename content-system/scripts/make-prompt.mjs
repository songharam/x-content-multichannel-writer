import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const promptDir = path.join(root, "prompts");
const docsDir = path.join(root, "docs");

const workflows = {
  "daily-threads-research": {
    prompt: "daily-threads-research.md",
    docs: ["tone-guide.md", "threads-content-pillars.md", "safety-rules.md"],
  },
  "threads-draft-transform": {
    prompt: "threads-draft-transform.md",
    docs: ["tone-guide.md", "threads-content-pillars.md"],
  },
  "sponsor-draft": {
    prompt: "sponsor-draft.md",
    docs: ["tone-guide.md", "sponsor-rates.md", "sponsor-reply-templates.md", "safety-rules.md"],
  },
  "shorts-package": {
    prompt: "shorts-package.md",
    docs: ["shorts-workflow.md", "tone-guide.md"],
  },
  "weekly-threads-review": {
    prompt: "weekly-threads-review.md",
    docs: ["weekly-threads-review.md", "threads-content-pillars.md"],
  },
  "naver-blog": {
    prompt: "naver-blog.md",
    docs: ["tone-guide.md", "threads-content-pillars.md", "naver-blog-workflow.md", "naver-blog-safety.md", "safety-rules.md"],
  },
};

const [workflow, inputPath] = process.argv.slice(2);

if (!workflow || !workflows[workflow]) {
  console.error(`Usage: node content-system/scripts/make-prompt.mjs <${Object.keys(workflows).join("|")}> [input-file]`);
  process.exit(1);
}

const config = workflows[workflow];
const parts = [];

parts.push("# Content System Task\n");
parts.push("Use content-system/AGENTS.md as the operating rulebook.\n");

parts.push("## Relevant Docs\n");
for (const doc of config.docs) {
  const docPath = path.join(docsDir, doc);
  parts.push(`### ${doc}\n`);
  parts.push(fs.readFileSync(docPath, "utf8").trim());
  parts.push("\n");
}

parts.push("## Prompt\n");
parts.push(fs.readFileSync(path.join(promptDir, config.prompt), "utf8").trim());
parts.push("\n");

if (inputPath) {
  const resolved = path.resolve(inputPath);
  parts.push("## Input\n");
  parts.push(fs.readFileSync(resolved, "utf8").trim());
  parts.push("\n");
}

console.log(parts.join("\n"));
