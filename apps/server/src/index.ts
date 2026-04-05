import express from "express";
import cors from "cors";
import http from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
import { Meeting } from "./models/meeting.js";
import { Message } from "./models/message.js";
import { transcribeWithParakeet } from "./services/nvidiaService.js";
import meetingRoutes from "./routes/meetingRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import channelRoutes from "./routes/channelRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import whiteboardRoutes from "./routes/whiteboardRoutes.js";
import livekitRoutes from "./routes/livekitRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { errorHandler } from "./middleware/auth.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

const PORT = Number(process.env.PORT ?? 4000);
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017/productivity-hub";

mongoose.connect(MONGODB_URI).then(() => {
  console.log("Connected to MongoDB");
}).catch((err) => {
  console.error("MongoDB connection error", err);
  process.exit(1);
});

app.get("/health", (_req: any, res: any) => res.json({ status: "ok" }));

app.use("/api/meetings", meetingRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/channels", channelRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/whiteboards", whiteboardRoutes);
app.use("/api/livekit", livekitRoutes);
app.use("/api/auth", authRoutes);

app.use(errorHandler);

// Track users per meeting room
const roomUsers: Record<string, Set<string>> = {};

io.on("connection", (socket: Socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("chat:join", async (data: { roomId: string; userName?: string }) => {
    const { roomId, userName } = data;
    socket.join(roomId);
    if (!roomUsers[roomId]) roomUsers[roomId] = new Set();
    roomUsers[roomId].add(socket.id);
    socket.data.roomId = roomId;
    socket.data.userName = userName || "Guest";
    io.to(roomId).emit("chat:user-joined", { userId: socket.id, userName: socket.data.userName });
    console.log(`[${roomId}] ${socket.data.userName} joined (${roomUsers[roomId].size} online)`);
  });

  socket.on("chat:leave", (data: { roomId: string }) => {
    const { roomId } = data;
    socket.leave(roomId);
    if (roomUsers[roomId]) {
      roomUsers[roomId].delete(socket.id);
      if (roomUsers[roomId].size === 0) {
        delete roomUsers[roomId];
        // Auto-end meeting when everyone leaves
        Meeting.findOneAndUpdate({ roomName: roomId }, { status: "ended", endedAt: new Date() }).catch(() => {});
        console.log(`[${roomId}] Room ended - everyone left`);
      }
    }
    io.to(roomId).emit("chat:user-left", { userId: socket.id });
  });

  socket.on("dm:join", async (data: { fromId: string; toId: string; fromName: string; toName: string }) => {
    const dmRoomId = [data.fromId, data.toId].sort().join("-dm-");
    socket.join(dmRoomId);
    if (!roomUsers[dmRoomId]) roomUsers[dmRoomId] = new Set();
    roomUsers[dmRoomId].add(socket.id);
    socket.data.dmRoomId = dmRoomId;
  });

  socket.on("dm:leave", (data: { dmRoomId: string }) => {
    socket.leave(data.dmRoomId);
    if (roomUsers[data.dmRoomId]) {
      roomUsers[data.dmRoomId].delete(socket.id);
      if (roomUsers[data.dmRoomId].size === 0) delete roomUsers[data.dmRoomId];
    }
  });

  socket.on("dm:message", async (data: { fromId: string; toId: string; fromName: string; toName: string; content: string }) => {
    const dmRoomId = [data.fromId, data.toId].sort().join("-dm-");
    try {
      const message = await Message.create({
        roomId: dmRoomId,
        senderId: data.fromId,
        senderName: data.fromName,
        content: data.content,
        type: "dm",
      });
      io.to(dmRoomId).emit("dm:message", message);
    } catch (err) {
      console.error("Failed to save DM:", err);
      socket.emit("dm:error", { message: "Failed to send message" });
    }
  });

  socket.on("dm:typing", (data: { dmRoomId: string; userId: string; isTyping: boolean }) => {
    socket.to(data.dmRoomId).emit("dm:typing", { userId: data.userId, isTyping: data.isTyping });
  });

  socket.on("call:invite", (data: { fromId: string; fromName: string; toId: string }) => {
    io.to(data.toId).emit("call:incoming", { fromId: data.fromId, fromName: data.fromName });
  });

  socket.on("call:accept", (data: { fromId: string; toId: string; roomName: string }) => {
    io.to(data.fromId).emit("call:accepted", { toId: data.toId, roomName: data.roomName });
  });

  socket.on("call:decline", (data: { fromId: string; toId: string }) => {
    io.to(data.fromId).emit("call:declined", { toId: data.toId });
  });

  socket.on("user:updateName", (data: { userId: string; newName: string }) => {
    socket.data.userName = data.newName;
    const roomId = socket.data.roomId;
    if (roomId) {
      io.to(roomId).emit("user:nameChanged", { userId: data.userId, newName: data.newName });
    }
  });

  socket.on("chat:message", async (data: { roomId: string; senderId: string; senderName: string; content: string; type?: string }) => {
    const { roomId, senderId, senderName, content, type = "text" } = data;
    try {
      const message = await Message.create({ roomId, senderId, senderName, content, type });
      io.to(roomId).emit("chat:message", message);
    } catch (err) {
      console.error("Failed to save message:", err);
      socket.emit("chat:error", { message: "Failed to send message" });
    }
  });

  socket.on("chat:typing", (data: { roomId: string; userId: string; isTyping: boolean }) => {
    const { roomId, userId, isTyping } = data;
    socket.to(roomId).emit("chat:typing", { userId, isTyping });
  });

  socket.on("chat:delete", async (data: { roomId: string; messageId: string }) => {
    const { roomId, messageId } = data;
    try {
      await Message.findByIdAndDelete(messageId);
      io.to(roomId).emit("chat:deleted", { messageId });
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  });

  socket.on("scratchpad:stroke", (data: { roomId: string; stroke: any }) => {
    socket.to(data.roomId).emit("scratchpad:stroke", data.stroke);
  });

  socket.on("scratchpad:clear", (data: { roomId: string }) => {
    socket.to(data.roomId).emit("scratchpad:clear");
  });

  socket.on("notes:sync", (data: { roomId: string; content: string; userId: string }) => {
    socket.to(data.roomId).emit("notes:sync", { content: data.content, userId: data.userId });
  });

  socket.on("hand:raise", (data: { roomId: string; userId: string; userName: string }) => {
    io.to(data.roomId).emit("hand:raised", { userId: data.userId, userName: data.userName, timestamp: Date.now() });
  });

  socket.on("hand:lower", (data: { roomId: string; userId: string }) => {
    io.to(data.roomId).emit("hand:lowered", { userId: data.userId });
  });

  socket.on("hand:clear", (data: { roomId: string }) => {
    io.to(data.roomId).emit("hand:cleared");
  });

  socket.on("emoji:react", (data: { roomId: string; emoji: string; userId: string; x: number }) => {
    io.to(data.roomId).emit("emoji:rain", { emoji: data.emoji, userId: data.userId, x: data.x, timestamp: Date.now() });
  });

  socket.on("soundboard:play", (data: { roomId: string; sound: string; userId: string }) => {
    io.to(data.roomId).emit("soundboard:trigger", { sound: data.sound, userId: data.userId });
  });

  socket.on("whiteboard:update", (data: { whiteboardId: string; element: any }) => {
    const { whiteboardId, element } = data;
    socket.to(whiteboardId).emit("whiteboard:update", { element, updatedBy: socket.id });
  });

  socket.on("whiteboard:clear", (data: { whiteboardId: string }) => {
    const { whiteboardId } = data;
    socket.to(whiteboardId).emit("whiteboard:clear", { clearedBy: socket.id });
  });

  socket.on("presence:join", (data: { roomId: string; userId: string }) => {
    const { roomId, userId } = data;
    socket.join(roomId);
    socket.to(roomId).emit("presence:join", { userId });
  });

  socket.on("presence:leave", (data: { roomId: string; userId: string }) => {
    const { roomId, userId } = data;
    socket.leave(roomId);
    socket.to(roomId).emit("presence:leave", { userId });
  });

  socket.on("admin:kick", (data: { roomId: string; targetSocketId: string; adminId: string }) => {
    const target = io.sockets.sockets.get(data.targetSocketId);
    if (target) {
      target.emit("admin:kicked", { kickedBy: data.adminId });
      target.leave(data.roomId);
      io.to(data.roomId).emit("user:left", { userId: data.targetSocketId, kicked: true });
    }
  });

  socket.on("admin:mute", (data: { roomId: string; targetSocketId: string; adminId: string }) => {
    const target = io.sockets.sockets.get(data.targetSocketId);
    if (target) {
      target.emit("admin:muted", { mutedBy: data.adminId });
    }
  });

  socket.on("admin:unmute", (data: { roomId: string; targetSocketId: string; adminId: string }) => {
    const target = io.sockets.sockets.get(data.targetSocketId);
    if (target) {
      target.emit("admin:unmuted", { unmutedBy: data.adminId });
    }
  });

  socket.on("admin:cameraOff", (data: { roomId: string; targetSocketId: string; adminId: string }) => {
    const target = io.sockets.sockets.get(data.targetSocketId);
    if (target) {
      target.emit("admin:cameraOff", { by: data.adminId });
    }
  });

  socket.on("admin:cameraOn", (data: { roomId: string; targetSocketId: string; adminId: string }) => {
    const target = io.sockets.sockets.get(data.targetSocketId);
    if (target) {
      target.emit("admin:cameraOn", { by: data.adminId });
    }
  });

  socket.on("caption:audio", async (data: { roomId: string; audioBase64: string }) => {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) return;
    try {
      const buffer = Buffer.from(data.audioBase64, "base64");
      const result = await transcribeWithParakeet(buffer);
      if (result.text.trim()) {
        io.to(data.roomId).emit("caption:result", {
          text: result.text,
          speaker: "Speaker",
          timestamp: Date.now(),
        });
      }
    } catch (err) {
      // Silently fail for individual chunks
    }
  });

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
    // Clean up from all rooms
    for (const [roomId, users] of Object.entries(roomUsers)) {
      if (users.has(socket.id)) {
        users.delete(socket.id);
        io.to(roomId).emit("chat:user-left", { userId: socket.id });
        if (users.size === 0) {
          delete roomUsers[roomId];
          // Auto-end meeting
          Meeting.findOneAndUpdate({ roomName: roomId }, { status: "ended", endedAt: new Date() }).catch(() => {});
          console.log(`[${roomId}] Room auto-ended - everyone left`);
        } else {
          console.log(`[${roomId}] ${users.size} remaining`);
        }
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
