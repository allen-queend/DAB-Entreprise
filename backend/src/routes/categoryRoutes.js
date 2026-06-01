import { Router } from "express";
import { listCategories, getCategory, createCategory, updateCategory, deleteCategory } from "../controllers/categoryController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").get(listCategories).post(authorize("administrator", "store_keeper"), createCategory);
router.route("/:id")
  .get(getCategory)
  .put(authorize("administrator", "store_keeper"), updateCategory)
  .delete(authorize("administrator"), deleteCategory);
export default router;
