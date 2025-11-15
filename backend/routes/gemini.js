import express from "express";
import { GoogleGenAI } from "@google/genai";
import Database from "better-sqlite3";
// import { open } from "better-sqlite3"; // Removed as it's no longer needed

const router = express.Router();

// Initialize SQLite database
const db = new Database("./chat_sessions.db");
db.prepare(
  `CREATE TABLE IF NOT EXISTS sessions (
  sessionId TEXT,
  role TEXT,
  message TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
)`
).run();

// ... existing imports and setup ...

router.post("/generate", async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // ... existing validation and session initialization ...
    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }
    if (!message) {
      return res.status(400).json({ error: "Missing message" });
    }

    // Store user's message in DB
    db.prepare(
      "INSERT INTO sessions (sessionId, role, message) VALUES (?, ?, ?)"
    ).run(sessionId, "user", message);

    // Retrieve last 20 messages for this session
    const rows = db
      .prepare(
        "SELECT role, message FROM sessions WHERE sessionId = ? ORDER BY timestamp ASC LIMIT 20"
      )
      .all(sessionId);
    const chatHistory = rows.map((row) => ({
      role: row.role,
      parts: [{ text: row.message }],
    }));

    // System instruction
    const systemInstruction = `You are a friendly, concise, and structured assistant. 
      For every response, you must follow this format:
      1. Start with a greeting.
      2. Provide your main answer in a list format.
      3. End with a single, relevant follow-up question.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: chatHistory,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    const reply =
      response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Error: No response";

    // Store model’s reply in DB
    db.prepare(
      "INSERT INTO sessions (sessionId, role, message) VALUES (?, ?, ?)"
    ).run(sessionId, "model", reply);

    res.json({ text: reply });
  } catch (error) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ... export ...

export default router;
