import { Router } from "express";
import { overview, dailyRevenue, topProducts } from "../controllers/reportController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/overview", overview);
router.get("/daily-revenue", dailyRevenue);
router.get("/top-products", topProducts);
export default router;
