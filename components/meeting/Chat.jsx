"use client";

import { useState, useEffect, useRef } from "react";

export default function Chat({ messages, onSendMessage, onClose }) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();

    const message = input.trim();
    if (!message) return;

    onSendMessage(message);
    setInput("");

    inputRef.current?.focus();
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getAvatarColor = (name) => {
    const colors = [
      "linear-gradient(135deg, #00d4ff, #6366f1)",
      "linear-gradient(135deg, #10b981, #00d4ff)",
      "linear-gradient(135deg, #6366f1, #ec4899)",
      "linear-gradient(135deg, #f59e0b, #ef4444)",
      "linear-gradient(135deg, #ec4899, #6366f1)",
    ];

    if (!name) return colors[0];

    const hash = name
      .split("")
      .reduce((a, c) => a + c.charCodeAt(0), 0);

    return colors[hash % colors.length];
  };

  return (
    <div
      style={{
        width: 300,
        height: "100%",
        background: "var(--bg-secondary)",
        borderLeft: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <span>💬</span>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>
            Meeting Chat
          </h3>
        </div>

        <button
          onClick={onClose}
          style={{
            border: "none",
            background: "transparent",
            fontSize: 18,
            cursor: "pointer",
          }}
        >
          ×
        </button>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {messages.map((msg, i) => {
          const isOwn = msg.isOwn;
          const showAvatar =
            i === 0 || messages[i - 1]?.userName !== msg.userName;

          return (
            <div
              key={msg.id || i}
              style={{
                display: "flex",
                flexDirection: isOwn ? "row-reverse" : "row",
                gap: 8,
              }}
            >
              {!isOwn && showAvatar && (
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: getAvatarColor(msg.userName),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {msg.userName?.charAt(0).toUpperCase()}
                </div>
              )}

              <div style={{ maxWidth: "75%" }}>
                <div
                  style={{
                    padding: "8px 12px",
                    borderRadius: isOwn
                      ? "14px 14px 4px 14px"
                      : "14px 14px 14px 4px",
                    background: isOwn
                      ? "var(--gradient-brand)"
                      : "rgba(255,255,255,0.06)",
                    border: isOwn
                      ? "none"
                      : "1px solid var(--border)",
                    fontSize: 13,
                    wordBreak: "break-word",
                    overflowWrap: "anywhere",
                  }}
                >
                  {msg.message}
                </div>

                <span
                  style={{
                    fontSize: 10,
                    color: "var(--text-muted)",
                  }}
                >
                  {formatTime(msg.timestamp)}
                </span>
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        style={{
          padding: 12,
          borderTop: "1px solid var(--border)",
        }}
      >
        <form
          onSubmit={handleSend}
          style={{
            display: "flex",
            gap: 8,
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            maxLength={500}
            style={{
              flex: 1,
              borderRadius: 10,
              padding: "9px 14px",
              border: "1px solid var(--border)",
              background: "rgba(255,255,255,0.04)",
              color: "white",
            }}
          />

          <button
            type="submit"
            disabled={!input.trim()}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              border: "none",
              cursor: input.trim() ? "pointer" : "not-allowed",
              background: input.trim()
                ? "var(--gradient-brand)"
                : "rgba(255,255,255,0.06)",
            }}
          >
            ↑
          </button>
        </form>
      </div>
    </div>
  );
}