import asyncHandler from "express-async-handler";
import User from "../models/User.js";

export const listUsers = asyncHandler(async (_req, res) => {
  res.json(await User.find().sort("-createdAt"));
});

export const createUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, role } = req.body;
  const user = await User.create({ fullName, email, password, role });
  res.status(201).json(user);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error("User not found"); }
  const { fullName, email, role, isActive, password } = req.body;
  if (fullName !== undefined) user.fullName = fullName;
  if (email !== undefined) user.email = email;
  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  if (password) user.password = password;
  await user.save();
  res.json(user);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) { res.status(404); throw new Error("User not found"); }
  res.json({ message: "User deleted" });
});
