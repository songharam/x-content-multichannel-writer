import path from "node:path";
import { createBlogPackage } from "./blog-workflow.mjs";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const sources = [];
const titleParts = [];
let date;
let capture = false;

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];

  if (arg === "--source") {
    const next = args[index + 1];
    if (!next) {
      console.error("Missing value after --source");
      process.exit(1);
    }
    sources.push(next);
    index += 1;
    continue;
  }

  if (arg === "--date") {
    const next = args[index + 1];
    if (!next) {
      console.error("Missing value after --date");
      process.exit(1);
    }
    date = next;
    index += 1;
    continue;
  }

  if (arg === "--capture") {
    capture = true;
    continue;
  }

  if (arg.startsWith("--source=")) {
    sources.push(arg.slice("--source=".length));
    continue;
  }

  if (arg.startsWith("--date=")) {
    date = arg.slice("--date=".length);
    continue;
  }

  titleParts.push(arg);
}

const title = titleParts.join(" ").trim();

if (!title) {
  console.error("Usage: node content-system/scripts/new-blog-pack.mjs <title> [--source <url>] [--date YYYY-MM-DD] [--capture]");
  process.exit(1);
}

try {
  const created = createBlogPackage({ root, title, sources, date, capture });
  console.log(created.outDir);
  if (created.captureResult) {
    for (const item of created.captureResult.captured) {
      console.log(`captured ${item.fileName} from ${item.source}`);
    }
    for (const item of created.captureResult.skipped) {
      console.log(`manual ${item}`);
    }
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
