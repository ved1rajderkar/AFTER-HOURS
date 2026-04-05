import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { Meeting } from "./models/meeting";
import { AccessToken } from "livekit-server-sdk";
import { StatusCodes } from "http-status-codes";
dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
const PORT = Number(process.env.PORT ?? 4000);
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017/productivity-hub";
const LIVEKIT_URL = process.env.LIVEKIT_URL ?? "http://localhost:7880";
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY ?? "";
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET ?? "";
if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    console.warn("LIVEKIT_API_KEY and LIVEKIT_API_SECRET are required for meeting token generation");
}
mongoose.connect(MONGODB_URI).then(() => {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
});
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.post("/api/meetings", async (req, res) => {
    const { title, roomName, guestAccess = true } = req.body;
    if (!title || !roomName) {
        return res.status(StatusCodes.BAD_REQUEST).json({ message: "title and roomName are required" });
    }
    try {
        const meeting = await Meeting.create({ title, roomName, guestAccess });
        return res.status(StatusCodes.CREATED).json(meeting);
    }
    catch (err) {
        if (err.code === 11000) {
            return res.status(StatusCodes.CONFLICT).json({ message: "Meeting with this roomName already exists" });
        }
        console.error(err);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Error creating meeting" });
    }
});
app.get("/api/meetings/:roomName", async (req, res) => {
    const { roomName } = req.params;
    const meeting = await Meeting.findOne({ roomName });
    if (!meeting) {
        return res.status(StatusCodes.NOT_FOUND).json({ message: "Meeting not found" });
    }
    return res.json(meeting);
});
app.get("/api/livekit/token", async (req, res) => {
    const roomName = String(req.query.roomName || "default-room");
    const identity = String(req.query.identity || `guest-${Math.floor(Math.random() * 10000)}`);
    if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "LiveKit keys are not configured" });
    }
    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, { identity });
    const grant = { room: roomName, roomJoin: true };
    at.addGrant(grant);
    const token = at.toJwt();
    res.json({ token, url: LIVEKIT_URL, roomName, identity });
});
app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
