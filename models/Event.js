// models/Event.js
import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    type: {
      type: String,
      enum: [
        "meeting",
        "webinar",
        "interview",
        "group-discussion",
        "presentation",
        "other",
      ],
      default: "meeting",
    },

    // Who created this event
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // All participants
    participants: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },
        email: { type: String }, // for guest participants
        name: { type: String },
        status: {
          type: String,
          enum: ["pending", "accepted", "declined"],
          default: "pending",
        },
      },
    ],

    // Linked room
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },

    scheduledAt: {
      type: Date,
      required: [true, "Scheduled date is required"],
    },

    duration: {
      type: Number, // in minutes
      default: 60,
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed", "cancelled"],
      default: "upcoming",
    },

    notes: {
      type: String,
      default: "",
    },

    invitesSent: {
      type: Boolean,
      default: false,
    },

    // AI Summary after meeting ends
    summary: {
      transcript: { type: String, default: "" },
      keyPoints: [String],
      actionItems: [String],
      generatedAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
  }
);

const Event = mongoose.models.Event || mongoose.model("Event", EventSchema);

export default Event;