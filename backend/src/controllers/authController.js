import asyncHandler from "express-async-handler";
import User, { ROLES } from "../models/User.js";
import { generateToken } from "../utils/helpers.js";

// @desc   Register a new user (with chosen role). Does NOT log the user in —
//         they must sign in afterwards with their credentials.
// @route  POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, role } = req.body;

  if (!fullName || !email || !password) {
    res.status(400);
    throw new Error("Full name, email and password are required");
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }

  const chosenRole = ROLES.includes(role) ? role : "store_keeper";

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    password,
    role: chosenRole,
  });

  // Intentionally NO token returned — user must log in next.
  res.status(201).json({
    success: true,
    message: "Account created successfully. Please sign in to continue.",
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    },
  });
});

// @desc   Login
// @route  POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }
  res.json({
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    token: generateToken(user._id),
  });
});

// @desc   Current user profile
// @route  GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

// @desc   List allowed roles (used by the signup form)
// @route  GET /api/auth/roles
export const roles = (_req, res) => res.json(ROLES);
