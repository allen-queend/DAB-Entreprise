import { Router } from "express";
import { listPurchases, getPurchase, createPurchase } from "../controllers/purchaseController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").get(listPurchases).post(authorize("administrator", "store_keeper"), createPurchase);
router.get("/:id", getPurchase);
export default router;
