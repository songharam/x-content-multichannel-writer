import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const projectRoot = path.resolve(import.meta.dirname, "..", "..");
const serverPath = path.join(projectRoot, "server.js");

test("server loads local .env without starting the HTTP listener on import", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-env-"));
  fs.writeFileSync(
    path.join(tempDir, ".env"),
    [
      "OPENAI_API_KEY=openai-test-local-key",
      "OPENAI_MODEL=gpt-5-mini",
      "PORT=5987",
      "",
    ].join("\n"),
  );

  const script = [
    `process.chdir(${JSON.stringify(tempDir)});`,
    "delete process.env.OPENAI_API_KEY;",
    "delete process.env.OPENAI_MODEL;",
    "delete process.env.PORT;",
    `const server = require(${JSON.stringify(serverPath)});`,
    "server.loadEnvFile(process.cwd());",
    "console.log(JSON.stringify(server.getConfig()));",
  ].join("\n");

  const result = spawnSync(process.execPath, ["-e", script], {
    encoding: "utf8",
    timeout: 2000,
  });

  assert.equal(result.status, 0, result.stderr || result.stdout);

  const config = JSON.parse(result.stdout.trim());
  assert.equal(config.openaiApiKey, "openai-test-local-key");
  assert.equal(config.model, "gpt-5-mini");
  assert.equal(config.port, 5987);
});
