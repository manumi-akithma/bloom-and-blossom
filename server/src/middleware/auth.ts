import jwt from "jsonwebtoken";

import type {
  Request,
  Response,
  NextFunction,
} from "express";

import User from "../models/User.js";

// Get JWT secret

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or too short");
  }

  return secret;
}

// Create session token

export function createSessionToken(userId: string) {
  return jwt.sign(
    {},
    getJwtSecret(),
    {
      subject: userId,
      expiresIn: "1h",
      algorithm: "HS256",
      issuer: "bloom-and-blossom",
      audience: "bloom-customers",
    }
  );
}

// Verify authenticated user

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.cookies?.bloom_session;

  if (typeof token !== "string") {
    res.status(401).json({
      message: "Please log in first",
    });

    return;
  }

  let userId: string;

  try {
    const decoded = jwt.verify(
      token,
      getJwtSecret(),
      {
        algorithms: ["HS256"],
        issuer: "bloom-and-blossom",
        audience: "bloom-customers",
      }
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string"
    ) {
      throw new Error("Invalid token");
    }

    userId = decoded.sub;
  } catch {
    res.status(401).json({
      message: "Invalid or expired session",
    });

    return;
  }

  try {
    const user = await User.findById(userId)
      .select("name email role");

    if (!user) {
      res.status(401).json({
        message: "User not found",
      });

      return;
    }

    res.locals.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch {
    res.status(500).json({
      message: "Authentication failed",
    });
  }
}