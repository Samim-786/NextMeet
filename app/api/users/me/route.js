// app/api/users/me/route.js
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { requireAuth } from "@/lib/auth";

// ─── GET /api/users/me → Get current user profile ────────────
export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();

    const user = await User.findById(session.user.id)
      .populate("meetingsAttended", "roomId name startedAt endedAt")
      .populate("registeredEvents", "title scheduledAt status");

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        meetingsAttended: user.meetingsAttended,
        registeredEvents: user.registeredEvents,
        createdAt: user.createdAt,
      },
    });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── PATCH /api/users/me → Update profile ────────────────────
export async function PATCH(req) {
  try {
    const session = await requireAuth();
    await connectDB();

    const { name, avatar } = await req.json();

    const user = await User.findById(session.user.id);

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if (name) user.name = name.trim();
    if (avatar) user.avatar = avatar;

    await user.save();

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });

  } catch (error) {
    if (error.message === "Unauthorized - Please login") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}