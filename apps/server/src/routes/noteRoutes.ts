import { Router } from "express";
import * as noteController from "../controllers/noteController.js";
import { optionalAuth, authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, noteController.listNotes);
router.post("/", authMiddleware, noteController.createNote);
router.get("/:noteId", optionalAuth, noteController.getNote);
router.patch("/:noteId", authMiddleware, noteController.updateNote);
router.delete("/:noteId", authMiddleware, noteController.deleteNote);
router.post("/:noteId/collaborators", authMiddleware, noteController.addCollaborator);

export default router;
