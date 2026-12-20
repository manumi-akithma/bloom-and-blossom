import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";

import path from "node:path";
import { fileURLToPath } from "node:url";

import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

const app = express();

const PORT = Number(process.env.PORT || 5000);
const MONGODB_URI = process.env.MONGODB_URI;

const isProduction =
  process.env.NODE_ENV === "production";

const APP_ORIGIN =
  process.env.APP_ORIGIN ||
  "http://localhost:5173";

// Production Proxy

if (isProduction) {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

// Middleware

app.use(
  cors({
    origin: APP_ORIGIN,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// API Routes

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);

// Health Check

app.get("/api/health", (_req, res) => {
  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected
      ? "success"
      : "unavailable",

    message: connected
      ? "Backend server is running successfully"
      : "Database connection unavailable",

    database: connected
      ? "connected"
      : "disconnected",
  });
});

// Unknown API Routes

app.use("/api", (_req, res) => {
  res.status(404).json({
    message: "API route not found.",
  });
});

// Serve React Frontend in Production

if (isProduction) {

  const frontendPath = fileURLToPath(
    new URL("../../dist/", import.meta.url)
  );

  app.use(express.static(frontendPath));

  // React Router Fallback

  app.use((req, res, next) => {

    if (
      req.method !== "GET" ||
      !req.accepts("html")
    ) {
      next();
      return;
    }

    res.sendFile(
      path.join(frontendPath, "index.html")
    );

  });

} else {

  app.get("/", (_req, res) => {
    res.json({
      message: "Welcome to Bloom & Blossom API",
    });
  });

}

// Database Connection and Server Startup

async function startServer() {

  try {

    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    if (
      isProduction &&
      !process.env.APP_ORIGIN
    ) {
      throw new Error(
        "APP_ORIGIN is missing"
      );
    }

    await mongoose.connect(MONGODB_URI, {
      dbName: "bloom_and_blossom",
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      "MongoDB connected successfully"
    );

    const HOST = isProduction
      ? "0.0.0.0"
      : "127.0.0.1";

    app.listen(PORT, HOST, () => {

      console.log(
        `Bloom & Blossom server running on port ${PORT}`
      );

    });

  } catch (error) {

    console.error(
      "Server startup failed"
    );

    if (error instanceof Error) {

      console.error(
        "Error type:", error.name
      );

    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error
    ) {

      if (
        typeof error.code === "string" ||
        typeof error.code === "number"
      ) {

        console.error(
          "Error code:", error.code
        );

      }

    }

    process.exit(1);

  }

}

void startServer();