import { Router } from "express";
import * as meetingController from "../controllers/meetingController.js";
import { optionalAuth, authMiddleware } from "../middleware/auth.js";

const router = Router();

router.post("/", optionalAuth, meetingController.createMeeting);
router.get("/", authMiddleware, meetingController.listMeetings);
router.get("/:roomName", optionalAuth, meetingController.getMeeting);
router.patch("/:roomName", authMiddleware, meetingController.updateMeeting);
router.post("/:roomName/end", authMiddleware, meetingController.endMeeting);
router.delete("/:roomName", authMiddleware, meetingController.deleteMeeting);

export default router;
