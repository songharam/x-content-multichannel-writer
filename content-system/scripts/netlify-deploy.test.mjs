import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { test } from "node:test";

const projectRoot = path.resolve(import.meta.dirname, "..", "..");
const require = createRequire(import.meta.url);
const { createGenerateResult } = require(path.join(projectRoot, "lib/app-api.js"));

test("Netlify config keeps /api routes working through functions", () => {
  const configPath = path.join(projectRoot, "netlify.toml");
  const config = fs.readFileSync(configPath, "utf8");

  assert.match(config, /functions\s*=\s*"netlify\/functions"/);
  assert.match(config, /from\s*=\s*"\/api\/health"[\s\S]*to\s*=\s*"\/\.netlify\/functions\/health"/);
  assert.match(config, /from\s*=\s*"\/api\/generate"[\s\S]*to\s*=\s*"\/\.netlify\/functions\/generate"/);
  assert.match(config, /from\s*=\s*"\/api\/news"[\s\S]*to\s*=\s*"\/\.netlify\/functions\/news"/);
  assert.match(config, /from\s*=\s*"\/api\/blog-package"[\s\S]*to\s*=\s*"\/\.netlify\/functions\/blog-package"/);
  assert.match(config, /from\s*=\s*"\/api\/generate-images"[\s\S]*to\s*=\s*"\/\.netlify\/functions\/generate-images"/);
});

test("Netlify deploy package can be generated with one npm command and excludes env files", () => {
  const packageJson = JSON.parse(fs.readFileSync(path.join(projectRoot, "package.json"), "utf8"));
  const scriptPath = path.join(projectRoot, "content-system/scripts/package-netlify.mjs");

  assert.equal(packageJson.scripts["package:netlify"], "node content-system/scripts/package-netlify.mjs");
  assert.equal(fs.existsSync(scriptPath), true);

  const script = fs.readFileSync(scriptPath, "utf8");
  for (const requiredEntry of [
    "index.html",
    "script.js",
    "styles.css",
    "lib/app-api.js",
    "netlify/functions/health.js",
    "netlify/functions/news.js",
    "netlify/functions/blog-package.js",
    "netlify/functions/generate-images.js",
    "netlify.toml",
  ]) {
    assert.match(script, new RegExp(requiredEntry.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  assert.match(script, /\.env/);
  assert.match(script, /netlify-deploy-package\.zip/);
});

test("Netlify image generation function keeps image API calls server-side", () => {
  const functionPath = path.join(projectRoot, "netlify/functions/generate-images.js");
  assert.equal(fs.existsSync(functionPath), true);

  const script = fs.readFileSync(functionPath, "utf8");
  assert.match(script, /createImageAssetsResult/);
  assert.doesNotMatch(script, /OPENAI_API_KEY.*body|body.*OPENAI_API_KEY/);
});

test("Netlify health function reports readiness without exposing the key", () => {
  const script = [
    "process.env.OPENAI_API_KEY = 'openai-test-netlify-key';",
    "process.env.OPENAI_MODEL = 'gpt-5-mini';",
    `const { handler } = require(${JSON.stringify(path.join(projectRoot, "netlify/functions/health.js"))});`,
    "handler({ httpMethod: 'GET' }).then((response) => console.log(JSON.stringify(response)));",
  ].join("\n");

  const result = spawnSync(process.execPath, ["-e", script], {
    encoding: "utf8",
    timeout: 2000,
  });

  assert.equal(result.status, 0, result.stderr || result.stdout);

  const response = JSON.parse(result.stdout.trim());
  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.ready, true);
  assert.equal(body.model, "gpt-5-mini");
  assert.equal(response.body.includes("openai-test-netlify-key"), false);
});

test("Netlify generate function rejects empty prompts before calling OpenAI", () => {
  const script = [
    "process.env.OPENAI_API_KEY = 'openai-test-netlify-key';",
    `const { handler } = require(${JSON.stringify(path.join(projectRoot, "netlify/functions/generate.js"))});`,
    "handler({ httpMethod: 'POST', body: '{}' }).then((response) => console.log(JSON.stringify(response)));",
  ].join("\n");

  const result = spawnSync(process.execPath, ["-e", script], {
    encoding: "utf8",
    timeout: 2000,
  });

  assert.equal(result.status, 0, result.stderr || result.stdout);

  const response = JSON.parse(result.stdout.trim());
  assert.equal(response.statusCode, 400);
  assert.equal(response.body, "Prompt is required");
});

test("generate API refuses OpenAI calls when the public admin code is missing", async () => {
  let fetchCalled = false;

  const response = await createGenerateResult(
    { prompt: "write one post" },
    {
      config: {
        model: "gpt-5-mini",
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

test("generate API allows OpenAI calls when the public admin code matches", async () => {
  let fetchCalled = false;

  const response = await createGenerateResult(
    { prompt: "write one post", accessCode: "owner-only" },
    {
      config: {
        model: "gpt-5-mini",
        openaiApiKey: "openai-test-key",
        contentAdminCode: "owner-only",
      },
      fetchImpl: async () => {
        fetchCalled = true;
        return new Response(JSON.stringify({ output_text: '[{"topic":"AI","hook":"테스트","angle":"검증","text":"테스트 글입니다"}]' }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  );

  assert.equal(response.statusCode, 200);
  assert.equal(fetchCalled, true);

  const body = JSON.parse(response.body);
  assert.equal(body.posts.length, 1);
  assert.equal(body.model, "gpt-5-mini");
});
