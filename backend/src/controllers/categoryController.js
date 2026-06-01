import asyncHandler from "express-async-handler";
import Category from "../models/Category.js";

export const listCategories = asyncHandler(async (_req, res) => {
  res.json(await Category.find().sort("name"));
});

export const getCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) { res.status(404); throw new Error("Category not found"); }
  res.json(cat);
});

export const createCategory = asyncHandler(async (req, res) => {
  res.status(201).json(await Category.create(req.body));
});

export const updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!cat) { res.status(404); throw new Error("Category not found"); }
  res.json(cat);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndDelete(req.params.id);
  if (!cat) { res.status(404); throw new Error("Category not found"); }
  res.json({ message: "Category deleted" });
});
