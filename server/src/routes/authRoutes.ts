import { Router } from "express";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";

import User from "../models/User.js";
import {
  createSessionToken,
  requireAuth,
} from "../middleware/auth.js";

const router = Router();

// Limit registration requests

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many registration attempts. Try again later.",
  },
});

// Register User

router.post(
  "/register",
  registerLimiter,
  async (req, res) => {
    try {
      const { name, email, password } =
        req.body ?? {};

      // Validate input types

      if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
      ) {
        res.status(400).json({
          message: "All fields are required",
        });

        return;
      }

      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();

      // Validate name

      if (
        cleanName.length < 2 ||
        cleanName.length > 100
      ) {
        res.status(400).json({
          message: "Please enter a valid name",
        });

        return;
      }

      // Validate email

      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        !emailPattern.test(cleanEmail) ||
        cleanEmail.length > 254
      ) {
        res.status(400).json({
          message: "Please enter a valid email",
        });

        return;
      }

      // Validate password

      if (
        password.length < 12 ||
        Buffer.byteLength(password, "utf8") > 72
      ) {
        res.status(400).json({
          message:
            "Password must contain at least 12 characters and must not exceed 72 bytes",
        });

        return;
      }

      // Ensure database indexes exist

      await User.init();

      // Check existing user

      const existingUser = await User.findOne({
        email: cleanEmail,
      });

      if (existingUser) {
        res.status(409).json({
          message: "An account with this email already exists",
        });

        return;
      }

      // Hash password

      const passwordHash = await bcrypt.hash(
        password,
        12
      );

      // Create customer account

      const user = await User.create({
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        role: "customer",
      });

      res.status(201).json({
        message: "Account created successfully",

        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        res.status(409).json({
          message: "An account with this email already exists",
        });

        return;
      }

      res.status(500).json({
        message: "Registration failed. Please try again.",
      });
    }
  }
);
// Login request limiter

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many login attempts. Try again later.",
  },
});

// Login User

router.post(
  "/login",
  loginLimiter,
  async (req, res) => {
    try {
      const { email, password } =
        req.body ?? {};

      if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        email.length > 254 ||
        !password ||
        Buffer.byteLength(password, "utf8") > 72
      ) {
        res.status(400).json({
          message: "Email and password are required",
        });

        return;
      }

      const cleanEmail = email.trim().toLowerCase();

      const user = await User.findOne({
        email: cleanEmail,
      }).select("+passwordHash");

      if (!user) {
        res.status(401).json({
          message: "Invalid email or password",
        });

        return;
      }

      const passwordMatches = await bcrypt.compare(
        password,
        user.passwordHash
      );

      if (!passwordMatches) {
        res.status(401).json({
          message: "Invalid email or password",
        });

        return;
      }

      const token = createSessionToken(
        user._id.toString()
      );

      res.cookie("bloom_session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 1000,
        path: "/api",
      });

      res.status(200).json({
        message: "Login successful",

        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch {
      res.status(500).json({
        message: "Login failed. Please try again.",
      });
    }
  }
);

// Get logged-in user

router.get("/me", requireAuth, (_req, res) => {
  res.status(200).json({
    user: res.locals.user,
  });
});

// Logout User

router.post("/logout", (_req, res) => {
  res.clearCookie("bloom_session", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
  });

  res.status(200).json({
    message: "Logged out successfully",
  });
});
export default router;