// models/Room.js
import mongoose from "mongoose";

const RoomSchema = new mongoose.Schema(
  {
    // e.g. "nex-4829-xk"
    roomId: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      default: "NexMeet Room",
    },

    password: {
      type: String,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Linked event (optional)
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      default: null,
    },

    // People who joined
    participants: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },
        name: { type: String },
        email: { type: String },
        joinedAt: { type: Date, default: Date.now },
        leftAt: { type: Date, default: null },
      },
    ],

    // Chat messages
    messages: [
      {
        senderName: { type: String },
        senderId: { type: String },
        message: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],

    // Whisper transcript
    transcript: {
      type: String,
      default: "",
    },

    // Groq AI summary
    summary: {
      type: String,
      default: "",
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Max 5 for mesh WebRTC
    maxParticipants: {
      type: Number,
      default: 5,
    },
  },
  {
    timestamps: true,
  }
);

const Room = mongoose.models.Room || mongoose.model("Room", RoomSchema);

export default Room;