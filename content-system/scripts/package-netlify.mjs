import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const projectRoot = path.resolve(import.meta.dirname, "..", "..");
const archiveName = "netlify-deploy-package.zip";
const archivePath = path.join(projectRoot, archiveName);

const requiredEntries = [
  "index.html",
  "script.js",
  "styles.css",
  "og-image.png",
  "netlify.toml",
  "lib/app-api.js",
  "netlify/functions/health.js",
  "netlify/functions/generate.js",
  "netlify/functions/news.js",
  "netlify/functions/topics.js",
  "netlify/functions/blog-package.js",
  "netlify/functions/generate-images.js",
];

const forbiddenPatterns = [
  /^\.env$/,
  /^\.env\./,
  /\/\.env$/,
  /\/\.env\./,
];

function fail(message) {
  console.error(message);
  process.exit(1);
}

for (const entry of requiredEntries) {
  if (!fs.existsSync(path.join(projectRoot, entry))) {
    fail(`Missing required deploy entry: ${entry}`);
  }
}

if (fs.existsSync(archivePath)) {
  fs.rmSync(archivePath);
}

const archiveResult = spawnSync("tar", ["-a", "-cf", archiveName, ...requiredEntries], {
  cwd: projectRoot,
  encoding: "utf8",
});

if (archiveResult.status !== 0) {
  fail(archiveResult.stderr || archiveResult.stdout || "Failed to create Netlify ZIP with tar.");
}

const listResult = spawnSync("tar", ["-tf", archiveName], {
  cwd: projectRoot,
  encoding: "utf8",
});

if (listResult.status !== 0) {
  fail(listResult.stderr || listResult.stdout || "Failed to inspect Netlify ZIP.");
}

const zipEntries = listResult.stdout
  .split(/\r?\n/)
  .map((entry) => entry.replace(/\\/g, "/").replace(/^\.\//, "").trim())
  .filter(Boolean);

for (const entry of requiredEntries) {
  if (!zipEntries.includes(entry)) {
    fail(`Deploy ZIP is missing required entry: ${entry}`);
  }
}

const forbiddenEntry = zipEntries.find((entry) => forbiddenPatterns.some((pattern) => pattern.test(entry)));
if (forbiddenEntry) {
  fail(`Deploy ZIP must not include env files: ${forbiddenEntry}`);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      archive: archiveName,
      entries: zipEntries.length,
      requiredEntries,
      envFilesExcluded: true,
    },
    null,
    2,
  ),
);
