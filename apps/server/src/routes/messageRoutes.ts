import { Router } from "express";
import * as messageController from "../controllers/messageController.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/:roomId", optionalAuth, messageController.getMessages);
router.post("/:roomId", optionalAuth, messageController.createMessage);
router.delete("/:roomId/:messageId", optionalAuth, messageController.deleteMessage);

export default router;
