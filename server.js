require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const OpenAI = require("openai");
const path = require("path");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "40kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/", rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false }));

app.get("/api/health", (_req, res) => {
  res.json({ name: "Washington", status: "online", aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "Washington needs an API key. Add OPENAI_API_KEY to your .env file, then restart the server." });
    }
    const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 4000) {
      return res.status(400).json({ error: "Please send a message between 1 and 4,000 characters." });
    }
    const history = Array.isArray(req.body.history) ? req.body.history.slice(-10) : [];
    const safeHistory = history
      .filter(item => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
      .map(item => ({ role: item.role, content: item.content.slice(0, 4000) }));

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: "You are WASHINGTON, a capable, calm, witty personal AI assistant inspired by futuristic movie assistants. Address the user respectfully. Be clear, practical, and honest about your capabilities. Never claim to have performed an action outside this chat. Ask before any consequential action. Do not reveal secrets or request passwords or API keys."
        },
        ...safeHistory,
        { role: "user", content: message }
      ],
      temperature: 0.7
    });
    res.json({ reply: response.choices[0]?.message?.content || "I couldn't form a response. Please try again." });
  } catch (error) {
    console.error("Washington API error:", error.message);
    res.status(500).json({ error: "Washington hit a problem while thinking. Check the server configuration and try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(port, () => console.log(`Washington is listening on http://localhost:${port}`));
