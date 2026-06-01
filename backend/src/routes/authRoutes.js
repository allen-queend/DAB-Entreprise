import { Router } from "express";
import { register, login, me, roles } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/roles", roles);
router.get("/me", protect, me);
export default router;
