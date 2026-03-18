// app/room/[roomId]/page.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useWebRTC } from "@/hooks/useWebRTC";
import { useChat } from "@/hooks/useChat";
import { useSocket } from "@/hooks/useSocket";
import { useMediaRecorder } from "@/hooks/useMediaRecorder";
import VideoGrid from "@/components/meeting/VideoGrid";
import Controls from "@/components/meeting/Controls";
import Chat from "@/components/meeting/Chat";
import useMeetingStore from "@/store/meetingStore";

export default function RoomPage() {
  const { roomId } = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { socket } = useSocket();

  // ── Store ──
  const {
    isChatOpen,
    toggleChat,
    isParticipantsOpen,
    toggleParticipants,
    setRoomInfo,
    setCurrentUser,
    addParticipant,
    removeParticipant,
    updateParticipantMedia,
    participants,
    resetMeeting,
    getMeetingDuration,
  } = useMeetingStore();

  // ── Local state ──
  const [room, setRoom] = useState(null);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [guestName, setGuestName] = useState("");
  const [isHandRaised, setIsHandRaised] = useState(false);

  // ── WebRTC ──
  // Use userName (committed state) instead of guestName (live input) for userId
  // to prevent ID drift if the guest edits their name after joining.
  const {
    localStream,
    peers,
    audioEnabled,
    videoEnabled,
    isScreenSharing,
    isConnecting,
    error: webrtcError,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    leaveMeeting,
  } = useWebRTC({
    roomId: isJoined ? roomId : null,
    userId: session?.user?.id || userName,
    userName: userName,
    onMeetingEnded: () => {       // ← fires for all non-host participants
      resetMeeting();
      setIsHandRaised(false);
      router.push(session ? "/dashboard" : "/");
    },
    userRole: room?.createdBy?._id === session?.user?.id ? "host" : "participant",
  });
  // ── Chat ──
  const { messages, sendMessage } = useChat({
    socket,
    roomId,
    userName,
  });

  // ── Recording ──
  const { isRecording, startRecording, stopRecording } = useMediaRecorder();

  // ── Fetch room info ──
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await fetch(`/api/rooms/${roomId}`);
        const data = await res.json();

        if (!res.ok) {
          setIsLoading(false);
          return;
        }

        setRoom(data.room);

        // Use a dedicated boolean field from the API — never check the raw
        // password/hash value directly (the API should never expose it).
        // Update `hasPassword` to match whatever field your API returns.
        setNeedsPassword(!!data.room.hasPassword);

      } catch (err) {
        console.error("Failed to fetch room:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoom();
  }, [roomId]);

  // ── Set user name ──
  useEffect(() => {
    if (session?.user?.name) {
      setUserName(session.user.name);
    }
  }, [session]);

  // ── Set room info in store ──
  // setRoomInfo/setCurrentUser included in deps to satisfy exhaustive-deps rule.
  // These are stable Zustand references so no extra renders occur.
  useEffect(() => {
    if (room) {
      // setRoomInfo must run for ALL users (not just authenticated ones)
      // so meetingStartTime gets set and the timer works for guests too.
      setRoomInfo({
        roomId: room.roomId,
        roomName: room.name,
        isHost: room.createdBy?._id === session?.user?.id,
      });
    }

    if (room && session) {
      setCurrentUser({
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      });
    }
  }, [room, session, setRoomInfo, setCurrentUser]);

  // ── Track participants via socket ──
  // Named handler references ensure socket.off() removes only THIS effect's
  // listeners and not all listeners registered for the event globally.
  useEffect(() => {
    if (!socket) return;

    const handleUserJoined = ({ socketId, userName }) => {
      addParticipant({ socketId, userName, audioEnabled: true, videoEnabled: true, isHandRaised: false, });
    };

    const handleUserLeft = ({ socketId }) => {
      removeParticipant(socketId);
    };

    const handleMediaChange = ({ socketId, audioEnabled, videoEnabled }) => {
      updateParticipantMedia(socketId, { audioEnabled, videoEnabled });
    };
    socket.on("user-joined", handleUserJoined);
    socket.on("user-left", handleUserLeft);
    socket.on("peer-media-state-change", handleMediaChange);

    return () => {
      socket.off("user-joined", handleUserJoined);
      socket.off("user-left", handleUserLeft);
      socket.off("peer-media-state-change", handleMediaChange);
    };
  }, [socket, addParticipant, removeParticipant, updateParticipantMedia]);

  // ── Join room ──
  const handleJoin = async () => {
    const nameToUse = session?.user?.name || guestName.trim();
    if (!nameToUse) return;

    try {
      const res = await fetch(`/api/rooms/${roomId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          userName: nameToUse,
          userEmail: session?.user?.email || "",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setPasswordError(data.error || "Failed to join room");
        return;
      }

      setUserName(nameToUse);
      setIsJoined(true);

    } catch (err) {
      setPasswordError("Something went wrong. Please try again.");
    }
  };

  // ── Leave meeting ──
  const handleLeave = useCallback(async () => {
    if (isRecording) {
      await stopRecording();
    }
    setIsHandRaised(false);
    leaveMeeting();
    resetMeeting();
    router.push(session ? "/dashboard" : "/");
  }, [isRecording, stopRecording, leaveMeeting, resetMeeting, router, session]);

  const handleEndMeeting = useCallback(() => {
    if (!socket) return;

    socket.emit("end-meeting", { roomId });
  }, [socket, roomId]);

  // ── Cleanup on tab/window close ──
  // beforeunload is synchronous — only fire-and-forget cleanup is possible here.
  // resetMeeting() is intentionally omitted since the page is being destroyed.
  useEffect(() => {
    const handleUnload = () => {
      leaveMeeting();
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [leaveMeeting]);

  // ── Start recording ──
  const handleStartRecording = () => {
    if (localStream) {
      startRecording(localStream);
    } else {
      console.warn("Cannot record: local stream not available yet.");
    }
  };

  // ── Stop recording ──
  // Anchor must be appended to DOM before clicking (required in Firefox).
  // revokeObjectURL is delayed so the browser can initiate the download
  // before the blob URL is invalidated.
  const handleStopRecording = async () => {
    const blob = await stopRecording();
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nexmeet-${roomId}-${Date.now()}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  // ── Raise hand ──
  const handleRaiseHand = useCallback(() => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    socket?.emit("raise-hand", { roomId, userName, isHandRaised: next });
  }, [isHandRaised, socket, roomId, userName]);

  // ── Derived: total participant count ──
  const participantCount = 1 + (peers ? Object.keys(peers).length : 0);

  // ── Loading ──
  if (isLoading || status === "loading") {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg-primary)",
          display: "flex", alignItems: "center",
          justifyContent: "center", flexDirection: "column",
          gap: 16, color: "var(--text-secondary)",
        }}
      >
        <span className="animate-spin" style={{ fontSize: 32 }}>⟳</span>
        <p style={{ fontSize: 15 }}>Loading room...</p>
      </div>
    );
  }

  // ── Room not found ──
  if (!room) {
    return (
      <div
        style={{
          minHeight: "100vh", background: "var(--bg-primary)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexDirection: "column", gap: 16, textAlign: "center",
        }}
      >
        <div style={{ fontSize: 48 }}>🚫</div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>
          Room not found
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
          This room doesn't exist or has ended
        </p>
        <button
          className="btn-primary"
          onClick={() => router.push("/")}
          style={{ padding: "11px 28px" }}
        >
          Go Home
        </button>
      </div>
    );
  }

  // ── Pre-join screen ──
  if (!isJoined) {
    return (
      <div
        style={{
          minHeight: "100vh", background: "var(--bg-primary)",
          display: "flex", alignItems: "center", justifyContent: "center",
          position: "relative", overflow: "hidden", padding: 24,
        }}
      >
        {/* Background */}
        <div className="bg-grid" style={{ position: "absolute", inset: 0 }} />
        <div className="orb orb-cyan" style={{ width: 400, height: 400, top: "-10%", left: "-5%" }} />
        <div className="orb orb-indigo" style={{ width: 300, height: 300, bottom: "-10%", right: "-5%" }} />

        {/* Join Card */}
        <div
          className="glass animate-fadeInScale"
          style={{
            width: "100%", maxWidth: 400, borderRadius: 20,
            padding: "36px 32px", position: "relative", zIndex: 10,
          }}
        >
          {/* Logo */}
          <div
            style={{
              display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8, marginBottom: 28,
            }}
          >
            <div
              style={{
                width: 32, height: 32, borderRadius: 7,
                background: "var(--gradient-brand)",
                display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 16,
              }}
            >
              ⚡
            </div>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>
              Nex<span className="gradient-text">Meet</span>
            </span>
          </div>

          {/* Room name */}
          <h2
            style={{
              fontFamily: "var(--font-display)", fontSize: 20,
              fontWeight: 700, textAlign: "center", marginBottom: 6,
            }}
          >
            {room.name}
          </h2>
          <p
            style={{
              color: "var(--text-muted)", fontSize: 13, textAlign: "center",
              marginBottom: 24, fontFamily: "monospace",
            }}
          >
            {roomId}
          </p>

          {/* Join error */}
          {passwordError && (
            <div
              style={{
                padding: "10px 14px", borderRadius: 8,
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                color: "#ef4444", fontSize: 13,
                marginBottom: 16, textAlign: "center",
              }}
            >
              {passwordError}
            </div>
          )}

          {/* Guest name input */}
          {!session && (
            <div style={{ marginBottom: 14 }}>
              <label
                style={{
                  display: "block", fontSize: 13,
                  color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500,
                }}
              >
                Your Name
              </label>
              <input
                className="input"
                placeholder="Enter your name..."
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
          )}

          {/* Password input */}
          {needsPassword && (
            <div style={{ marginBottom: 14 }}>
              <label
                style={{
                  display: "block", fontSize: 13,
                  color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500,
                }}
              >
                Room Password
              </label>
              <input
                className="input"
                type="password"
                placeholder="Enter room password..."
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError("");
                }}
                onKeyDown={(e) => { if (e.key === "Enter") handleJoin(); }}
              />
            </div>
          )}

          {/* WebRTC error */}
          {webrtcError && (
            <div
              style={{
                padding: "10px 14px", borderRadius: 8,
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                color: "#ef4444", fontSize: 13, marginBottom: 16,
              }}
            >
              ⚠️ {webrtcError}
            </div>
          )}

          {/* Join button */}
          <button
            className="btn-primary"
            onClick={handleJoin}
            disabled={!session && !guestName.trim()}
            style={{
              width: "100%", padding: "13px", fontSize: 15, marginBottom: 16,
              opacity: !session && !guestName.trim() ? 0.5 : 1,
              cursor: !session && !guestName.trim() ? "not-allowed" : "pointer",
            }}
          >
            🎥 Join Meeting
          </button>

          {/* Info tips */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              "🎤 Browser will ask for camera & mic permission",
              "🔐 Your connection is peer-to-peer",
              "📱 Works on any device with a browser",
            ].map((tip) => (
              <div
                key={tip}
                style={{
                  display: "flex", alignItems: "center",
                  gap: 8, fontSize: 12, color: "var(--text-muted)",
                }}
              >
                {tip}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Connecting ──
  if (isConnecting) {
    return (
      <div
        style={{
          minHeight: "100vh", background: "var(--bg-primary)",
          display: "flex", alignItems: "center",
          justifyContent: "center", flexDirection: "column", gap: 16,
        }}
      >
        <span className="animate-spin" style={{ fontSize: 32 }}>⟳</span>
        <p style={{ fontSize: 15, color: "var(--text-secondary)" }}>Connecting to meeting...</p>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Please allow camera & microphone access</p>
      </div>
    );
  }

  // ── Meeting Room ──
  return (
    <div
      style={{
        height: "100vh", background: "#080810",
        display: "flex", flexDirection: "column", overflow: "hidden",
      }}
    >
      {/* ── Top Bar ── */}
      <div
        style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "12px 20px", borderBottom: "1px solid var(--border)",
          background: "var(--bg-secondary)", flexShrink: 0,
        }}
      >
        {/* Left: Logo + Room name */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 16 }}>⚡</span>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 700 }}>
              Nex<span className="gradient-text">Meet</span>
            </span>
          </div>
          <span style={{ width: 1, height: 16, background: "var(--border)" }} />
          <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>{room.name}</span>
        </div>

        {/* Center: Participants count */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-secondary)" }}>
          <span>👥</span>
          <span>{participantCount} participant{participantCount !== 1 ? "s" : ""}</span>
        </div>

        {/* Right: Room ID (click to copy) */}
        <div
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "6px 14px", borderRadius: 8,
            border: "1px solid var(--border)",
            background: "rgba(255,255,255,0.02)", cursor: "pointer",
          }}
          onClick={() => navigator.clipboard.writeText(roomId)}
          title="Click to copy room ID"
        >
          <span style={{ fontSize: 12 }}>🔐</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)", fontFamily: "monospace" }}>{roomId}</span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>📋</span>
        </div>
      </div>

      {/* ── Main Area ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* Video Grid */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <VideoGrid
            localStream={localStream}
            peers={peers}
            audioEnabled={audioEnabled}
            videoEnabled={videoEnabled}
            isScreenSharing={isScreenSharing}
            activeSpeaker={null}
            isHandRaised={isHandRaised}
          />
        </div>

        {/* Chat Panel */}
        {isChatOpen && (
          <Chat messages={messages} onSendMessage={sendMessage} onClose={toggleChat} />
        )}

        {/* Participants Panel */}
        {isParticipantsOpen && (
          <div
            className="animate-slideInRight"
            style={{
              width: 260, background: "var(--bg-secondary)",
              borderLeft: "1px solid var(--border)",
              display: "flex", flexDirection: "column",
            }}
          >
            <div
              style={{
                padding: "16px 20px", borderBottom: "1px solid var(--border)",
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}
            >
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 700 }}>
                👥 Participants ({participantCount})
              </h3>
              <button
                onClick={toggleParticipants}
                style={{
                  background: "transparent", border: "none",
                  color: "var(--text-muted)", cursor: "pointer", fontSize: 18,
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                flex: 1, overflowY: "auto", padding: "12px",
                display: "flex", flexDirection: "column", gap: 6,
              }}
            >
              {/* Local user */}
              <ParticipantRow
                name={userName}
                isLocal={true}
                audioEnabled={audioEnabled}
                videoEnabled={videoEnabled}
              />

              {/* Remote peers */}
              {peers && Object.entries(peers).map(([socketId, peer]) => (
                <ParticipantRow
                  key={socketId}
                  name={peer.userName}
                  isLocal={false}
                  audioEnabled={peer.audioEnabled}
                  videoEnabled={peer.videoEnabled}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Controls ── */}
      <Controls
        audioEnabled={audioEnabled}
        videoEnabled={videoEnabled}
        isScreenSharing={isScreenSharing}
        isRecording={isRecording}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onStartScreenShare={startScreenShare}
        onStopScreenShare={stopScreenShare}
        onStartRecording={handleStartRecording}
        onStopRecording={handleStopRecording}
        onLeave={handleLeave}
        onRaiseHand={handleRaiseHand}
        isHandRaised={isHandRaised}
        onEndMeeting={
          room?.createdBy?._id === session?.user?.id
            ? handleEndMeeting
            : null
        }
      />
    </div>
  );
}

// ── Participant Row Component ────────────────────────────────
function ParticipantRow({ name, isLocal, audioEnabled, videoEnabled }) {
  const getAvatarColor = (name) => {
    const colors = [
      "linear-gradient(135deg, #00d4ff, #6366f1)",
      "linear-gradient(135deg, #10b981, #00d4ff)",
      "linear-gradient(135deg, #6366f1, #ec4899)",
      "linear-gradient(135deg, #f59e0b, #ef4444)",
    ];
    if (!name) return colors[0];
    return colors[name.charCodeAt(0) % colors.length];
  };

  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "8px 10px", borderRadius: 8,
        background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)",
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 30, height: 30, borderRadius: "50%",
          background: getAvatarColor(name),
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 700, flexShrink: 0,
        }}
      >
        {name?.charAt(0).toUpperCase()}
      </div>

      {/* Name */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        <div
          style={{
            fontSize: 13, fontWeight: 500, color: "white",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}
        >
          {name}
          {isLocal && (
            <span style={{ color: "var(--accent-cyan)", fontSize: 11, marginLeft: 5 }}>
              (You)
            </span>
          )}
        </div>
      </div>

      {/* Media icons */}
      <div style={{ display: "flex", gap: 4 }}>
        <span style={{ fontSize: 12 }}>{audioEnabled ? "🎤" : "🔇"}</span>
        <span style={{ fontSize: 12 }}>{videoEnabled ? "📷" : "🚫"}</span>
      </div>
    </div>
  );
}