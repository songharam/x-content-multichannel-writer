const { createHealthResult } = require("../../lib/app-api");

exports.handler = async () => createHealthResult();
