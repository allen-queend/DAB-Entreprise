import { Router } from "express";
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct, lowStock } from "../controllers/productController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/low-stock", lowStock);
router.route("/").get(listProducts).post(authorize("administrator", "store_keeper"), createProduct);
router.route("/:id")
  .get(getProduct)
  .put(authorize("administrator", "store_keeper"), updateProduct)
  .delete(authorize("administrator"), deleteProduct);
export default router;
