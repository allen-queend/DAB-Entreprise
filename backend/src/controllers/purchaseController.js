import asyncHandler from "express-async-handler";
import Purchase from "../models/Purchase.js";
import Product from "../models/Product.js";
import { makeRef } from "../utils/helpers.js";

export const listPurchases = asyncHandler(async (_req, res) => {
  res.json(
    await Purchase.find()
      .populate("receivedBy")
      .populate("items.product")
      .sort("-createdAt")
  );
});

export const getPurchase = asyncHandler(async (req, res) => {
  const p = await Purchase.findById(req.params.id)
    .populate("receivedBy")
    .populate("items.product");
  if (!p) { res.status(404); throw new Error("Purchase not found"); }
  res.json(p);
});

export const createPurchase = asyncHandler(async (req, res) => {
  const { supplierName, items } = req.body;
  if (!supplierName || !Array.isArray(items) || items.length === 0) {
    res.status(400); throw new Error("supplierName and items are required");
  }
  const enriched = [];
  let total = 0;
  for (const it of items) {
    const product = await Product.findById(it.product);
    if (!product) { res.status(400); throw new Error(`Product ${it.product} not found`); }
    const unitCost = it.unitCost ?? product.costPrice;
    const subtotal = unitCost * it.quantity;
    total += subtotal;
    product.stockQuantity += it.quantity;
    if (it.unitCost) product.costPrice = unitCost;
    await product.save();
    enriched.push({ product: product._id, quantity: it.quantity, unitCost, subtotal });
  }
  const saved = await Purchase.create({
    referenceNumber: makeRef("PO"),
    supplierName,
    receivedBy: req.user._id,
    items: enriched,
    totalAmount: total,
    status: "received",
  });
  res.status(201).json(saved);
});
