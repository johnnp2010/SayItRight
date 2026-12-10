const { handler } = require("../netlify/functions/unit5Debate");

module.exports = async (req, res) => {
  const body =
    typeof req.body === "string"
      ? req.body
      : req.body != null
        ? JSON.stringify(req.body)
        : "";
  const result = await handler({
    httpMethod: req.method,
    headers: req.headers || {},
    body,
  });
  const headers = (result && result.headers) || {};
  Object.keys(headers).forEach((k) => res.setHeader(k, headers[k]));
  res.status((result && result.statusCode) || 200).send((result && result.body) || "");
};
