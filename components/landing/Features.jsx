// components/landing/Features.jsx
"use client";

const features = [
  {
    icon: "🎥", title: "Native WebRTC", color: "#00d4ff",
    desc: "Peer-to-peer video & audio with zero server relay. Crystal clear quality with minimal latency.",
  },
  {
    icon: "🔐", title: "Secure Rooms", color: "#6366f1",
    desc: "Every room has a unique ID and optional password. Only invited people can join.",
  },
  {
    icon: "🖥️", title: "Screen Sharing", color: "#10b981",
    desc: "Share your entire screen or a specific window with one click. Perfect for presentations.",
  },
  {
    icon: "💬", title: "Live Chat", color: "#f59e0b",
    desc: "Real-time in-meeting chat with message history. Never miss important links or notes.",
  },
  {
    icon: "📅", title: "Smart Scheduler", color: "#00d4ff",
    desc: "Schedule meetings in advance. Automatically send email invites to all participants.",
  },
  {
    icon: "🤖", title: "AI Meeting Summary", color: "#6366f1",
    desc: "Whisper transcribes your meeting. Groq AI generates key points and action items.",
  },
];

export default function Features() {
  return (
    <section
      style={{
        position: "relative", zIndex: 10,
        padding: "80px 48px",
        maxWidth: 1100, margin: "0 auto",
      }}
    >
      {/* Heading */}
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(28px, 4vw, 42px)",
          fontWeight: 700, textAlign: "center", marginBottom: 12,
        }}
      >
        Everything you need
      </h2>
      <p
        style={{
          color: "var(--text-secondary)", textAlign: "center",
          marginBottom: 56, fontSize: 15,
        }}
      >
        Built with modern web technologies for the best experience
      </p>

      {/* Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 20,
        }}
      >
        {features.map((feature, i) => (
          <div
            key={feature.title}
            className="card animate-fadeIn"
            style={{ animationDelay: `${i * 100}ms`, opacity: 0 }}
          >
            <div
              style={{
                width: 44, height: 44, borderRadius: 10,
                background: `${feature.color}15`,
                border: `1px solid ${feature.color}30`,
                display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 22, marginBottom: 16,
              }}
            >
              {feature.icon}
            </div>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 16, fontWeight: 700,
                marginBottom: 8, color: "white",
              }}
            >
              {feature.title}
            </h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>
              {feature.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}