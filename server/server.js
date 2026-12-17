const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");
const { rateLimit } = require("express-rate-limit");
require("dotenv").config();

const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));

// Limit request body size
app.use(express.json({ limit: "10kb" }));

// AI request rate limit
const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please try again later."
  }
});

// Home route
app.get("/", (req, res) => {
  res.send("CampusMate Backend is Running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CampusMate Server Connected Successfully!"
  });
});

// AI Assistant API
app.post("/api/chat", chatLimiter, async (req, res) => {
  const { message } = req.body || {};

  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 2000
  ) {
    return res.status(400).json({
      error: "Please enter a valid message (maximum 2000 characters)."
    });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({
      error: "AI service is not configured yet."
    });
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const response = await client.responses.create({
      model: "gpt-6.2-sol",
      input: message.trim()
    });

    return res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("AI Error:", error.message);

    return res.status(500).json({
      error: "Unable to generate an AI response."
    });
  }
});

// Handle invalid JSON and other errors
app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      error: "Request is too large."
    });
  }

  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      error: "Invalid JSON request."
    });
  }

  console.error("Server Error:", err.message);

  return res.status(500).json({
    error: "Internal server error."
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CampusMate Server running on port ${PORT}`);
});