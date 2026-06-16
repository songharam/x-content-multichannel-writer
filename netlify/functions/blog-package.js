const { createBlogPackageResult, textResult } = require("../../lib/app-api");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return textResult(405, "Method not allowed");
  }

  let payload = {};

  try {
    payload = event.body ? JSON.parse(event.body) : {};
  } catch {
    return textResult(400, "Invalid JSON");
  }

  return createBlogPackageResult(payload);
};
