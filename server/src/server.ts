import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();

const PORT = Number(process.env.PORT || 5000);
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());
app.use(cookieParser());
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);

// Home Route
app.get("/", (_req, res) => {
  res.json({
    message: "Welcome to Bloom & Blossom API",
  });
});

// Health Check Route
app.get("/api/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? "success" : "unavailable",
    message: "Backend server is running successfully",
    database: connected ? "connected" : "disconnected",
  });
});

// Database Connection and Server Startup
async function startServer() {
  try {
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(MONGODB_URI, {
      dbName: "bloom_and_blossom",
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully");

    app.listen(PORT, "127.0.0.1", () => {
      console.log(
        `Bloom & Blossom server running on http://127.0.0.1:${PORT}`
      );
    });
 } catch (error) {
  console.error("Database connection failed");

  if (error instanceof Error) {
    console.error("Error type:", error.name);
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
      console.error("Error code:", error.code);
    }
  }

  process.exit(1);
}
}

void startServer();