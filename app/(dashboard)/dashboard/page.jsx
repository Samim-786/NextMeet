// app/(dashboard)/dashboard/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // ── Fetch upcoming events ──
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch("/api/events?filter=upcoming");
        const data = await res.json();
        if (data.success) setEvents(data.events);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // ── Create instant meeting ──
  const handleInstantMeeting = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Instant Meeting" }),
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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getEventTypeColor = (type) => {
    const colors = {
      "meeting": "#00d4ff",
      "webinar": "#6366f1",
      "interview": "#10b981",
      "group-discussion": "#f59e0b",
      "presentation": "#ec4899",
      "other": "#94a3b8",
    };
    return colors[type] || "#94a3b8";
  };

  const stats = [
    { label: "Total Events", value: events.length, icon: "📅", color: "#00d4ff" },
    { label: "This Week", value: events.filter(e => {
        const diff = new Date(e.scheduledAt) - new Date();
        return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000;
      }).length, icon: "🗓️", color: "#6366f1"
    },
    { label: "Today", value: events.filter(e => {
        const today = new Date().toDateString();
        return new Date(e.scheduledAt).toDateString() === today;
      }).length, icon: "⚡", color: "#10b981"
    },
    { label: "Live Now", value: events.filter(e => e.status === "live").length, icon: "🔴", color: "#ef4444" },
  ];

  return (
    <div className="animate-fadeIn">

      {/* ── Header ── */}
      <div style={{ marginBottom: 28 }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 26, fontWeight: 700,
            marginBottom: 4,
          }}
        >
          {getGreeting()}, {session?.user?.name?.split(" ")[0]} 👋
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long", year: "numeric",
            month: "long", day: "numeric",
          })}
        </p>
      </div>

      {/* ── Stats ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 16, marginBottom: 28,
        }}
      >
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 28, fontWeight: 800,
                    color: stat.color,
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--text-secondary)",
                    marginTop: 4,
                  }}
                >
                  {stat.label}
                </div>
              </div>
              <span style={{ fontSize: 22 }}>{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Quick Actions ── */}
      <div style={{ marginBottom: 28 }}>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 16, fontWeight: 700,
            marginBottom: 14,
          }}
        >
          Quick Actions
        </h2>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            className="btn-primary"
            onClick={handleInstantMeeting}
            disabled={creating}
            style={{
              padding: "12px 24px", fontSize: 14,
              display: "flex", alignItems: "center", gap: 8,
              opacity: creating ? 0.7 : 1,
            }}
          >
            {creating ? (
              <><span className="animate-spin">⟳</span> Creating...</>
            ) : (
              <> 🎥 Start Instant Meeting</>
            )}
          </button>

          <Link href="/dashboard/events/new" style={{ textDecoration: "none" }}>
            <button
              className="btn-secondary"
              style={{ padding: "12px 24px", fontSize: 14 }}
            >
              📅 Schedule Event
            </button>
          </Link>

          <Link href="/dashboard/events" style={{ textDecoration: "none" }}>
            <button
              className="btn-secondary"
              style={{ padding: "12px 24px", fontSize: 14 }}
            >
              📋 View All Events
            </button>
          </Link>
        </div>
      </div>

      {/* ── Upcoming Events ── */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 16, fontWeight: 700,
            }}
          >
            Upcoming Events
          </h2>
          <Link
            href="/dashboard/events"
            style={{
              color: "var(--accent-cyan)",
              fontSize: 13, textDecoration: "none",
              fontWeight: 500,
            }}
          >
            View all →
          </Link>
        </div>

        {/* Events List */}
        <div
          className="card"
          style={{ padding: 0, overflow: "hidden" }}
        >
          {loading ? (
            <div
              style={{
                padding: 40, textAlign: "center",
                color: "var(--text-muted)",
              }}
            >
              <span className="animate-spin" style={{ fontSize: 20 }}>⟳</span>
              <p style={{ marginTop: 12, fontSize: 14 }}>Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div
              style={{
                padding: 48, textAlign: "center",
                color: "var(--text-muted)",
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 12 }}>📅</div>
              <p style={{ fontSize: 15, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
                No upcoming events
              </p>
              <p style={{ fontSize: 13, marginBottom: 20 }}>
                Schedule your first meeting or start an instant one
              </p>
              <Link href="/dashboard/events/new" style={{ textDecoration: "none" }}>
                <button className="btn-primary" style={{ padding: "10px 24px" }}>
                  + Schedule Event
                </button>
              </Link>
            </div>
          ) : (
            events.slice(0, 6).map((event, i) => {
              const color = getEventTypeColor(event.type);
              const isLive = event.status === "live";
              const isToday =
                new Date(event.scheduledAt).toDateString() ===
                new Date().toDateString();

              return (
                <div
                  key={event._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 20px",
                    borderBottom:
                      i < events.slice(0, 6).length - 1
                        ? "1px solid var(--border)"
                        : "none",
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
                  {/* Left */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    {/* Color dot */}
                    <div
                      style={{
                        width: 10, height: 10,
                        borderRadius: "50%",
                        background: color,
                        flexShrink: 0,
                        boxShadow: `0 0 8px ${color}60`,
                      }}
                    />
                    <div>
                      <div
                        style={{
                          fontSize: 14, fontWeight: 600,
                          color: "white", marginBottom: 3,
                        }}
                      >
                        {event.title}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                        }}
                      >
                        {formatDate(event.scheduledAt)} ·{" "}
                        {event.duration} min ·{" "}
                        {event.participants?.length || 0} participants
                      </div>
                    </div>
                  </div>

                  {/* Right */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    {/* Badge */}
                    {isLive ? (
                      <span className="badge badge-red">
                        🔴 Live
                      </span>
                    ) : isToday ? (
                      <span className="badge badge-green">
                        Today
                      </span>
                    ) : (
                      <span
                        className="badge"
                        style={{
                          background: `${color}15`,
                          color: color,
                          border: `1px solid ${color}30`,
                        }}
                      >
                        {event.type.replace("-", " ")}
                      </span>
                    )}

                    {/* Join Button */}
                    {event.room?.roomId && (
                      <button
                        className="btn-primary"
                        style={{ padding: "6px 16px", fontSize: 12 }}
                        onClick={() =>
                          router.push(`/room/${event.room.roomId}`)
                        }
                      >
                        Join →
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}