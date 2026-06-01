import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import { makeRef } from "../utils/helpers.js";

export const listSales = asyncHandler(async (_req, res) => {
  res.json(
    await Sale.find()
      .populate("customer cashier")
      .populate("items.product")
      .sort("-createdAt")
  );
});

export const getSale = asyncHandler(async (req, res) => {
  const s = await Sale.findById(req.params.id)
    .populate("customer cashier")
    .populate("items.product");
  if (!s) { res.status(404); throw new Error("Sale not found"); }
  res.json(s);
});

// Create sale + decrement stock atomically (best-effort transaction; falls back if no replica set)
export const createSale = asyncHandler(async (req, res) => {
  const { customer, items, paymentMethod } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400); throw new Error("Sale must include at least one item");
  }

  const session = await mongoose.startSession();
  let saved;
  try {
    await session.withTransaction(async () => {
      const enriched = [];
      let total = 0;
      for (const it of items) {
        const product = await Product.findById(it.product).session(session);
        if (!product) throw new Error(`Product ${it.product} not found`);
        if (product.stockQuantity < it.quantity)
          throw new Error(`Insufficient stock for ${product.name}`);
        const unitPrice = it.unitPrice ?? product.sellingPrice;
        const subtotal = unitPrice * it.quantity;
        total += subtotal;
        product.stockQuantity -= it.quantity;
        await product.save({ session });
        enriched.push({ product: product._id, quantity: it.quantity, unitPrice, subtotal });
      }
      const docs = await Sale.create(
        [{
          invoiceNumber: makeRef("INV"),
          customer: customer || undefined,
          cashier: req.user._id,
          items: enriched,
          totalAmount: total,
          paymentMethod: paymentMethod || "cash",
          status: "paid",
        }],
        { session }
      );
      saved = docs[0];
    });
  } catch (err) {
    // Standalone Mongo (no transactions) — retry without session
    if (err?.message?.includes("Transaction") || err?.codeName === "IllegalOperation") {
      const enriched = [];
      let total = 0;
      for (const it of items) {
        const product = await Product.findById(it.product);
        if (!product) { res.status(400); throw new Error(`Product ${it.product} not found`); }
        if (product.stockQuantity < it.quantity) {
          res.status(400); throw new Error(`Insufficient stock for ${product.name}`);
        }
        const unitPrice = it.unitPrice ?? product.sellingPrice;
        const subtotal = unitPrice * it.quantity;
        total += subtotal;
        product.stockQuantity -= it.quantity;
        await product.save();
        enriched.push({ product: product._id, quantity: it.quantity, unitPrice, subtotal });
      }
      saved = await Sale.create({
        invoiceNumber: makeRef("INV"),
        customer: customer || undefined,
        cashier: req.user._id,
        items: enriched,
        totalAmount: total,
        paymentMethod: paymentMethod || "cash",
        status: "paid",
      });
    } else {
      throw err;
    }
  } finally {
    session.endSession();
  }

  res.status(201).json(saved);
});
