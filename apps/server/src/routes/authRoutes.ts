import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authMiddleware, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/register", authController.register);
router.post("/verify", authController.verify);
router.get("/me", authMiddleware, authController.me);
router.get("/users", authMiddleware, adminOnly, authController.listUsers);
router.patch("/users/:userId/role", authMiddleware, adminOnly, authController.updateUserRole);
router.delete("/users/:userId", authMiddleware, adminOnly, authController.deleteUser);

export default router;
