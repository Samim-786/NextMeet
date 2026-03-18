import { create } from "zustand";

const useMeetingStore = create((set, get) => ({

  // ─── Room Info ─────────────────────────────
  roomId: null,
  roomName: "",
  isHost: false,
  meetingStartTime: null,

  // ─── Current User ──────────────────────────
  currentUser: {
    id: null,
    name: "",
    email: "",
    avatar: "",
  },

  // ─── UI State ──────────────────────────────
  isChatOpen: false,
  isParticipantsOpen: false,
  isSettingsOpen: false,
  isHandRaised: false,
  activeSpeaker: null,

  // ─── Participants ──────────────────────────
  participants: [],

  // ─── Chat ──────────────────────────────────
  messages: [],
  unreadCount: 0,

  // ─── Recording ─────────────────────────────
  isRecording: false,

  // ───────────────────────────────────────────
  // ROOM ACTIONS
  // ───────────────────────────────────────────

  setRoomInfo: ({ roomId, roomName, isHost }) =>
    set({
      roomId,
      roomName,
      isHost,
      meetingStartTime: new Date(),
    }),

  setCurrentUser: (user) =>
    set({ currentUser: user }),

  // ───────────────────────────────────────────
  // UI ACTIONS
  // ───────────────────────────────────────────

  toggleChat: () =>
    set((state) => {
      const opening = !state.isChatOpen;
      return {
        isChatOpen: opening,
        unreadCount: opening ? 0 : state.unreadCount,
      };
    }),

  toggleParticipants: () =>
    set((state) => ({
      isParticipantsOpen: !state.isParticipantsOpen,
    })),

  toggleSettings: () =>
    set((state) => ({
      isSettingsOpen: !state.isSettingsOpen,
    })),

  toggleHandRaise: () =>
    set((state) => ({
      isHandRaised: !state.isHandRaised,
    })),

  setActiveSpeaker: (socketId) =>
    set({ activeSpeaker: socketId }),

  // ───────────────────────────────────────────
  // PARTICIPANT ACTIONS
  // ───────────────────────────────────────────

  addParticipant: (participant) =>
    set((state) => {

      const exists = state.participants.some(
        (p) => p.socketId === participant.socketId
      );

      if (exists) return state;

      return {
        participants: [...state.participants, participant],
      };

    }),

  removeParticipant: (socketId) =>
    set((state) => ({
      participants: state.participants.filter(
        (p) => p.socketId !== socketId
      ),
    })),

  updateParticipantMedia: (socketId, { audioEnabled, videoEnabled }) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.socketId === socketId
          ? { ...p, audioEnabled, videoEnabled }
          : p
      ),
    })),

  clearParticipants: () => set({ participants: [] }),

  // ───────────────────────────────────────────
  // CHAT ACTIONS
  // ───────────────────────────────────────────

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
      unreadCount: state.isChatOpen
        ? state.unreadCount
        : state.unreadCount + 1,
    })),

  clearMessages: () =>
    set({
      messages: [],
      unreadCount: 0,
    }),

  // ───────────────────────────────────────────
  // RECORDING
  // ───────────────────────────────────────────

  setRecording: (value) =>
    set({ isRecording: value }),

  // ───────────────────────────────────────────
  // COMPUTED
  // ───────────────────────────────────────────

  getMeetingDuration: () => {

    const { meetingStartTime } = get();

    if (!meetingStartTime) return "00:00";

    const diff = Math.floor(
      (Date.now() - new Date(meetingStartTime)) / 1000
    );

    const hrs = Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;

    if (hrs > 0) {
      return `${String(hrs).padStart(2,"0")}:${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
    }

    return `${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
  },

  // ───────────────────────────────────────────
  // RESET MEETING
  // ───────────────────────────────────────────

  resetMeeting: () =>
    set({
      roomId: null,
      roomName: "",
      isHost: false,
      meetingStartTime: null,

      currentUser: {
        id: null,
        name: "",
        email: "",
        avatar: "",
      },

      isChatOpen: false,
      isParticipantsOpen: false,
      isSettingsOpen: false,
      isHandRaised: false,
      activeSpeaker: null,

      participants: [],
      messages: [],
      unreadCount: 0,

      isRecording: false,
    }),

}));

export default useMeetingStore;