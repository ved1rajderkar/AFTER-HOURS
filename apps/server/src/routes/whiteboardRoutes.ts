import { Router } from "express";
import * as whiteboardController from "../controllers/whiteboardController.js";
import { optionalAuth, authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, whiteboardController.listWhiteboards);
router.post("/", authMiddleware, whiteboardController.createWhiteboard);
router.get("/:whiteboardId", optionalAuth, whiteboardController.getWhiteboard);
router.patch("/:whiteboardId", authMiddleware, whiteboardController.updateWhiteboard);
router.post("/:whiteboardId/elements", authMiddleware, whiteboardController.addElement);
router.delete("/:whiteboardId", authMiddleware, whiteboardController.deleteWhiteboard);

export default router;
