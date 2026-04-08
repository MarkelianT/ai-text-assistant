import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === "production";
const openAiApiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || "gpt-5";
const allowedActions = new Set(["summarize", "rewrite", "explain", "ideas"]);
const rateLimitWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000;
const rateLimitMaxRequests = Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 20;
const rateLimitStore = new Map();

const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
];
const allowedOrigins = (
  process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",")
    : defaultAllowedOrigins
)
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS."));
    },
    methods: ["POST"],
  })
);
app.use(express.json({ limit: "50kb" }));

const client = new OpenAI({
  apiKey: openAiApiKey,
});

function buildPrompt(action, text) {
  switch (action) {
    case "summarize":
      return `Summarize this text clearly and shortly:\n\n${text}`;
    case "rewrite":
      return `Rewrite this text to sound more polished and professional:\n\n${text}`;
    case "explain":
      return `Explain this text in simple words:\n\n${text}`;
    case "ideas":
      return `Generate helpful ideas based on this text:\n\n${text}`;
    default:
      return `Help with this text:\n\n${text}`;
  }
}

function getClientKey(req) {
  const forwardedForHeader = req.headers["x-forwarded-for"];
  const forwardedIp =
    typeof forwardedForHeader === "string"
      ? forwardedForHeader.split(",")[0].trim()
      : null;
  return forwardedIp || req.ip || "unknown";
}

function checkRateLimit(req, res, next) {
  if (rateLimitMaxRequests <= 0) {
    return next();
  }

  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now - record.windowStart > rateLimitWindowMs * 2) {
      rateLimitStore.delete(key);
    }
  }

  const clientKey = getClientKey(req);
  const currentRecord = rateLimitStore.get(clientKey) || {
    count: 0,
    windowStart: now,
  };

  if (now - currentRecord.windowStart >= rateLimitWindowMs) {
    currentRecord.count = 0;
    currentRecord.windowStart = now;
  }

  currentRecord.count += 1;
  rateLimitStore.set(clientKey, currentRecord);

  if (currentRecord.count > rateLimitMaxRequests) {
    return res.status(429).json({
      error: "Too many requests. Please wait a moment and try again.",
    });
  }

  return next();
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "ai-text-assistant-backend",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "ai-text-assistant-backend",
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) => {
  res.json({
    message: "AI Text Assistant backend is running.",
    health: "/api/health",
  });
});

app.post("/api/assist", checkRateLimit, async (req, res) => {
  try {
    const { text, action } = req.body;

    if (!text || !action) {
      return res.status(400).json({ error: "Text and action are required." });
    }

    if (!openAiApiKey || openAiApiKey === "your_api_key_here") {
      return res.status(500).json({
        error: "Server is missing a valid OPENAI_API_KEY.",
      });
    }

    if (typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ error: "Text must be a non-empty string." });
    }
    if (typeof action !== "string" || !allowedActions.has(action)) {
      return res.status(400).json({
        error:
          "Invalid action. Allowed actions are: summarize, rewrite, explain, ideas.",
      });
    }
    if (text.length > 8000) {
      return res
        .status(400)
        .json({ error: "Text is too long (max 8000 characters)." });
    }

    const prompt = buildPrompt(action, text);

    const response = await client.responses.create({
      model,
      input: prompt,
    });

    res.json({
      result: response.output_text,
    });
  } catch (error) {
    console.error("OpenAI error:", error);
    const status = error?.status || 500;
    const message =
      error?.message || "Something went wrong while generating the response.";
    res.status(status).json({
      error:
        status === 401
          ? "Invalid OpenAI API key."
          : isProduction
          ? "Request failed. Please try again."
          : message,
    });
  }
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
