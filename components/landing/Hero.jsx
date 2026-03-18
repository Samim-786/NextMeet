// components/landing/Hero.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function Hero() {
  const router = useRouter();
  const { data: session } = useSession();
  const [roomCode, setRoomCode] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsVisible(true);
  }, []);

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!roomCode.trim()) return;
    router.push(`/room/${roomCode.trim()}`);
  };

  const handleStartMeeting = () => {
    if (session) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  };

  return (
    <section
      style={{
        position: "relative", zIndex: 10,
        textAlign: "center",
        padding: "160px 24px 80px",
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 0.6s ease, transform 0.6s ease",
      }}
    >
      {/* Tag */}
      <div
        style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          padding: "6px 16px", borderRadius: 100,
          border: "1px solid rgba(0,212,255,0.3)",
          background: "rgba(0,212,255,0.05)",
          fontSize: 12, color: "var(--accent-cyan)",
          marginBottom: 32, letterSpacing: "0.5px",
        }}
      >
        <span className="animate-blink" style={{ fontSize: 8 }}>●</span>
        NATIVE WEBRTC · PEER-TO-PEER · ZERO LATENCY
      </div>

      {/* Headline */}
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(42px, 7vw, 80px)",
          fontWeight: 800, lineHeight: 1.05,
          letterSpacing: "-2px", marginBottom: 24,
          color: "white",
        }}
      >
        Video Meetings
        <br />
        <span className="gradient-text">Reimagined.</span>
      </h1>

      {/* Subheadline */}
      <p
        style={{
          fontSize: "clamp(15px, 2vw, 18px)",
          color: "var(--text-secondary)",
          maxWidth: 520, margin: "0 auto 48px",
          lineHeight: 1.7,
        }}
      >
        Better than Google Meet. Native WebRTC peer-to-peer video,
        built-in scheduler, real-time chat, screen sharing — all in one place.
      </p>

      {/* CTA Buttons */}
      <div
        style={{
          display: "flex", gap: 14,
          justifyContent: "center",
          flexWrap: "wrap", marginBottom: 56,
        }}
      >
        <button
          className="btn-primary animate-pulse-glow"
          style={{ fontSize: 15, padding: "14px 36px" }}
          onClick={handleStartMeeting}
        >
          Start a Meeting →
        </button>

        <form onSubmit={handleJoinRoom} style={{ display: "flex", gap: 8 }}>
          <input
            className="input"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="Enter room code..."
            style={{ width: 200, padding: "14px 16px" }}
          />
          <button
            type="submit"
            className="btn-secondary"
            style={{ padding: "14px 20px", whiteSpace: "nowrap" }}
          >
            Join Room
          </button>
        </form>
      </div>

      {/* Feature Pills */}
      <div
        style={{
          display: "flex", gap: 10,
          justifyContent: "center", flexWrap: "wrap",
        }}
      >
        {[
          "🎥 HD Video", "🖥️ Screen Share", "💬 Live Chat",
          "📅 Scheduler", "🔐 Secure Rooms", "✋ Raise Hand",
          "🤖 AI Summary", "📧 Email Invites",
        ].map((f, i) => (
          <div
            key={f}
            className="glass animate-fadeIn"
            style={{
              padding: "8px 16px", borderRadius: 100,
              fontSize: 13, color: "var(--text-secondary)",
              animationDelay: `${i * 80}ms`, opacity: 0,
            }}
          >
            {f}
          </div>
        ))}
      </div>
    </section>
  );
}