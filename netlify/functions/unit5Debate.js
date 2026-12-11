const crypto = require("node:crypto");

const PROJECT_ID = "english-5ebf8";
const ISSUER = `https://securetoken.google.com/${PROJECT_ID}`;
const CERT_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-2.5-flash-lite";
const modelUrl = (m) => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;
const ALLOWED_TOPICS = new Set([
  "I think human activities are destroying our planet!",
  "Climate change is not a serious problem.",
  "Cars and factories cause most of the pollution.",
  "We should stop using fossil fuels now.",
  "Planting more trees is the best way to fight global warming.",
  "Plastic bags should be completely banned in supermarkets.",
  "Students cannot do much to protect the environment.",
  "Using renewable energy is too expensive for developing countries.",
  "Riding bicycles or taking buses should replace motorbikes in big cities.",
  "Burning coal is still necessary for our electricity supply.",
  "People should eat less meat to reduce greenhouse gases.",
  "Schools should teach students how to recycle every week.",
]);

let certsCache = null;
let certsExpiresAt = 0;

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
    body: JSON.stringify(body),
  };
}

async function getFirebaseCerts() {
  if (certsCache && Date.now() < certsExpiresAt) return certsCache;
  const response = await fetch(CERT_URL, {
    signal: AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
  });
  if (!response.ok) throw new Error(`Firebase certificate lookup failed: HTTP ${response.status}`);
  const certs = await response.json();
  const maxAge =
    Number((response.headers.get("cache-control") || "").match(/max-age=(\d+)/i)?.[1]) || 300;
  certsCache = certs;
  certsExpiresAt = Date.now() + Math.min(maxAge, 21600) * 1000;
  return certsCache;
}

async function verifyFirebaseToken(token) {
  if (typeof token !== "string" || token.length > 12000) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  let header;
  let claims;
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch (error) {
    return null;
  }
  if (header.alg !== "RS256" || typeof header.kid !== "string") return null;

  const certs = await getFirebaseCerts();
  const cert = certs[header.kid];
  if (!cert) return null;
  const validSignature = crypto.verify(
    "RSA-SHA256",
    Buffer.from(`${parts[0]}.${parts[1]}`),
    cert,
    Buffer.from(parts[2], "base64url"),
  );
  const now = Math.floor(Date.now() / 1000);
  if (
    !validSignature ||
    claims.aud !== PROJECT_ID ||
    claims.iss !== ISSUER ||
    typeof claims.sub !== "string" ||
    !claims.sub ||
    !Number.isFinite(claims.exp) ||
    claims.exp <= now ||
    !Number.isFinite(claims.iat) ||
    claims.iat > now + 60 ||
    !Number.isFinite(claims.auth_time) ||
    claims.auth_time > now + 60
  ) {
    return null;
  }
  const provider = claims.firebase && claims.firebase.sign_in_provider;
  if (!["google.com", "facebook.com"].includes(provider)) return null;
  return claims;
}

function validateConversation(data) {
  if (!data || typeof data !== "object") return "Invalid request body.";
  if (typeof data.message !== "string" || !data.message.trim() || data.message.length > 300) {
    return "Message must be between 1 and 300 characters.";
  }
  if (!ALLOWED_TOPICS.has(data.topic)) return "The debate topic is invalid.";
  if (!Array.isArray(data.history) || data.history.length > 10)
    return "Conversation history is invalid.";
  for (const entry of data.history) {
    if (
      !entry ||
      !["user", "model"].includes(entry.role) ||
      typeof entry.text !== "string" ||
      entry.text.length > 500
    ) {
      return "A conversation message is invalid.";
    }
  }
  return null;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { code: "method-not-allowed", error: "Use POST." });
  }

  try {
    const headers = event.headers || {};
    const authorization = headers.authorization || headers.Authorization || "";
    const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
    if (token) {
      const claims = await verifyFirebaseToken(token);
      if (!claims) {
        return jsonResponse(401, {
          code: "unauthenticated",
          error: "Sign in with Google or Facebook and try again.",
        });
      }
    }

    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || "", "base64").toString("utf8")
      : event.body || "";
    if (Buffer.byteLength(rawBody, "utf8") > 12000) {
      return jsonResponse(413, {
        code: "request-too-large",
        error: "The conversation is too large.",
      });
    }

    let data;
    try {
      data = JSON.parse(rawBody);
    } catch (error) {
      return jsonResponse(400, { code: "invalid-json", error: "Request body must be valid JSON." });
    }
    const validationError = validateConversation(data);
    if (validationError) {
      return jsonResponse(400, { code: "invalid-argument", error: validationError });
    }
    if (!process.env.GEMINI_API_KEY) {
      return jsonResponse(503, {
        code: "api-key-missing",
        error: "Gemini is not configured on this site.",
      });
    }

    const contents = data.history.map((entry) => ({
      role: entry.role,
      parts: [{ text: entry.text }],
    }));
    contents.push({ role: "user", parts: [{ text: data.message.trim() }] });

    const requestBody = JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text: `You are a friendly English conversation partner for a Vietnamese high-school learner in a climate-change mini-debate. The debate topic is: "${data.topic}". Reply in English using simple A2-B1 vocabulary, in 1-3 short sentences. Respond directly to the learner's latest point, keep the discussion on topic, and ask at most one natural follow-up question. Be respectful if you disagree. Do not score pronunciation; the learning app handles that separately.`,
          },
        ],
      },
      contents,
      generationConfig: { maxOutputTokens: 160 },
    });

    const callModel = async (model) => {
      const res = await fetch(modelUrl(model), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined,
        body: requestBody,
      });
      const json = await res.json();
      return { res, json };
    };

    let { res: geminiResponse, json: result } = await callModel(GEMINI_MODEL);
    if (!geminiResponse.ok && GEMINI_MODEL !== FALLBACK_MODEL && (geminiResponse.status === 400 || geminiResponse.status === 404)) {
      ({ res: geminiResponse, json: result } = await callModel(FALLBACK_MODEL));
    }
    if (!geminiResponse.ok) {
      console.error(
        "Gemini API error",
        geminiResponse.status,
        JSON.stringify(result).slice(0, 1000),
      );
      return jsonResponse(502, {
        code: "gemini-api-error",
        error: "Gemini API rejected the request.",
      });
    }
    const reply = result.candidates
      ?.flatMap((candidate) => candidate.content?.parts || [])
      .map((part) => part.text || "")
      .join("")
      .trim();
    if (!reply) {
      console.error("Gemini returned no text candidate:", JSON.stringify(result).slice(0, 1000));
      return jsonResponse(502, { code: "gemini-empty", error: "Gemini returned no text." });
    }
    return jsonResponse(200, { reply });
  } catch (error) {
    console.error("unit5Debate failed:", error);
    if (error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return jsonResponse(504, {
        code: "timeout",
        error: "Gemini response timed out.",
      });
    }
    return jsonResponse(500, {
      code: "server-error",
      error: "The debate service failed unexpectedly.",
    });
  }
};
