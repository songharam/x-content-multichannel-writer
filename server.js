const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const {
  createBlogPackageResult,
  createGenerateResult,
  createHealthResult,
  createImageAssetsResult,
  createNewsResult,
  createTopicIdeasResult,
  getConfig,
  loadEnvFile,
} = require("./lib/app-api");

const ROOT = __dirname;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (request.method === "GET" && url.pathname === "/api/health") {
      return sendResult(response, createHealthResult());
    }

    if (request.method === "POST" && url.pathname === "/api/generate") {
      return handleGenerate(request, response);
    }

    if (request.method === "POST" && url.pathname === "/api/news") {
      return handleNews(request, response);
    }

    if (request.method === "POST" && url.pathname === "/api/topics") {
      return handleTopics(request, response);
    }

    if (request.method === "POST" && url.pathname === "/api/blog-package") {
      return handleBlogPackage(request, response);
    }

    if (request.method === "POST" && url.pathname === "/api/generate-images") {
      return handleGenerateImages(request, response);
    }

    if (request.method !== "GET") {
      return sendText(response, 405, "Method not allowed");
    }

    const filePath = resolveStaticPath(url.pathname);
    if (!filePath) {
      return sendText(response, 404, "Not found");
    }

    const ext = path.extname(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(filePath).pipe(response);
  } catch (error) {
    sendText(response, 500, error.message);
  }
});

async function handleGenerate(request, response) {
  const payload = await readJson(request);
  const result = await createGenerateResult(payload);
  sendResult(response, result);
}

async function handleNews(request, response) {
  const payload = await readJson(request);
  const result = await createNewsResult(payload);
  sendResult(response, result);
}

async function handleTopics(request, response) {
  const payload = await readJson(request);
  const result = await createTopicIdeasResult(payload);
  sendResult(response, result);
}

async function handleBlogPackage(request, response) {
  const payload = await readJson(request);
  const result = await createBlogPackageResult(payload);
  sendResult(response, result);
}

async function handleGenerateImages(request, response) {
  const payload = await readJson(request);
  const result = await createImageAssetsResult(payload);
  sendResult(response, result);
}

function resolveStaticPath(urlPath) {
  const safePath = urlPath === "/" ? "/index.html" : urlPath;
  const filePath = path.resolve(ROOT, `.${safePath}`);

  if (!filePath.startsWith(ROOT)) return null;
  if (!fs.existsSync(filePath)) return null;
  if (!fs.statSync(filePath).isFile()) return null;

  return filePath;
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let raw = "";

    request.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        request.destroy();
        reject(new Error("Request body too large"));
      }
    });

    request.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });

    request.on("error", reject);
  });
}

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

function sendResult(response, result) {
  response.writeHead(result.statusCode, result.headers);
  response.end(result.body);
}

function sendText(response, status, text) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(text);
}

if (require.main === module) {
  loadEnvFile(ROOT);
  const { port } = getConfig();

  server.listen(port, () => {
    console.log(`Naver Google Threads Writer running at http://localhost:${port}`);
  });
}

module.exports = {
  getConfig,
  loadEnvFile,
  server,
};
