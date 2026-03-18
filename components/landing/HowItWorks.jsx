// components/landing/HowItWorks.jsx
"use client";

const steps = [
  { step: "01", title: "Create Account", desc: "Sign up in seconds with your email" },
  { step: "02", title: "Start or Schedule", desc: "Instant meeting or schedule for later" },
  { step: "03", title: "Invite & Connect", desc: "Share room code. Join from any device" },
];

export default function HowItWorks() {
  return (
    <section
      style={{
        position: "relative", zIndex: 10,
        padding: "80px 48px",
        maxWidth: 800, margin: "0 auto",
        textAlign: "center",
      }}
    >
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(28px, 4vw, 42px)",
          fontWeight: 700, marginBottom: 12,
        }}
      >
        Start in seconds
      </h2>
      <p style={{ color: "var(--text-secondary)", marginBottom: 56, fontSize: 15 }}>
        No downloads. No plugins. Just your browser.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
        }}
      >
        {steps.map((item) => (
          <div key={item.step} className="card" style={{ textAlign: "center" }}>
            <div
              className="gradient-text"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 32, fontWeight: 800, marginBottom: 12,
              }}
            >
              {item.step}
            </div>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 16, fontWeight: 700, marginBottom: 8,
              }}
            >
              {item.title}
            </h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}