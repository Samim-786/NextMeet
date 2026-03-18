// app/api/rooms/[roomId]/route.js
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import { requireAuth } from "@/lib/auth";

// ─── GET /api/rooms/:roomId → Get room details ────────────────
export async function GET(req, { params }) {
  try {
    await connectDB();
    const { roomId } = await params;

    const room = await Room.findOne({ roomId })
      .populate("createdBy", "name email avatar")
      .populate("event", "title scheduledAt");

    if (!room) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      );
    }

    const roomObj = room.toObject();
    return NextResponse.json({
      success: true,
      room: {
        ...roomObj,
        password: undefined,
        hasPassword: !!room.password,
      },
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── POST /api/rooms/:roomId/join → Verify password & join ───
export async function POST(req, { params }) {
  try {
    await connectDB();
    const { roomId } = await params;
    const { password, userName, userEmail } = await req.json();

    const room = await Room.findOne({ roomId });

    if (!room) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      );
    }

    if (!room.isActive) {
      return NextResponse.json(
        { error: "This meeting has ended" },
        { status: 400 }
      );
    }

    // Check max participants
    const activeParticipants = room.participants.filter(
      (p) => p.leftAt === null
    );
    if (activeParticipants.length >= room.maxParticipants) {
      return NextResponse.json(
        { error: "Room is full (max 5 participants)" },
        { status: 400 }
      );
    }

    // Check password if set
    if (room.password && room.password !== password) {
      return NextResponse.json(
        { error: "Incorrect room password" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      room: {
        roomId: room.roomId,
        name: room.name,
        isActive: room.isActive,
      },
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── PATCH /api/rooms/:roomId → End meeting ───────────────────
export async function PATCH(req, { params }) {
  try {
    const session = await requireAuth();
    await connectDB();
    const { roomId } = params;
    const { transcript, summary } = await req.json();

    const room = await Room.findOne({ roomId });

    if (!room) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      );
    }

    // Only room creator can end meeting
    if (room.createdBy.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Only the host can end the meeting" },
        { status: 403 }
      );
    }

    room.isActive = false;
    room.endedAt = new Date();
    if (transcript) room.transcript = transcript;
    if (summary) room.summary = summary;

    await room.save();

    return NextResponse.json({
      success: true,
      message: "Meeting ended successfully",
    });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}