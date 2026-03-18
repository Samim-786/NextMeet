"use client";

import { useState, useEffect } from "react";
import useMeetingStore from "@/store/meetingStore";

export default function Controls({
  audioEnabled,
  videoEnabled,
  isScreenSharing,
  isRecording,
  onToggleAudio,
  onToggleVideo,
  onStartScreenShare,
  onStopScreenShare,
  onStartRecording,
  onStopRecording,
  onLeave,
  onEndMeeting,   // ✅ Fix 1: added missing prop
  onRaiseHand,
  isHandRaised
}) {
  const {
    isChatOpen,
    toggleChat,
    isParticipantsOpen,
    toggleParticipants,
    unreadCount,
    getMeetingDuration,
  } = useMeetingStore();

  const [duration, setDuration] = useState(() => getMeetingDuration());
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  // Update meeting duration every second
  useEffect(() => {
    const interval = setInterval(() => {
      setDuration(getMeetingDuration());
    }, 1000);

    return () => clearInterval(interval);
  }, [getMeetingDuration]);

  const handleRaiseHand = () => {
  onRaiseHand?.();
};

  const handleLeave = () => {
    setShowLeaveConfirm(true);
  };

  const confirmLeave = () => {
    setShowLeaveConfirm(false);
    onLeave?.();
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 24px",
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border)",
          gap: 12,
        }}
      >
        {/* Left side */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            minWidth: 160,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 16 }}>⚡</span>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              Nex<span className="gradient-text">Meet</span>
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              borderRadius: 100,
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
                fontWeight: 600,
                fontFamily: "monospace",
              }}
            >
              {duration}
            </span>
          </div>
        </div>

        {/* Center controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ControlButton
            icon={audioEnabled ? "🎤" : "🔇"}
            label={audioEnabled ? "Mute" : "Unmute"}
            onClick={onToggleAudio}
            active={!audioEnabled}
            activeColor="#ef4444"
            tooltip={audioEnabled ? "Mute microphone" : "Unmute microphone"}
          />

          <ControlButton
            icon={videoEnabled ? "📷" : "🚫"}
            label={videoEnabled ? "Stop Video" : "Start Video"}
            onClick={onToggleVideo}
            active={!videoEnabled}
            activeColor="#ef4444"
            tooltip={videoEnabled ? "Turn off camera" : "Turn on camera"}
          />

          <ControlButton
            icon="🖥️"
            label={isScreenSharing ? "Stop Share" : "Share"}
            onClick={
              isScreenSharing
                ? () => onStopScreenShare?.()
                : () => onStartScreenShare?.()
            }
            active={isScreenSharing}
            activeColor="#6366f1"
            tooltip={isScreenSharing ? "Stop sharing" : "Share screen"}
          />

          <div style={{ position: "relative" }}>
            <ControlButton
              icon="💬"
              label="Chat"
              onClick={toggleChat}
              active={isChatOpen}
              activeColor="#00d4ff"
              tooltip="Toggle chat"
            />

            {unreadCount > 0 && !isChatOpen && (
              <div
                style={{
                  position: "absolute",
                  top: 4,
                  right: 4,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: "#ef4444",
                  fontSize: 9,
                  fontWeight: 700,
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </div>
            )}
          </div>

          <ControlButton
            icon="👥"
            label="People"
            onClick={toggleParticipants}
            active={isParticipantsOpen}
            activeColor="#00d4ff"
            tooltip="Toggle participants"
          />

          <ControlButton
            icon="✋"
            label={isHandRaised ? "Lower" : "Raise"}
            onClick={handleRaiseHand}
            active={isHandRaised}
            activeColor="#f59e0b"
            tooltip={isHandRaised ? "Lower hand" : "Raise hand"}
          />

          <ControlButton
            icon={isRecording ? "⏹️" : "⏺️"}
            label={isRecording ? "Stop Rec" : "Record"}
            onClick={() =>
              isRecording ? onStopRecording?.() : onStartRecording?.()
            }
            active={isRecording}
            activeColor="#ef4444"
            tooltip={isRecording ? "Stop recording" : "Start recording"}
          />
        </div>

        {/* Right side */}
        {/* ✅ Fix 2: "End" button now comes before "Leave", margin moved to End button */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            minWidth: 160,
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          { onEndMeeting && 
          (<button
            onClick={onEndMeeting}
            style={{
              padding: "10px 24px",
              borderRadius: 10,
              border: "none",
              background: "#6366f1",
              color: "white",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            End
          </button>
          )}

          <button
            onClick={handleLeave}
            style={{
              padding: "10px 24px",
              borderRadius: 10,
              border: "none",
              background: "linear-gradient(135deg, #ef4444, #dc2626)",
              color: "white",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Leave
          </button>
        </div>
      </div>

      {/* Leave modal */}
      {showLeaveConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setShowLeaveConfirm(false)}
        >
          <div
            className="card"
            style={{
              padding: 28,
              maxWidth: 340,
              width: "100%",
              textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: 10 }}>Leave Meeting?</h3>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setShowLeaveConfirm(false)}
              >
                Stay
              </button>

              <button
                style={{
                  flex: 1,
                  borderRadius: 10,
                  border: "none",
                  background: "#ef4444",
                  color: "white",
                  cursor: "pointer",
                }}
                onClick={confirmLeave}
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ControlButton({
  icon,
  label,
  onClick,
  active = false,
  activeColor = "#00d4ff",
  tooltip,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        title={tooltip}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          padding: "10px 14px",
          borderRadius: 12,
          border: `1px solid ${active ? `${activeColor}40` : "var(--border)"}`,
          background: active
            ? `${activeColor}15`
            : hovered
            ? "rgba(255,255,255,0.06)"
            : "rgba(255,255,255,0.03)",
          color: active ? activeColor : "var(--text-secondary)",
          cursor: "pointer",
          transition: "all 0.2s",
          minWidth: 56,
        }}
      >
        <span style={{ fontSize: 20 }}>{icon}</span>
        <span style={{ fontSize: 10 }}>{label}</span>
      </button>
    </div>
  );
}