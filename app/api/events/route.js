// app/api/events/route.js
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Event from "@/models/Event";
import Room from "@/models/Room";
import { requireAuth } from "@/lib/auth";
import { sendMeetingInvite } from "@/lib/email";
import { v4 as uuidv4 } from "uuid";

// ─── Generate Room ID ─────────────────────────────────────────
function generateRoomId() {
  const id = uuidv4().split("-")[0];
  return `nex-${id.slice(0, 4)}-${id.slice(4, 8)}`;
}

// ─── GET /api/events → Get all events for current user ────────
export async function GET(req) {
  try {
    const session = await requireAuth();
    await connectDB();

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") || "all"; // all | upcoming | completed

    let query = {
      $or: [
        { createdBy: session.user.id },
        { "participants.user": session.user.id },
      ],
    };

    // Apply filter
    if (filter === "upcoming") {
      query.status = { $in: ["upcoming", "live"] };
    } else if (filter === "completed") {
      query.status = "completed";
    }

    const events = await Event.find(query)
      .populate("createdBy", "name email avatar")
      .populate("room", "roomId isActive")
      .sort({ scheduledAt: 1 });

    return NextResponse.json({ success: true, events });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── POST /api/events → Create new event ─────────────────────
export async function POST(req) {
  try {
    const session = await requireAuth();
    await connectDB();

    const {
      title,
      description,
      type,
      scheduledAt,
      duration,
      participants, // [{ email, name }]
      notes,
      password,
      sendInvites,
    } = await req.json();

    // Validate
    if (!title || !scheduledAt) {
      return NextResponse.json(
        { error: "Title and scheduled date are required" },
        { status: 400 }
      );
    }

    // Create room for this event
    let roomId = generateRoomId();
    let exists = await Room.findOne({ roomId });
    while (exists) {
      roomId = generateRoomId();
      exists = await Room.findOne({ roomId });
    }

    const room = await Room.create({
      roomId,
      name: title,
      password: password || "",
      createdBy: session.user.id,
    });

    // Build participants array
    const participantList = participants?.map((p) => ({
      email: p.email,
      name: p.name,
      user: null,
      status: "pending",
    })) || [];

    // Create event
    const event = await Event.create({
      title,
      description: description || "",
      type: type || "meeting",
      createdBy: session.user.id,
      participants: participantList,
      room: room._id,
      scheduledAt: new Date(scheduledAt),
      duration: duration || 60,
      notes: notes || "",
      invitesSent: false,
    });

    // Link event to room
    room.event = event._id;
    await room.save();

    // Send invites if requested
    if (sendInvites && participantList.length > 0) {
      const invitePromises = participantList.map((p) =>
        sendMeetingInvite({
          to: p.email,
          name: p.name,
          eventTitle: title,
          scheduledAt,
          roomId,
          password: password || "",
          notes: notes || "",
        }).catch((err) =>
          console.error(`Failed to send invite to ${p.email}:`, err)
        )
      );

      await Promise.all(invitePromises);
      event.invitesSent = true;
      await event.save();
    }

    return NextResponse.json(
      {
        success: true,
        event,
        room: {
          roomId: room.roomId,
          password: room.password,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}