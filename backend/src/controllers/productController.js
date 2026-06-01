import asyncHandler from "express-async-handler";
import Product from "../models/Product.js";

export const listProducts = asyncHandler(async (_req, res) => {
  res.json(await Product.find().populate("category").sort("-createdAt"));
});

export const getProduct = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id).populate("category");
  if (!p) { res.status(404); throw new Error("Product not found"); }
  res.json(p);
});

export const createProduct = asyncHandler(async (req, res) => {
  res.status(201).json(await Product.create(req.body));
});

export const updateProduct = asyncHandler(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!p) { res.status(404); throw new Error("Product not found"); }
  res.json(p);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) { res.status(404); throw new Error("Product not found"); }
  res.json({ message: "Product deleted" });
});

export const lowStock = asyncHandler(async (_req, res) => {
  const products = await Product.find().populate("category");
  res.json(products.filter((p) => p.stockQuantity <= p.reorderLevel));
});
