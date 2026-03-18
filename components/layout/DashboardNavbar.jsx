
// components/layout/DashboardNavbar.jsx
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export default function DashboardNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");

  // Determine page title based on route
  const getTitle = () => {
    if (pathname === "/dashboard") return "Dashboard";
    if (pathname.startsWith("/dashboard/events/new")) return "Schedule Event";
    if (pathname.startsWith("/dashboard/events")) return "Events";
    if (pathname.startsWith("/dashboard/meetings/new")) return "New Meeting";
    if (pathname.startsWith("/dashboard/meetings")) return "Meetings";
    if (pathname.startsWith("/dashboard/contacts")) return "Contacts";
    if (pathname.startsWith("/dashboard/settings")) return "Settings";
    return "NexMeet";
  };

  const title = getTitle();

  const handleJoinRoom = () => {
    const code = roomCode.trim();
    if (!code) return;

    router.push(`/room/${code}`);
    setRoomCode("");
  };

  return (
    <header
      style={{
        height: 60,
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Page Title */}
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 17,
          fontWeight: 700,
          color: "white",
        }}
      >
        {title}
      </h2>

      {/* Right Section */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        {/* Quick Join Box */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 14px",
            borderRadius: 8,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid var(--border)",
            fontSize: 13,
            color: "var(--text-muted)",
          }}
        >
          <span>🔐</span>

          <input
            value={roomCode}
            placeholder="Enter room code..."
            onChange={(e) => setRoomCode(e.target.value)}
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              color: "white",
              fontSize: 13,
              width: 160,
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleJoinRoom();
            }}
          />

          {/* Join Button */}
          <button
            onClick={handleJoinRoom}
            disabled={!roomCode.trim()}
            style={{
              background: "transparent",
              border: "none",
              color: roomCode.trim()
                ? "var(--accent-cyan)"
                : "var(--text-muted)",
              cursor: roomCode.trim() ? "pointer" : "not-allowed",
              fontSize: 13,
              fontWeight: 600,
              padding: 0,
            }}
          >
            Join
          </button>
        </div>

        {/* Online Indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            borderRadius: 8,
            background: "rgba(16,185,129,0.08)",
            border: "1px solid rgba(16,185,129,0.15)",
          }}
        >
          <div
            className="animate-blink"
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--accent-green)",
            }}
          />

          <span
            style={{
              fontSize: 12,
              color: "var(--accent-green)",
              fontWeight: 500,
            }}
          >
            Online
          </span>
        </div>
      </div>
    </header>
  );
}

