// server.js
require("dotenv").config({ path: ".env.local" });
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");
const cron = require("node-cron");

const Room = require("./models/Room").default;
const connectDB = require("./lib/mongodb").default;

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(async () => {

  // ✅ Connect MongoDB
  await connectDB();
  console.log("✅ MongoDB connected for Socket Server");

  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // ─────────────────────────────────────────
  // Cron job
  // ─────────────────────────────────────────
  cron.schedule("* * * * *", async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/cron`);
      const data = await res.json();

      if (data.message !== "No reminders to send") {
        console.log("🔔 Cron:", data.message);
      }
    } catch (err) {
      console.error("❌ Cron error:", err.message);
    }
  });

  // ─────────────────────────────────────────
  // Memory stores
  // ─────────────────────────────────────────
  const rooms = new Map();
  const userSocketMap = new Map();

  io.on("connection", (socket) => {

    console.log(`✅ User connected: ${socket.id}`);

    // ─────────────────────────────────────────
    // JOIN ROOM
    // ─────────────────────────────────────────
    socket.on("join-room", async ({ roomId, userId, userName, userRole }) => {
      if (!userName) return;

      socket.join(roomId);
      userSocketMap.set(socket.id, { roomId, userId, userName, userRole });

      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Map());
      }

      const room = rooms.get(roomId);
      room.set(socket.id, { userId, userName, userRole, socketId: socket.id });

      const existingUsers = Array.from(room.values()).filter(
        (u) => u.socketId !== socket.id
      );

      socket.emit("existing-users", existingUsers);

      socket.to(roomId).emit("user-joined", {
        socketId: socket.id,
        userId,
        userName,
        userRole,
      });

      // Save participant in DB — only if not already active
      try {
        const alreadyActive = await Room.findOne({
          roomId,
          "participants.name": userName,
          "participants.leftAt": null,
        });

        if (!alreadyActive) {
          await Room.updateOne(
            { roomId },
            {
              $push: {
                participants: {
                  user: userId || null,
                  name: userName,
                  joinedAt: new Date(),
                  leftAt: null,
                },
              },
            }
          );
        }
      } catch (err) {
        console.error("❌ Failed to save participant:", err);
      }

      console.log(`👤 ${userName} joined room: ${roomId}`);
    });
    // ─────────────────────────────────────────
    // WEBRTC SIGNALING
    // ─────────────────────────────────────────
    socket.on("offer", ({ offer, to }) => {

      const sender = userSocketMap.get(socket.id);

      io.to(to).emit("offer", {
        offer,
        from: socket.id,
        userName: sender?.userName,
      });

    });

    socket.on("answer", ({ answer, to }) => {

      io.to(to).emit("answer", {
        answer,
        from: socket.id,
      });

    });

    socket.on("ice-candidate", ({ candidate, to }) => {

      io.to(to).emit("ice-candidate", {
        candidate,
        from: socket.id,
      });

    });

    // ─────────────────────────────────────────
    // CHAT
    // ─────────────────────────────────────────
    socket.on("send-message", ({ roomId, message, userName, timestamp }) => {

      io.to(roomId).emit("receive-message", {
        message,
        userName,
        timestamp,
        socketId: socket.id,
      });

    });

    // ─────────────────────────────────────────
    // MEDIA STATE
    // ─────────────────────────────────────────
    socket.on("media-state-change", ({ roomId, audioEnabled, videoEnabled }) => {

      socket.to(roomId).emit("peer-media-state-change", {
        socketId: socket.id,
        audioEnabled,
        videoEnabled,
      });

    });

    // ─────────────────────────────────────────
    // SCREEN SHARE
    // ─────────────────────────────────────────
    socket.on("screen-share-started", ({ roomId }) => {

      socket.to(roomId).emit("peer-screen-share-started", {
        socketId: socket.id,
      });

    });

    socket.on("screen-share-stopped", ({ roomId }) => {

      socket.to(roomId).emit("peer-screen-share-stopped", {
        socketId: socket.id,
      });

    });

    // ─────────────────────────────────────────
    // RAISE HAND
    // ─────────────────────────────────────────
    socket.on("raise-hand", ({ roomId, userName, isHandRaised }) => {
      socket.to(roomId).emit("peer-raised-hand", {
        socketId: socket.id,   // ✅ ensure correct sender
        userName,
        isHandRaised,
      });
    });

    // ─────────────────────────────────────────
    // END MEETING
    // ─────────────────────────────────────────
    socket.on("end-meeting", async ({ roomId }) => {

      const user = userSocketMap.get(socket.id);

      if (!user || user.roomId !== roomId) {
        console.warn(`⚠️ end-meeting ignored`);
        return;
      }

      if (user.userRole !== "host") {
        console.warn("⚠️ Only host can end meeting");
        return;
      }

      console.log(`🛑 Host ended meeting: ${roomId}`);

      io.to(roomId).emit("meeting-ended", { roomId });

      rooms.delete(roomId);

      try {

        await Room.updateOne(
          { roomId },
          {
            $set: {
              endedAt: new Date(),
              isActive: false,
              "participants.$[active].leftAt": new Date(),  // ← set leftAt for all still-in-room
            },
          },
          {
            arrayFilters: [{ "active.leftAt": null }],  // ← only those who haven't left
          }
        );

        console.log(`📦 Room ${roomId} marked ended in DB`);

      } catch (err) {
        console.error("❌ Failed to update room:", err);
      }

    });

    // ─────────────────────────────────────────
    // LEAVE ROOM (explicit leave button)
    // ─────────────────────────────────────────
    socket.on("leave-room", async () => {
      const user = userSocketMap.get(socket.id);
      if (!user) return;

      const { roomId, userName } = user;
      const room = rooms.get(roomId);

      if (room) {
        room.delete(socket.id);
        if (room.size === 0) rooms.delete(roomId);
      }

      try {
        await Room.updateOne(
          {
            roomId,
            "participants.name": userName,
            "participants.leftAt": null,
          },
          { $set: { "participants.$.leftAt": new Date() } }
        );
      } catch (err) {
        console.error("❌ Failed to update leave:", err);
      }

      socket.to(roomId).emit("user-left", {
        socketId: socket.id,
        userName,
      });

      userSocketMap.delete(socket.id);
      socket.leave(roomId);
      console.log(`🚪 ${userName} left room: ${roomId}`);
    });
    // ─────────────────────────────────────────
    // DISCONNECT
    // ─────────────────────────────────────────
    socket.on("disconnect", async () => {

      const user = userSocketMap.get(socket.id);

      if (!user) return;

      const { roomId, userName } = user;
      const room = rooms.get(roomId);

      if (room) {
        room.delete(socket.id);
        if (room.size === 0) rooms.delete(roomId);
      }

      try {

        await Room.updateOne(
          {
            roomId,
            "participants.name": userName,
            "participants.leftAt": null,
          },
          {
            $set: {
              "participants.$.leftAt": new Date(),
            },
          }
        );

      } catch (err) {
        console.error("❌ Failed to update leave:", err);
      }

      socket.to(roomId).emit("user-left", {
        socketId: socket.id,
        userName,
      });

      userSocketMap.delete(socket.id);

      console.log(`❌ ${userName} disconnected from room: ${roomId}`);

    });

  });

  // ─────────────────────────────────────────
  // START SERVER
  // ─────────────────────────────────────────
  httpServer.listen(3000, () => {
    console.log("🚀 NexMeet running at http://localhost:3000");
  });

});