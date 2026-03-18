// hooks/useWebRTC.js
import { useEffect, useRef, useState, useCallback } from "react";
import { useSocket } from "./useSocket";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    {
      urls: "turn:openrelay.metered.ca:80",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
    {
      urls: "turn:openrelay.metered.ca:443",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
  ],
};

// onMeetingEnded — optional callback fired when the host ends the meeting.
// The page (not this hook) owns routing, so we just call back instead of
// importing useRouter here. The page should do: leaveMeeting → resetMeeting → redirect.
export function useWebRTC({ roomId, userId, userName, onMeetingEnded, userRole }) {

  const { socket } = useSocket();

  const [localStream, setLocalStream] = useState(null);
  const [peers, setPeers] = useState({});
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState(null);

  const peerConnections = useRef({});
  const pendingCandidates = useRef({});
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  const createOfferRef = useRef(null);
  const handleOfferRef = useRef(null);
  const handleAnswerRef = useRef(null);
  const handleIceCandidateRef = useRef(null);
  const removePeerRef = useRef(null);
  const stopScreenShareRef = useRef(null);
  const roomIdRef = useRef(roomId);
  const hasJoinedRef = useRef(false);

  // ✅ Stable ref for onMeetingEnded so the socket listener never goes stale
  // even if the page re-renders and passes a new function reference.
  const onMeetingEndedRef = useRef(onMeetingEnded);
  useEffect(() => {
    onMeetingEndedRef.current = onMeetingEnded;
  }, [onMeetingEnded]);

  // Keep roomId ref in sync
  useEffect(() => {
    roomIdRef.current = roomId;
  }, [roomId]);

  // ─────────────────────────────
  // GET CAMERA + MIC
  // ─────────────────────────────
  const getLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsConnecting(false);
      return stream;
    } catch (err) {
      console.warn("Camera unavailable, trying audio only:", err);
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        localStreamRef.current = audioStream;
        setLocalStream(audioStream);
        setVideoEnabled(false);
        setIsConnecting(false);
        return audioStream;
      } catch (audioErr) {
        console.error("Media error:", audioErr);
        if (audioErr.name === "NotAllowedError")
          setError("Camera/Mic permission denied");
        else if (audioErr.name === "NotFoundError")
          setError("No microphone found");
        else
          setError("Media error: " + audioErr.message);
        setIsConnecting(false);
        return null;
      }
    }
  }, []);

  // ─────────────────────────────
  // REMOVE PEER
  // ─────────────────────────────
  const removePeer = useCallback((socketId) => {
    if (peerConnections.current[socketId]) {
      peerConnections.current[socketId].close();
      delete peerConnections.current[socketId];
    }
    delete pendingCandidates.current[socketId];
    setPeers(prev => {
      const updated = { ...prev };
      delete updated[socketId];
      return updated;
    });
  }, []);

  useEffect(() => {
    removePeerRef.current = removePeer;
  }, [removePeer]);

  // ─────────────────────────────
  // CREATE PEER CONNECTION
  // ─────────────────────────────
  const createPeerConnection = useCallback((socketId, peerUserName) => {
    if (peerConnections.current[socketId]) {
      return peerConnections.current[socketId];
    }

    const pc = new RTCPeerConnection(ICE_SERVERS);

    localStreamRef.current?.getTracks().forEach(track => {
      pc.addTrack(track, localStreamRef.current);
    });

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;

      setPeers(prev => ({
        ...prev,
        [socketId]: {
          ...prev[socketId], // ✅ preserve old state
          stream: remoteStream,
          userName: peerUserName,
          audioEnabled: true,
          videoEnabled: true,
          isHandRaised: prev[socketId]?.isHandRaised || false, // ✅ FIX
        },
      }));
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket?.emit("ice-candidate", {
          to: socketId,
          candidate: event.candidate,
        });
      }
    };

    pc.onconnectionstatechange = () => {
      console.log(`Peer ${socketId} connection state: ${pc.connectionState}`);
      if (
        pc.connectionState === "failed" ||
        pc.connectionState === "closed"
      ) {
        removePeerRef.current?.(socketId);
      }
    };

    peerConnections.current[socketId] = pc;
    return pc;
  }, [socket]);

  // ─────────────────────────────
  // CREATE OFFER
  // ─────────────────────────────
  const createOffer = useCallback(async (socketId, peerUserName) => {
    const pc = createPeerConnection(socketId, peerUserName);
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket?.emit("offer", { to: socketId, offer });
    } catch (err) {
      console.error("createOffer error:", err);
    }
  }, [socket, createPeerConnection]);

  useEffect(() => {
    createOfferRef.current = createOffer;
  }, [createOffer]);

  // ─────────────────────────────
  // HANDLE OFFER
  // ─────────────────────────────
  const handleOffer = useCallback(async ({ offer, from, userName: peerUserName }) => {
    const pc = createPeerConnection(from, peerUserName);
    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket?.emit("answer", { to: from, answer });

      const queued = pendingCandidates.current[from] || [];
      for (const candidate of queued) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
      delete pendingCandidates.current[from];
    } catch (err) {
      console.error("handleOffer error:", err);
    }
  }, [socket, createPeerConnection]);

  useEffect(() => {
    handleOfferRef.current = handleOffer;
  }, [handleOffer]);

  // ─────────────────────────────
  // HANDLE ANSWER
  // ─────────────────────────────
  const handleAnswer = useCallback(async ({ answer, from }) => {
    const pc = peerConnections.current[from];
    if (!pc) return;
    try {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
      const queued = pendingCandidates.current[from] || [];
      for (const candidate of queued) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
      delete pendingCandidates.current[from];
    } catch (err) {
      console.error("handleAnswer error:", err);
    }
  }, []);

  useEffect(() => {
    handleAnswerRef.current = handleAnswer;
  }, [handleAnswer]);

  // ─────────────────────────────
  // HANDLE ICE
  // ─────────────────────────────
  const handleIceCandidate = useCallback(async ({ candidate, from }) => {
    const pc = peerConnections.current[from];
    if (!pc) return;
    try {
      if (pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        if (!pendingCandidates.current[from])
          pendingCandidates.current[from] = [];
        pendingCandidates.current[from].push(candidate);
      }
    } catch (err) {
      console.error("handleIceCandidate error:", err);
    }
  }, []);

  useEffect(() => {
    handleIceCandidateRef.current = handleIceCandidate;
  }, [handleIceCandidate]);

  // ─────────────────────────────
  // TOGGLE AUDIO
  // ─────────────────────────────
  const toggleAudio = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    stream.getAudioTracks().forEach(track => {
      track.enabled = !track.enabled;
    });
    setAudioEnabled(prev => {
      const next = !prev;
      socket?.emit("media-state-change", {
        roomId: roomIdRef.current,
        audioEnabled: next,
        videoEnabled,
      });
      return next;
    });
  }, [socket, videoEnabled]);

  // ─────────────────────────────
  // TOGGLE VIDEO
  // ─────────────────────────────
  const toggleVideo = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    stream.getVideoTracks().forEach(track => {
      track.enabled = !track.enabled;
    });
    setVideoEnabled(prev => {
      const next = !prev;
      socket?.emit("media-state-change", {
        roomId: roomIdRef.current,
        audioEnabled,
        videoEnabled: next,
      });
      return next;
    });
  }, [socket, audioEnabled]);

  // ─────────────────────────────
  // STOP SCREEN SHARE
  // ─────────────────────────────
  const stopScreenShare = useCallback(() => {
    const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
    screenStreamRef.current?.getTracks().forEach(t => t.stop());
    screenStreamRef.current = null;

    if (cameraTrack) {
      Object.values(peerConnections.current).forEach(pc => {
        const sender = pc.getSenders().find(s => s.track?.kind === "video");
        if (sender) sender.replaceTrack(cameraTrack);
      });
    }

    setIsScreenSharing(false);
    socket?.emit("screen-share-stopped", { roomId: roomIdRef.current });
  }, [socket]);

  useEffect(() => {
    stopScreenShareRef.current = stopScreenShare;
  }, [stopScreenShare]);

  // ─────────────────────────────
  // START SCREEN SHARE
  // ─────────────────────────────
  const startScreenShare = useCallback(async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      screenStreamRef.current = screenStream;
      const screenTrack = screenStream.getVideoTracks()[0];

      Object.values(peerConnections.current).forEach(pc => {
        const sender = pc.getSenders().find(s => s.track?.kind === "video");
        if (sender) sender.replaceTrack(screenTrack);
      });

      screenTrack.onended = () => stopScreenShareRef.current?.();

      setIsScreenSharing(true);
      socket?.emit("screen-share-started", { roomId: roomIdRef.current });
    } catch (err) {
      console.error("Screen share error:", err);
    }
  }, [socket]);

  // ─────────────────────────────
  // LEAVE MEETING
  // ─────────────────────────────
  const leaveMeeting = useCallback(() => {
    localStreamRef.current?.getTracks().forEach(t => t.stop());
    screenStreamRef.current?.getTracks().forEach(t => t.stop());
    Object.values(peerConnections.current).forEach(pc => pc.close());
    peerConnections.current = {};
    pendingCandidates.current = {};
    hasJoinedRef.current = false;
    socket?.emit("leave-room");
  }, [socket]);

  // ─────────────────────────────
  // SOCKET LISTENERS
  // ─────────────────────────────
  useEffect(() => {
    if (!socket || typeof socket.on !== "function") return;

    const onExistingUsers = (users) => {
      users.forEach(({ socketId, userName: peerUserName }) => {
        createOfferRef.current?.(socketId, peerUserName);
      });
    };

    const onOffer = (data) => handleOfferRef.current?.(data);
    const onAnswer = (data) => handleAnswerRef.current?.(data);
    const onIceCandidate = (data) => handleIceCandidateRef.current?.(data);
    const onUserLeft = ({ socketId }) => removePeerRef.current?.(socketId);

    // ✅ meeting-ended: stop all local media, close all peer connections,
    // then hand control back to the page via onMeetingEnded callback.
    // We call leaveMeeting() here directly (media + peer cleanup) and let
    // the page handle store reset + navigation — same separation of concerns
    // used by the rest of this hook.
    const onMeetingEnded = ({ roomId: endedRoomId }) => {
      if (endedRoomId !== roomIdRef.current) return;

      console.log("🛑 Meeting ended by host");

      // Stop all tracks and close peer connections immediately
      localStreamRef.current?.getTracks().forEach(t => t.stop());
      screenStreamRef.current?.getTracks().forEach(t => t.stop());
      Object.values(peerConnections.current).forEach(pc => pc.close());
      peerConnections.current = {};
      pendingCandidates.current = {};

      // Reset local UI state
      setLocalStream(null);
      setPeers({});

      // Fire the page-level callback (reset store + redirect)
      onMeetingEndedRef.current?.();
    };
    const handlePeerRaisedHand = ({ socketId, isHandRaised }) => {
      console.log("✋ peer raised hand:", socketId);

      setPeers(prev => ({
        ...prev,
        [socketId]: {
          ...prev[socketId],
          isHandRaised,
        },
      }));
    };

    socket.on("peer-raised-hand", handlePeerRaisedHand);

    socket.on("existing-users", onExistingUsers);
    socket.on("offer", onOffer);
    socket.on("answer", onAnswer);
    socket.on("ice-candidate", onIceCandidate);
    socket.on("user-left", onUserLeft);
    socket.on("meeting-ended", onMeetingEnded);  // ✅

    return () => {
      socket.off("existing-users", onExistingUsers);
      socket.off("offer", onOffer);
      socket.off("answer", onAnswer);
      socket.off("ice-candidate", onIceCandidate);
      socket.off("user-left", onUserLeft);
      socket.off("meeting-ended", onMeetingEnded);  // ✅
      socket.off("peer-raised-hand", handlePeerRaisedHand);
    };
  }, [socket]);

  // ─────────────────────────────
  // INIT MEETING
  // ─────────────────────────────
  useEffect(() => {
    if (!socket || typeof socket.on !== "function") return;
    if (!roomId || !userId) return;
    if (hasJoinedRef.current) return; // ← prevent re-emit on re-render

    const init = async () => {
      const stream = await getLocalStream();
      if (!stream) return;
      hasJoinedRef.current = true; // ← mark before emitting
      socket.emit("join-room", { roomId, userId, userName, userRole });
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, roomId, userId]);
  return {
    localStream,
    peers,
    audioEnabled,
    videoEnabled,
    isScreenSharing,
    isConnecting,
    error,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    leaveMeeting,
  };
}