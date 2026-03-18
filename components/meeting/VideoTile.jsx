//meeting/videTile
"use client";

import { useEffect, useRef } from "react";

export default function VideoTile({
  stream,
  userName,
  isLocal = false,
  audioEnabled = true,
  videoEnabled = true,
  isScreenSharing = false,
  isSpeaking = false,
  isLarge = false,
  isHandRaised = false,
}) {
  const videoRef = useRef(null);

  // FIX #1: Attach stream to video element.
  // Original called play() manually after setting srcObject — this is unnecessary
  // and can race with autoPlay. The browser handles playback via the autoPlay
  // attribute. We only need to reset srcObject when stream changes.
  // Also added cleanup: clear srcObject on unmount to release media tracks
  // and prevent memory leaks.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.srcObject !== stream) {
      video.srcObject = stream || null;
    }

    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (name) => {
    const colors = [
      "linear-gradient(135deg, #00d4ff, #6366f1)",
      "linear-gradient(135deg, #10b981, #00d4ff)",
      "linear-gradient(135deg, #6366f1, #ec4899)",
      "linear-gradient(135deg, #f59e0b, #ef4444)",
      "linear-gradient(135deg, #ec4899, #6366f1)",
    ];
    if (!name) return colors[0];
    const hash = name
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  return (
    <div
      style={{
        // FIX #2: aspectRatio conflicts with isLarge tiles and grid row filling.
        // When isLarge is true (solo tile or screen share), the tile should fill
        // its grid cell fully rather than be constrained to 16/9. Use aspectRatio
        // only for normal small tiles.
        aspectRatio: isLarge ? undefined : "16/9",
        height: isLarge ? "100%" : undefined,
        position: "relative",
        borderRadius: 16,
        overflow: "hidden",
        background: "var(--bg-card)",
        border: isSpeaking
          ? "2px solid var(--accent-cyan)"
          : "1px solid var(--border)",
        boxShadow: isSpeaking
          ? "0 0 0 3px rgba(0,212,255,0.2)"
          : "none",
        transition: "border-color 0.2s, box-shadow 0.2s",
      }}
    >
      {/* Video */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        // FIX #3: Original used display:none to hide video when disabled.
        // This is fine visually but keeps the video element rendering in the
        // layout. Use visibility+position instead so the avatar fallback
        // fills the space correctly without layout shifts.
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: isScreenSharing ? "contain" : "cover",
          // FIX #4: Screen shares should use objectFit "contain" not "cover"
          // so the full screen content is visible without cropping.
          visibility: videoEnabled && stream ? "visible" : "hidden",
          transform: isLocal && !isScreenSharing ? "scaleX(-1)" : "none",
        }}
      />

      {/* Avatar fallback — shown when video is off or stream is absent */}
      {(!videoEnabled || !stream) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--bg-card)",
            gap: 12,
          }}
        >
          <div
            style={{
              width: isLarge ? 80 : 56,
              height: isLarge ? 80 : 56,
              borderRadius: "50%",
              background: getAvatarColor(userName),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isLarge ? 28 : 20,
              fontWeight: 700,
              fontFamily: "var(--font-display)",
            }}
          >
            {getInitials(userName)}
          </div>

          <span
            style={{
              fontSize: 13,
              color: "var(--text-secondary)",
              fontWeight: 500,
            }}
          >
            {userName}
          </span>
        </div>
      )}

      {/* Screen share label */}
      {isScreenSharing && (
        <div
          style={{
            position: "absolute",
            top: 10,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "4px 12px",
            borderRadius: 100,
            background: "rgba(99,102,241,0.9)",
            fontSize: 11,
            fontWeight: 600,
            color: "white",
            backdropFilter: "blur(8px)",
            // FIX #5: Add zIndex so the label isn't hidden behind the video element
            zIndex: 1,
            whiteSpace: "nowrap",
          }}
        >
          🖥️ Screen Sharing
        </div>
      )}

      {/* Bottom bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "20px 12px 10px",
          background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          // FIX #5: Same — zIndex ensures bottom bar renders above the video
          zIndex: 1,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, color: "white" }}>
          {userName}
          {isLocal && (
            <span
              style={{
                color: "var(--accent-cyan)",
                fontSize: 11,
                marginLeft: 5,
              }}
            >
              (You)
            </span>
          )}
        </span>

        <div style={{ display: "flex", gap: 6 }}>
          {isHandRaised && (
            <span style={{ fontSize: 16 }}>✋</span>
          )}
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: audioEnabled
                ? "rgba(255,255,255,0.15)"
                : "rgba(239,68,68,0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
            }}
          >
            {audioEnabled ? "🎤" : "🔇"}
          </div>

          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: videoEnabled
                ? "rgba(255,255,255,0.15)"
                : "rgba(239,68,68,0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
            }}
          >
            {videoEnabled ? "📷" : "🚫"}
          </div>
        </div>
      </div>
    </div>
  );
}