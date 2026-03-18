// app/api/rooms/route.js
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import { requireAuth } from "@/lib/auth";

// ─── Generate unique room ID ──────────────────────────────────
function generateRoomId() {
  const id = uuidv4().split("-")[0]; // e.g. "a1b2c3d4"
  return `nex-${id.slice(0, 4)}-${id.slice(4, 8)}`; // e.g. "nex-a1b2-c3d4"
}

// ─── POST /api/rooms → Create new room ───────────────────────
export async function POST(req) {
  try {
    const session = await requireAuth();
    await connectDB();

    const { name, password, eventId } = await req.json();

    // Generate unique room ID
    let roomId = generateRoomId();

    // Make sure roomId is unique
    let exists = await Room.findOne({ roomId });
    while (exists) {
      roomId = generateRoomId();
      exists = await Room.findOne({ roomId });
    }

    const room = await Room.create({
      roomId,
      name: name || "NexMeet Room",
      password: password || "",
      createdBy: session.user.id,
      event: eventId || null,
    });

    return NextResponse.json({
      success: true,
      room: {
        id: room._id,
        roomId: room.roomId,
        name: room.name,
        hasPassword: !!room.password,
        createdBy: session.user.id,
      },
    }, { status: 201 });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── GET /api/rooms → Get all rooms by current user ──────────
export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();

    const rooms = await Room.find({ createdBy: session.user.id })
      .sort({ createdAt: -1 })
      .limit(20);

    return NextResponse.json({ success: true, rooms });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const roomsWithCount = rooms.map((room) => {
      const roomObj = room.toObject();
      return {
        ...roomObj,
        password: undefined,
        hasPassword: !!room.password,
        activeParticipantCount: room.participants.filter(
          (p) => p.leftAt === null
        ).length,
      };
    });

    return NextResponse.json({ success: true, rooms: roomsWithCount });
  }
}