import { Router } from "express";
import { listCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer } from "../controllers/customerController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").get(listCustomers).post(authorize("administrator", "sales_manager"), createCustomer);
router.route("/:id")
  .get(getCustomer)
  .put(authorize("administrator", "sales_manager"), updateCustomer)
  .delete(authorize("administrator"), deleteCustomer);
export default router;
