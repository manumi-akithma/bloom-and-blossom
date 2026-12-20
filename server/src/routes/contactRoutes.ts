import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import ContactMessage from "../models/ContactMessage.js";

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many messages. Please try again later.",
  },
});

const subjects = [
  "General Inquiry",
  "Product Inquiry",
  "Special Occasion",
  "Order Support",
  "Other",
] as const;

router.post("/", contactLimiter, async (req, res) => {
  try {

    const origin = req.get("origin");

    const allowedOrigin =
      process.env.APP_ORIGIN ||
      "http://localhost:5173";

    if (origin && origin !== allowedOrigin) {
      res.status(403).json({
        message: "Invalid request origin.",
      });
      return;
    }

    if (!req.is("application/json")) {
      res.status(415).json({
        message: "JSON request required.",
      });
      return;
    }

    const {
      name,
      email,
      subject,
      message,
    } = req.body ?? {};

    const validSubject = subjects.find(
      (value) => value === subject
    );

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100 ||

      typeof email !== "string" ||
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||

      !validSubject ||

      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 2000
    ) {
      res.status(400).json({
        message: "Please enter valid contact details.",
      });
      return;
    }

    await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: validSubject,
      message: message.trim(),
    });

    res.status(201).json({
      message: "Your message has been saved successfully.",
    });

  } catch {

    res.status(500).json({
      message: "Unable to save your message. Please try again.",
    });

  }
});

export default router;