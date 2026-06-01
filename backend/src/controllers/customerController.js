import asyncHandler from "express-async-handler";
import Customer from "../models/Customer.js";

export const listCustomers = asyncHandler(async (_req, res) => {
  res.json(await Customer.find().sort("-createdAt"));
});
export const getCustomer = asyncHandler(async (req, res) => {
  const c = await Customer.findById(req.params.id);
  if (!c) { res.status(404); throw new Error("Customer not found"); }
  res.json(c);
});
export const createCustomer = asyncHandler(async (req, res) => {
  res.status(201).json(await Customer.create(req.body));
});
export const updateCustomer = asyncHandler(async (req, res) => {
  const c = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!c) { res.status(404); throw new Error("Customer not found"); }
  res.json(c);
});
export const deleteCustomer = asyncHandler(async (req, res) => {
  const c = await Customer.findByIdAndDelete(req.params.id);
  if (!c) { res.status(404); throw new Error("Customer not found"); }
  res.json({ message: "Customer deleted" });
});
