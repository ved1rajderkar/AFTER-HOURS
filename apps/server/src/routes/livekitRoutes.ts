import { Router, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { generateLiveKitToken } from "../services/livekitService.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/token", optionalAuth, async (req: Request, res: Response) => {
  const roomName = String(req.query.roomName || "default-room");
  const identity = String(req.query.identity || `guest-${Math.floor(Math.random() * 10000)}`);

  if (!process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "LiveKit keys are not configured" });
  }

  try {
    const { token, url } = await generateLiveKitToken({
      identity,
      roomName,
      isAdmin: req.userRole === "admin",
    });
    res.json({ token, url, roomName, identity, isAdmin: req.userRole === "admin" });
  } catch (err: any) {
    console.error("Token generation error:", err);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Failed to generate token" });
  }
});

export default router;
