import { Router } from "express";
import * as channelController from "../controllers/channelController.js";
import { optionalAuth, authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, channelController.listChannels);
router.post("/", authMiddleware, channelController.createChannel);
router.get("/:channelId", optionalAuth, channelController.getChannel);
router.patch("/:channelId", authMiddleware, channelController.updateChannel);
router.delete("/:channelId", authMiddleware, channelController.deleteChannel);
router.post("/:channelId/members", authMiddleware, channelController.addMember);
router.delete("/:channelId/members", authMiddleware, channelController.removeMember);

export default router;
