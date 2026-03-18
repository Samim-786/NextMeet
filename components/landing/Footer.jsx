// components/landing/Footer.jsx
export default function Footer() {
  return (
    <footer
      style={{
        position: "relative", zIndex: 10,
        padding: "24px 48px",
        marginTop: 40,
        borderTop: "1px solid var(--border)",
        background: "rgba(255,255,255,0.02)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap", gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>⚡</span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700, fontSize: 15,
            }}
          >
            Nex<span className="gradient-text">Meet</span>
          </span>
        </div>

        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
          Built with ❤️ using Next.js, WebRTC & Socket.io
        </p>

        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
          © 2026 NexMeet. All rights reserved.
        </p>
      </div>
    </footer>
  );
}