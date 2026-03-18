// lib/email.js
import nodemailer from "nodemailer";

// ─── Create transporter ───────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Verify connection ────────────────────────────────────────
transporter.verify((error) => {
  if (error) {
    console.error("❌ Email transporter error:", error);
  } else {
    console.log("✅ Email transporter ready");
  }
});

// ─── 1. Send Meeting Invite ───────────────────────────────────
export async function sendMeetingInvite({ to, name, eventTitle, scheduledAt, roomId, password, notes }) {
  const formattedDate = new Date(scheduledAt).toLocaleString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const joinUrl = `${process.env.NEXT_PUBLIC_APP_URL}/room/${roomId}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      </head>
      <body style="margin:0;padding:0;background:#0a0a0f;font-family:'Segoe UI',sans-serif;">
        <div style="max-width:560px;margin:40px auto;background:#111118;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;">
          
          <!-- Header -->
          <div style="background:linear-gradient(135deg,#00d4ff,#6366f1);padding:32px;text-align:center;">
            <div style="font-size:28px;font-weight:800;color:white;letter-spacing:-1px;">
              ⚡ NexMeet
            </div>
            <div style="color:rgba(255,255,255,0.8);font-size:14px;margin-top:6px;">
              You've been invited to a meeting
            </div>
          </div>

          <!-- Body -->
          <div style="padding:32px;">
            <p style="color:rgba(255,255,255,0.7);font-size:15px;margin:0 0 24px;">
              Hi <strong style="color:white;">${name}</strong>,
            </p>
            <p style="color:rgba(255,255,255,0.6);font-size:14px;line-height:1.7;margin:0 0 28px;">
              You have been invited to join a meeting on NexMeet.
            </p>

            <!-- Meeting Details -->
            <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;margin-bottom:28px;">
              <div style="margin-bottom:14px;">
                <div style="color:rgba(255,255,255,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Meeting</div>
                <div style="color:white;font-size:16px;font-weight:600;">${eventTitle}</div>
              </div>
              <div style="margin-bottom:14px;">
                <div style="color:rgba(255,255,255,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">When</div>
                <div style="color:white;font-size:14px;">${formattedDate}</div>
              </div>
              <div style="margin-bottom:14px;">
                <div style="color:rgba(255,255,255,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Room ID</div>
                <div style="color:#00d4ff;font-size:14px;font-family:monospace;">${roomId}</div>
              </div>
              ${password ? `
              <div>
                <div style="color:rgba(255,255,255,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Password</div>
                <div style="color:#00d4ff;font-size:14px;font-family:monospace;">${password}</div>
              </div>` : ""}
            </div>

            ${notes ? `
            <div style="background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);border-radius:12px;padding:16px;margin-bottom:28px;">
              <div style="color:rgba(255,255,255,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Notes</div>
              <div style="color:rgba(255,255,255,0.7);font-size:14px;line-height:1.6;">${notes}</div>
            </div>` : ""}

            <!-- CTA Button -->
            <a href="${joinUrl}" style="display:block;text-align:center;background:linear-gradient(135deg,#00d4ff,#6366f1);color:white;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;">
              Join Meeting →
            </a>
          </div>

          <!-- Footer -->
          <div style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
            <p style="color:rgba(255,255,255,0.3);font-size:12px;margin:0;">
              Powered by <strong style="color:rgba(255,255,255,0.5);">NexMeet ⚡</strong>
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"NexMeet ⚡" <${process.env.EMAIL_USER}>`,
    to,
    subject: `📅 You're invited: ${eventTitle}`,
    html,
  });
}

// ─── 2. Send Meeting Summary ──────────────────────────────────
export async function sendMeetingSummary({ to, name, eventTitle, duration, participants, transcript, keyPoints, actionItems }) {

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#0a0a0f;font-family:'Segoe UI',sans-serif;">
        <div style="max-width:560px;margin:40px auto;background:#111118;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;">

          <!-- Header -->
          <div style="background:linear-gradient(135deg,#00d4ff,#6366f1);padding:32px;text-align:center;">
            <div style="font-size:28px;font-weight:800;color:white;">⚡ NexMeet</div>
            <div style="color:rgba(255,255,255,0.8);font-size:14px;margin-top:6px;">Meeting Summary</div>
          </div>

          <div style="padding:32px;">
            <p style="color:rgba(255,255,255,0.7);font-size:15px;margin:0 0 24px;">
              Hi <strong style="color:white;">${name}</strong>, here's your meeting summary.
            </p>

            <!-- Meta -->
            <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;margin-bottom:24px;">
              <div style="color:white;font-size:16px;font-weight:600;margin-bottom:12px;">${eventTitle}</div>
              <div style="color:rgba(255,255,255,0.5);font-size:13px;">⏱️ Duration: ${duration} minutes</div>
              <div style="color:rgba(255,255,255,0.5);font-size:13px;margin-top:6px;">👥 Participants: ${participants.join(", ")}</div>
            </div>

            <!-- Key Points -->
            ${keyPoints?.length ? `
            <div style="margin-bottom:24px;">
              <div style="color:white;font-size:14px;font-weight:600;margin-bottom:12px;">🎯 Key Points</div>
              ${keyPoints.map(point => `
                <div style="display:flex;gap:8px;margin-bottom:8px;">
                  <span style="color:#00d4ff;margin-top:2px;">•</span>
                  <span style="color:rgba(255,255,255,0.7);font-size:14px;line-height:1.6;">${point}</span>
                </div>
              `).join("")}
            </div>` : ""}

            <!-- Action Items -->
            ${actionItems?.length ? `
            <div style="margin-bottom:24px;">
              <div style="color:white;font-size:14px;font-weight:600;margin-bottom:12px;">✅ Action Items</div>
              ${actionItems.map(item => `
                <div style="display:flex;gap:8px;margin-bottom:8px;">
                  <span style="color:#10b981;margin-top:2px;">→</span>
                  <span style="color:rgba(255,255,255,0.7);font-size:14px;line-height:1.6;">${item}</span>
                </div>
              `).join("")}
            </div>` : ""}

            <!-- Transcript -->
            ${transcript ? `
            <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px;">
              <div style="color:white;font-size:14px;font-weight:600;margin-bottom:12px;">📝 Transcript</div>
              <div style="color:rgba(255,255,255,0.5);font-size:13px;line-height:1.8;white-space:pre-wrap;">${transcript}</div>
            </div>` : ""}
          </div>

          <!-- Footer -->
          <div style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
            <p style="color:rgba(255,255,255,0.3);font-size:12px;margin:0;">
              Powered by <strong style="color:rgba(255,255,255,0.5);">NexMeet ⚡</strong>
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"NexMeet ⚡" <${process.env.EMAIL_USER}>`,
    to,
    subject: `📋 Meeting Summary: ${eventTitle}`,
    html,
  });
}

// ─── 3. Send to multiple recipients ──────────────────────────
export async function sendSummaryToAll({ participants, eventTitle, duration, transcript, keyPoints, actionItems }) {
  const promises = participants.map(({ email, name }) =>
    sendMeetingSummary({
      to: email,
      name,
      eventTitle,
      duration,
      participants: participants.map((p) => p.name),
      transcript,
      keyPoints,
      actionItems,
    })
  );
  await Promise.all(promises);
  console.log(`✅ Summary sent to ${participants.length} participants`);
}