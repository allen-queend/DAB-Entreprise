import mongoose from "mongoose";

const purchaseItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitCost: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const purchaseSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String, required: true, unique: true },
    supplierName: { type: String, required: true, trim: true },
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [purchaseItemSchema], default: [] },
    totalAmount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["received", "pending", "cancelled"], default: "received" },
  },
  { timestamps: true }
);

export default mongoose.model("Purchase", purchaseSchema);
