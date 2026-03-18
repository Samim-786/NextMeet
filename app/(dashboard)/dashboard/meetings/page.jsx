// app/(dashboard)/meetings/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function MeetingsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: "", password: "" });

  // ── Fetch rooms ──
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await fetch("/api/rooms");
        const data = await res.json();
        if (data.success) setRooms(data.rooms);
      } catch (err) {
        console.error("Failed to fetch rooms:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  // ── Create instant meeting ──
  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newRoom.name || "Instant Meeting",
          password: newRoom.password,
        }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(`/room/${data.room.roomId}`);
      }
    } catch (err) {
      console.error("Failed to create room:", err);
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDuration = (start, end) => {
    if (!end) return "Ongoing";
    const diff = Math.floor(
      (new Date(end) - new Date(start)) / 1000 / 60
    );
    if (diff < 60) return `${diff} min`;
    return `${Math.floor(diff / 60)}h ${diff % 60}m`;
  };

  return (
    <div className="animate-fadeIn">

      {/* ── Header ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 24, fontWeight: 700, marginBottom: 4,
            }}
          >
            Meetings
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Start an instant meeting or view past sessions
          </p>
        </div>

        <button
          className="btn-primary"
          onClick={() => setShowNewForm(true)}
          style={{ padding: "11px 22px", fontSize: 14 }}
        >
          + New Meeting
        </button>
      </div>

      {/* ── New Meeting Form ── */}
      {showNewForm && (
        <div
          className="card animate-fadeInScale"
          style={{ marginBottom: 24, maxWidth: 480 }}
        >
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 15, fontWeight: 700,
              marginBottom: 16, color: "var(--accent-cyan)",
            }}
          >
            🎥 Start New Meeting
          </h3>

          <form onSubmit={handleCreateRoom}>
            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: "block", fontSize: 13,
                  color: "var(--text-secondary)",
                  marginBottom: 8, fontWeight: 500,
                }}
              >
                Meeting Name (optional)
              </label>
              <input
                className="input"
                placeholder="e.g. Team Standup"
                value={newRoom.name}
                onChange={(e) =>
                  setNewRoom((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block", fontSize: 13,
                  color: "var(--text-secondary)",
                  marginBottom: 8, fontWeight: 500,
                }}
              >
                Password (optional)
              </label>
              <input
                className="input"
                type="password"
                placeholder="Leave blank for open room"
                value={newRoom.password}
                onChange={(e) =>
                  setNewRoom((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={creating}
                style={{
                  padding: "10px 24px", fontSize: 14,
                  display: "flex", alignItems: "center", gap: 8,
                  opacity: creating ? 0.7 : 1,
                }}
              >
                {creating ? (
                  <>
                    <span className="animate-spin">⟳</span>
                    Starting...
                  </>
                ) : (
                  "🚀 Start Meeting"
                )}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowNewForm(false)}
                style={{ padding: "10px 20px", fontSize: 14 }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Rooms List ── */}
      {loading ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 300,
            flexDirection: "column",
            gap: 12,
            color: "var(--text-muted)",
          }}
        >
          <span className="animate-spin" style={{ fontSize: 24 }}>⟳</span>
          <span style={{ fontSize: 14 }}>Loading meetings...</span>
        </div>
      ) : rooms.length === 0 ? (
        <div
          className="card"
          style={{ padding: 60, textAlign: "center" }}
        >
          <div style={{ fontSize: 40, marginBottom: 16 }}>🎥</div>
          <p
            style={{
              fontSize: 16, fontWeight: 600,
              color: "var(--text-secondary)", marginBottom: 8,
            }}
          >
            No meetings yet
          </p>
          <p
            style={{
              fontSize: 13,
              color: "var(--text-muted)", marginBottom: 24,
            }}
          >
            Start your first instant meeting
          </p>
          <button
            className="btn-primary"
            onClick={() => setShowNewForm(true)}
            style={{ padding: "10px 24px" }}
          >
            + New Meeting
          </button>
        </div>
      ) : (
        <div
          className="card"
          style={{ padding: 0, overflow: "hidden" }}
        >
          {/* Table Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
              padding: "12px 20px",
              borderBottom: "1px solid var(--border)",
              fontSize: 12,
              color: "var(--text-muted)",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            <span>Meeting</span>
            <span>Started</span>
            <span>Duration</span>
            <span>Participants</span>
            <span>Action</span>
          </div>

          {/* Rows */}
          {rooms.map((room, i) => (
            <div
              key={room._id}
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
                padding: "16px 20px",
                borderBottom:
                  i < rooms.length - 1
                    ? "1px solid var(--border)"
                    : "none",
                alignItems: "center",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
              (e.currentTarget.style.background =
                "rgba(255,255,255,0.02)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              {/* Name */}
              <div>
                <div
                  style={{
                    fontSize: 14, fontWeight: 600,
                    color: "white", marginBottom: 3,
                  }}
                >
                  {room.name}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--accent-cyan)",
                    fontFamily: "monospace",
                  }}
                >
                  {room.roomId}
                </div>
              </div>

              {/* Started */}
              <div
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                }}
              >
                {formatDate(room.startedAt)}
              </div>

              {/* Duration */}
              <div
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                }}
              >
                {getDuration(room.startedAt, room.endedAt)}
              </div>

              {/* Participants */}
              <div
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                }}
              >
                {room.isActive
                  ? room.participants?.filter(p => !p.leftAt).length
                  : room.participants?.length} joined
              </div>

              {/* Action */}
              <div style={{ display: "flex", gap: 8 }}>
                {room.isActive ? (
                  <button
                    className="btn-primary"
                    style={{ padding: "6px 16px", fontSize: 12 }}
                    onClick={() => router.push(`/room/${room.roomId}`)}
                  >
                    Rejoin →
                  </button>
                ) : (
                  <span
                    className="badge badge-green"
                    style={{ fontSize: 11 }}
                  >
                    ✓ Ended
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}