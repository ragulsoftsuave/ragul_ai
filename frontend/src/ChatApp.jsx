import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

const generateResponse = async (userInput) => {
  const res = await fetch("http://localhost:5000/api/gemini/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message: userInput }),
  });
  const data = await res.json();
  return data.text;
};
const sessionId = crypto.randomUUID();

const ChatApp = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { sender: "user", text: input };
    setMessages((msgs) => [...msgs, userMsg]);
    setLoading(true);
    try {
      const aiText = await generateResponse(input);
      setMessages((msgs) => [...msgs, { sender: "ai", text: aiText }]);
    } catch (err) {
      setMessages((msgs) => [...msgs, { sender: "ai", text: "Error: Unable to get response." }]);
    }
    setLoading(false);
    setInput("");
  };

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", border: "1px solid #ddd", borderRadius: 8, boxShadow: "0 2px 8px #eee", background: "#fafafa" }}>
      <div style={{ padding: 16, height: 400, overflowY: "auto" }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ textAlign: msg.sender === "user" ? "right" : "left", margin: "8px 0" }}>
            <span style={{
              display: "inline-block",
              padding: "10px 16px",
              borderRadius: 20,
              background: msg.sender === "user" ? "#0078d4" : "#e5e5ea",
              color: msg.sender === "user" ? "#fff" : "#333",
              maxWidth: "80%",
              wordBreak: "break-word"
            }}>
              {msg.sender === "ai" ? (
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              ) : (
                msg.text
              )}
            </span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} style={{ display: "flex", borderTop: "1px solid #eee", padding: 12 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          style={{ flex: 1, padding: 10, borderRadius: 20, border: "1px solid #ccc", outline: "none" }}
          disabled={loading}
        />
        <button
          type="submit"
          style={{ marginLeft: 8, padding: "0 20px", borderRadius: 20, border: "none", background: "#0078d4", color: "#fff", fontWeight: "bold" }}
          disabled={loading}
        >
          {loading ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
};

export default ChatApp;
