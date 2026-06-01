import { Router } from "express";
import { listSales, getSale, createSale } from "../controllers/saleController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").get(listSales).post(authorize("administrator", "sales_manager"), createSale);
router.get("/:id", getSale);
export default router;
