// app/(dashboard)/events/new/page.jsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const EVENT_TYPES = [
  { value: "meeting", label: "Meeting", icon: "🤝" },
  { value: "webinar", label: "Webinar", icon: "🎙️" },
  { value: "interview", label: "Interview", icon: "💼" },
  { value: "group-discussion", label: "Group Discussion", icon: "👥" },
  { value: "presentation", label: "Presentation", icon: "📊" },
  { value: "other", label: "Other", icon: "📌" },
];

export default function NewEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [participants, setParticipants] = useState([
    { name: "", email: "" },
  ]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "meeting",
    scheduledAt: "",
    duration: 60,
    notes: "",
    password: "",
    sendInvites: true,
  });

  // ── Handle form change ──
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
  };

  // ── Handle participant change ──
  const handleParticipantChange = (index, field, value) => {
    setParticipants((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  };

  // ── Add participant ──
  const addParticipant = () => {
    if (participants.length >= 4) return;
    setParticipants((prev) => [...prev, { name: "", email: "" }]);
  };

  // ── Remove participant ──
  const removeParticipant = (index) => {
    if (participants.length === 1) return;
    setParticipants((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Submit ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Filter valid participants
    const validParticipants = participants.filter(
      (p) => p.name.trim() && p.email.trim()
    );

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          participants: validParticipants,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create event");
        setLoading(false);
        return;
      }

      setSuccess(true);

      // Redirect after short delay
      setTimeout(() => {
        router.push("/dashboard/events");
      }, 1500);

    } catch (err) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  // ── Success State ──
  if (success) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
          gap: 16,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 56 }}>🎉</div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 24, fontWeight: 700,
          }}
        >
          Event Scheduled!
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
          {form.sendInvites
            ? "Invites sent to all participants via email."
            : "Event created successfully."}
        </p>
        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
          Redirecting to events...
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn" style={{ maxWidth: 680 }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 28 }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 24, fontWeight: 700, marginBottom: 4,
          }}
        >
          Schedule Event
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
          Set up a meeting and invite participants
        </p>
      </div>

      {/* ── Error ── */}
      {error && (
        <div
          style={{
            padding: "12px 16px", borderRadius: 10,
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
            color: "#ef4444", fontSize: 13,
            marginBottom: 20,
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>

        {/* ── Basic Info ── */}
        <div className="card" style={{ marginBottom: 16 }}>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 15, fontWeight: 700,
              marginBottom: 16,
              color: "var(--accent-cyan)",
            }}
          >
            📋 Basic Info
          </h3>

          {/* Title */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
              Event Title *
            </label>
            <input
              className="input"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Team Standup, Technical Interview..."
              required
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
              Description
            </label>
            <textarea
              className="input"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What is this meeting about?"
              rows={3}
              style={{ resize: "vertical" }}
            />
          </div>

          {/* Event Type */}
          <div>
            <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
              Event Type
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 8,
              }}
            >
              {EVENT_TYPES.map((type) => (
                <div
                  key={type.value}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, type: type.value }))
                  }
                  style={{
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: `1px solid ${
                      form.type === type.value
                        ? "var(--accent-cyan)"
                        : "var(--border)"
                    }`,
                    background:
                      form.type === type.value
                        ? "rgba(0,212,255,0.08)"
                        : "transparent",
                    color:
                      form.type === type.value
                        ? "var(--accent-cyan)"
                        : "var(--text-secondary)",
                    fontSize: 13,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    transition: "all 0.2s",
                  }}
                >
                  <span>{type.icon}</span>
                  <span>{type.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Date & Time ── */}
        <div className="card" style={{ marginBottom: 16 }}>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 15, fontWeight: 700,
              marginBottom: 16,
              color: "var(--accent-cyan)",
            }}
          >
            🕐 Date & Time
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            {/* Date & Time */}
            <div>
              <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
                Scheduled At *
              </label>
              <input
                className="input"
                type="datetime-local"
                name="scheduledAt"
                value={form.scheduledAt}
                onChange={handleChange}
                required
                style={{ colorScheme: "dark" }}
              />
            </div>

            {/* Duration */}
            <div>
              <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
                Duration (minutes)
              </label>
              <select
                className="input"
                name="duration"
                value={form.duration}
                onChange={handleChange}
                style={{ colorScheme: "dark" }}
              >
                {[15, 30, 45, 60, 90, 120].map((d) => (
                  <option key={d} value={d}>
                    {d} minutes
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ── Participants ── */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 15, fontWeight: 700,
                color: "var(--accent-cyan)",
              }}
            >
              👥 Participants
            </h3>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Max 4 (mesh WebRTC)
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {participants.map((p, index) => (
              <div
                key={index}
                style={{ display: "flex", gap: 8, alignItems: "center" }}
              >
                <input
                  className="input"
                  placeholder="Name"
                  value={p.name}
                  onChange={(e) =>
                    handleParticipantChange(index, "name", e.target.value)
                  }
                  style={{ flex: 1 }}
                />
                <input
                  className="input"
                  type="email"
                  placeholder="Email"
                  value={p.email}
                  onChange={(e) =>
                    handleParticipantChange(index, "email", e.target.value)
                  }
                  style={{ flex: 1.5 }}
                />
                <button
                  type="button"
                  onClick={() => removeParticipant(index)}
                  disabled={participants.length === 1}
                  style={{
                    width: 32, height: 32,
                    borderRadius: 8,
                    border: "1px solid rgba(239,68,68,0.2)",
                    background: "rgba(239,68,68,0.06)",
                    color: "#ef4444",
                    cursor: participants.length === 1 ? "not-allowed" : "pointer",
                    fontSize: 16,
                    opacity: participants.length === 1 ? 0.3 : 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {participants.length < 4 && (
            <button
              type="button"
              onClick={addParticipant}
              style={{
                marginTop: 10,
                padding: "8px 16px",
                borderRadius: 8,
                border: "1px dashed var(--border)",
                background: "transparent",
                color: "var(--text-muted)",
                fontSize: 13,
                cursor: "pointer",
                width: "100%",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent-cyan)";
                e.currentTarget.style.color = "var(--accent-cyan)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.color = "var(--text-muted)";
              }}
            >
              + Add Participant
            </button>
          )}
        </div>

        {/* ── Extra Options ── */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 15, fontWeight: 700,
              marginBottom: 16,
              color: "var(--accent-cyan)",
            }}
          >
            ⚙️ Options
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
              marginBottom: 14,
            }}
          >
            {/* Password */}
            <div>
              <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
                Room Password (optional)
              </label>
              <input
                className="input"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Leave blank for no password"
              />
            </div>

            {/* Notes */}
            <div>
              <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
                Agenda / Notes
              </label>
              <input
                className="input"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Topics to cover..."
              />
            </div>
          </div>

          {/* Send Invites Toggle */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 14px",
              borderRadius: 8,
              background: "rgba(255,255,255,0.02)",
              border: "1px solid var(--border)",
              cursor: "pointer",
            }}
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                sendInvites: !prev.sendInvites,
              }))
            }
          >
            {/* Toggle */}
            <div
              style={{
                width: 36, height: 20,
                borderRadius: 100,
                background: form.sendInvites
                  ? "var(--accent-cyan)"
                  : "rgba(255,255,255,0.1)",
                position: "relative",
                transition: "background 0.2s",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 14, height: 14,
                  borderRadius: "50%",
                  background: "white",
                  position: "absolute",
                  top: 3,
                  left: form.sendInvites ? 19 : 3,
                  transition: "left 0.2s",
                }}
              />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "white" }}>
                Send email invites
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Participants will receive an email with room details
              </div>
            </div>
          </div>
        </div>

        {/* ── Submit ── */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{
              padding: "13px 32px", fontSize: 15,
              display: "flex", alignItems: "center", gap: 8,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? (
              <>
                <span className="animate-spin">⟳</span>
                Scheduling...
              </>
            ) : (
              "Schedule Event →"
            )}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => router.back()}
            style={{ padding: "13px 24px", fontSize: 15 }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}