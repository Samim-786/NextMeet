// app/api/cron/route.js
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Event from "@/models/Event";
import { sendMeetingInvite } from "@/lib/email";

// ─── GET /api/cron → Called by node-cron every minute ────────
export async function GET() {
  try {
    await connectDB();

    const now = new Date();

    // Find events starting in 30 minutes (within 1 min window)
    const thirtyMinsLater = new Date(now.getTime() + 30 * 60 * 1000);
    const thirtyMinsLaterEnd = new Date(now.getTime() + 31 * 60 * 1000);

    const upcomingEvents = await Event.find({
      status: "upcoming",
      scheduledAt: {
        $gte: thirtyMinsLater,
        $lt: thirtyMinsLaterEnd,
      },
      invitesSent: true, // only events where invites were already sent
    }).populate("room", "roomId password");

    if (upcomingEvents.length === 0) {
      return NextResponse.json({ success: true, message: "No reminders to send" });
    }

    // Send reminder to each participant
    for (const event of upcomingEvents) {
      const { title, participants, room, scheduledAt, notes } = event;

      for (const participant of participants) {
        if (!participant.email) continue;

        await sendMeetingInvite({
          to: participant.email,
          name: participant.name || "there",
          eventTitle: `⏰ Reminder: ${title}`,
          scheduledAt,
          roomId: room?.roomId || "",
          password: room?.password || "",
          notes: notes || "",
        }).catch((err) =>
          console.error(`Reminder failed for ${participant.email}:`, err)
        );
      }

      console.log(`✅ Reminder sent for event: ${title}`);
    }

    return NextResponse.json({
      success: true,
      message: `Reminders sent for ${upcomingEvents.length} events`,
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}