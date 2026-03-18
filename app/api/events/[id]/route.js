// app/api/events/[id]/route.js
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Event from "@/models/Event";
import { requireAuth } from "@/lib/auth";
import { sendMeetingInvite } from "@/lib/email";

// ─── GET /api/events/:id → Get single event ───────────────────
export async function GET(req, { params }) {
  try {
    const session = await requireAuth();
    await connectDB();

    const event = await Event.findById(params.id)
      .populate("createdBy", "name email avatar")
      .populate("room", "roomId password isActive");

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, event });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── PATCH /api/events/:id → Update event ────────────────────
export async function PATCH(req, { params }) {
  try {
    const session = await requireAuth();
    await connectDB();

    const updates = await req.json();

    const event = await Event.findById(params.id);

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // Only creator can update
    if (event.createdBy.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Not authorized to update this event" },
        { status: 403 }
      );
    }

    // Apply updates
    const allowedUpdates = [
      "title",
      "description",
      "type",
      "scheduledAt",
      "duration",
      "notes",
      "status",
      "summary",
    ];

    allowedUpdates.forEach((field) => {
      if (updates[field] !== undefined) {
        event[field] = updates[field];
      }
    });

    await event.save();

    return NextResponse.json({ success: true, event });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── DELETE /api/events/:id → Delete event ───────────────────
export async function DELETE(req, { params }) {
  try {
    const session = await requireAuth();
    await connectDB();

    const event = await Event.findById(params.id);

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // Only creator can delete
    if (event.createdBy.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Not authorized to delete this event" },
        { status: 403 }
      );
    }

    await event.deleteOne();

    return NextResponse.json({
      success: true,
      message: "Event deleted successfully",
    });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}