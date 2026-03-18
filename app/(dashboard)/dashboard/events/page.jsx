// app/(dashboard)/events/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const EVENT_TYPES = [
  { value: "all", label: "All Events" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
];

const getEventTypeColor = (type) => {
  const colors = {
    meeting: "#00d4ff",
    webinar: "#6366f1",
    interview: "#10b981",
    "group-discussion": "#f59e0b",
    presentation: "#ec4899",
    other: "#94a3b8",
  };
  return colors[type] || "#94a3b8";
};

const formatDate = (date) => {
  return new Date(date).toLocaleString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [deleting, setDeleting] = useState(null);

  // ── Fetch events ──
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/events?filter=${filter}`);
        const data = await res.json();
        if (data.success) setEvents(data.events);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [filter]);

  // ── Delete event ──
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setEvents((prev) => prev.filter((e) => e._id !== id));
      }
    } catch (err) {
      console.error("Failed to delete event:", err);
    } finally {
      setDeleting(null);
    }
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
            Events
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Manage your scheduled meetings and events
          </p>
        </div>

        <Link href="/dashboard/events/new" style={{ textDecoration: "none" }}>
          <button className="btn-primary" style={{ padding: "11px 22px", fontSize: 14 }}>
            + Schedule Event
          </button>
        </Link>
      </div>

      {/* ── Filter Tabs ── */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 24,
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          padding: 4,
          width: "fit-content",
        }}
      >
        {EVENT_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => setFilter(type.value)}
            style={{
              padding: "8px 18px",
              borderRadius: 7,
              border: "none",
              background:
                filter === type.value
                  ? "var(--gradient-brand)"
                  : "transparent",
              color:
                filter === type.value
                  ? "white"
                  : "var(--text-secondary)",
              fontSize: 13,
              fontWeight: filter === type.value ? 600 : 400,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* ── Events Grid ── */}
      {loading ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 300,
            color: "var(--text-muted)",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <span className="animate-spin" style={{ fontSize: 24 }}>⟳</span>
          <span style={{ fontSize: 14 }}>Loading events...</span>
        </div>
      ) : events.length === 0 ? (
        <div
          className="card"
          style={{
            padding: 60,
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 16 }}>📅</div>
          <p
            style={{
              fontSize: 16, fontWeight: 600,
              color: "var(--text-secondary)",
              marginBottom: 8,
            }}
          >
            No {filter !== "all" ? filter : ""} events found
          </p>
          <p style={{ fontSize: 13, marginBottom: 24 }}>
            Schedule your first event to get started
          </p>
          <Link href="/dashboard/events/new" style={{ textDecoration: "none" }}>
            <button className="btn-primary" style={{ padding: "10px 24px" }}>
              + Schedule Event
            </button>
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: 16,
          }}
        >
          {events.map((event) => {
            const color = getEventTypeColor(event.type);
            const isLive = event.status === "live";
            const isCompleted = event.status === "completed";
            const isToday =
              new Date(event.scheduledAt).toDateString() ===
              new Date().toDateString();

            return (
              <div
                key={event._id}
                className="card"
                style={{
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  opacity: isCompleted ? 0.7 : 1,
                  transition: "transform 0.2s, border-color 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.borderColor = "var(--border-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "var(--border)";
                }}
              >
                {/* Top row */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  {/* Type badge */}
                  <span
                    className="badge"
                    style={{
                      background: `${color}15`,
                      color,
                      border: `1px solid ${color}30`,
                      textTransform: "capitalize",
                    }}
                  >
                    {event.type.replace("-", " ")}
                  </span>

                  {/* Status */}
                  {isLive && (
                    <span className="badge badge-red animate-blink">
                      🔴 Live
                    </span>
                  )}
                  {isCompleted && (
                    <span className="badge badge-green">✓ Done</span>
                  )}
                  {isToday && !isLive && !isCompleted && (
                    <span className="badge badge-cyan">Today</span>
                  )}
                </div>

                {/* Title */}
                <div>
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 16, fontWeight: 700,
                      marginBottom: 6, color: "white",
                    }}
                  >
                    {event.title}
                  </h3>
                  {event.description && (
                    <p
                      style={{
                        fontSize: 13,
                        color: "var(--text-secondary)",
                        lineHeight: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {event.description}
                    </p>
                  )}
                </div>

                {/* Meta */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                      color: "var(--text-secondary)",
                    }}
                  >
                    <span>🕐</span>
                    <span>{formatDate(event.scheduledAt)}</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                      color: "var(--text-secondary)",
                    }}
                  >
                    <span>⏱️</span>
                    <span>{event.duration} minutes</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                      color: "var(--text-secondary)",
                    }}
                  >
                    <span>👥</span>
                    <span>
                      {event.participants?.length || 0} participant
                      {event.participants?.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {/* Divider */}
                <div className="divider" style={{ margin: "0" }} />

                {/* Actions */}
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    justifyContent: "flex-end",
                  }}
                >
                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(event._id)}
                    disabled={deleting === event._id}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 8,
                      border: "1px solid rgba(239,68,68,0.2)",
                      background: "rgba(239,68,68,0.06)",
                      color: "#ef4444",
                      fontSize: 12,
                      cursor: "pointer",
                      opacity: deleting === event._id ? 0.5 : 1,
                    }}
                  >
                    {deleting === event._id ? "⟳" : "Delete"}
                  </button>

                  {/* Join / View */}
                  {!isCompleted && event.room?.roomId ? (
                    <button
                      className="btn-primary"
                      style={{ padding: "7px 16px", fontSize: 12 }}
                      onClick={() =>
                        router.push(`/room/${event.room.roomId}`)
                      }
                    >
                      Join Meeting →
                    </button>
                  ) : (
                    <button
                      className="btn-secondary"
                      style={{ padding: "7px 16px", fontSize: 12 }}
                      onClick={() =>
                        router.push(`/dashboard/events/${event._id}`)
                      }
                    >
                      View Details
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}