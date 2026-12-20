import { Router } from "express";
import mongoose from "mongoose";

import Product from "../models/Product.js";
import User from "../models/User.js";
import Order from "../models/Order.js";

import { requireAuth } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = Router();

// Protect All Admin Routes

router.use(requireAuth, requireAdmin);

// Check Admin Access

router.get("/check", (_req, res) => {
  res.status(200).json({
    message: "Admin access granted.",
    user: res.locals.user,
  });
});

// Dashboard Statistics

router.get("/dashboard", async (_req, res) => {
  try {

    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      pendingOrders,
      lowStockProducts,
      orderValue,
      recentOrders,
    ] = await Promise.all([

      Product.countDocuments(),

      User.countDocuments({
        role: "customer",
      }),

      Order.countDocuments(),

      Order.countDocuments({
        status: "pending",
      }),

      Product.countDocuments({
        active: { $ne: false },
        stock: { $lte: 5 },
      }),

      Order.aggregate([
        {
          $match: {
            status: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$total" },
          },
        },
      ]),

      Order.find()
        .select(
          "fullName total status createdAt paymentStatus"
        )
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

    ]);

    res.status(200).json({
      totalProducts,
      totalCustomers,
      totalOrders,
      pendingOrders,
      lowStockProducts,
      totalOrderValue: orderValue[0]?.total || 0,
      recentOrders,
    });

  } catch {

    res.status(500).json({
      message: "Unable to load dashboard statistics.",
    });

  }
});

// Get All Products - Admin

router.get("/products", async (_req, res) => {
  try {

    const products = await Product.find()
      .select(
        "id name category price image stock active -_id"
      )
      .sort({ id: 1 })
      .lean();

    res.status(200).json(products);

  } catch {

    res.status(500).json({
      message: "Failed to load products.",
    });

  }
});

// Update Product Price and Stock

router.patch("/products/:id", async (req, res) => {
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

    const id = Number(req.params.id);

    const {
      price,
      stock,
      expectedStock,
      expectedPrice,
    } = req.body ?? {};

    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      !Number.isSafeInteger(price) ||
      price < 1 ||
      price > 10000000 ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      stock > 100000 ||
      !Number.isSafeInteger(expectedStock) ||
      expectedStock < 0 ||
      !Number.isSafeInteger(expectedPrice) ||
      expectedPrice < 0
    ) {
      res.status(400).json({
        message: "Invalid product price or stock.",
      });
      return;
    }

    const product = await Product.findOneAndUpdate(
      {
        id,
        stock: expectedStock,
        price: expectedPrice,
      },
      {
        $set: {
          price,
          stock,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "id name category price image stock active -_id"
    );

    if (!product) {
      res.status(409).json({
        message:
          "Product changed or no longer exists. Refresh and try again.",
      });
      return;
    }

    res.status(200).json({
      message: "Product updated successfully.",
      product,
    });

  } catch {

    res.status(500).json({
      message: "Failed to update product.",
    });

  }
});

// Add New Product

router.post("/products", async (req, res) => {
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
      category,
      price,
      image,
      stock,
    } = req.body ?? {};

    const categories = [
      "Roses",
      "Tulips",
      "Lilies",
      "Mixed",
    ];

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 100 ||
      !categories.includes(category) ||
      !Number.isSafeInteger(price) ||
      price < 1 ||
      price > 10000000 ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      stock > 100000 ||
      typeof image !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}\.(jpg|jpeg|png|webp)$/i.test(image)
    ) {
      res.status(400).json({
        message: "Invalid product information.",
      });
      return;
    }

    await Product.init();

    const lastProduct = await Product.findOne()
      .sort({ id: -1 })
      .select("id")
      .lean();

    const id = (lastProduct?.id ?? 0) + 1;

    if (!Number.isSafeInteger(id)) {
      res.status(409).json({
        message: "Unable to allocate a product ID.",
      });
      return;
    }

    const product = await Product.create({
      id,
      name: name.trim(),
      category,
      price,
      image,
      stock,
      active: true,
    });

    res.status(201).json({
      message: "Product added successfully.",
      product: {
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        image: product.image,
        stock: product.stock,
        active: product.active,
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
        message: "Product ID conflict. Please try again.",
      });
      return;
    }

    res.status(500).json({
      message: "Failed to add product.",
    });

  }
});

// Archive or Restore Product

router.patch("/products/:id/active", async (req, res) => {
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

    const id = Number(req.params.id);

    const { active } = req.body ?? {};

    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      typeof active !== "boolean"
    ) {
      res.status(400).json({
        message: "Invalid product status.",
      });
      return;
    }

    const product = await Product.findOneAndUpdate(
      { id },
      {
        $set: { active },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "id name category price image stock active -_id"
    );

    if (!product) {
      res.status(404).json({
        message: "Product not found.",
      });
      return;
    }

    res.status(200).json({
      message: active
        ? "Product restored successfully."
        : "Product archived successfully.",
      product,
    });

  } catch {

    res.status(500).json({
      message: "Failed to update product status.",
    });

  }
});

// Get All Customer Orders

router.get("/orders", async (req, res) => {
  try {

    const page = Number(req.query.page ?? 1);
    const limit = 20;

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > 100000
    ) {
      res.status(400).json({
        message: "Invalid page number.",
      });
      return;
    }

    const [orders, total] = await Promise.all([

      Order.find()
        .select(
          "fullName email phone address city notes items subtotal deliveryFee total paymentMethod paymentStatus status createdAt"
        )
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Order.countDocuments(),

    ]);

    res.status(200).json({
      orders,
      total,
      page,
      totalPages: Math.max(
        1,
        Math.ceil(total / limit)
      ),
    });

  } catch {

    res.status(500).json({
      message: "Unable to retrieve orders.",
    });

  }
});

// Allowed Order Status Changes

const allowedTransitions = new Map<string, string[]>([
  ["pending", ["processing", "cancelled"]],
  ["processing", ["shipped", "cancelled"]],
  ["shipped", ["delivered"]],
  ["delivered", []],
  ["cancelled", []],
]);

// Update Order Status

router.patch("/orders/:id/status", async (req, res) => {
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

    const id = String(req.params.id);

    const {
      status,
      expectedStatus,
    } = req.body ?? {};

    if (
      !/^[a-fA-F0-9]{24}$/.test(id) ||
      typeof status !== "string" ||
      typeof expectedStatus !== "string"
    ) {
      res.status(400).json({
        message: "Invalid order status.",
      });
      return;
    }

    const allowedStatuses =
      allowedTransitions.get(expectedStatus);

    if (!allowedStatuses?.includes(status)) {
      res.status(400).json({
        message: "Invalid order status change.",
      });
      return;
    }

    const updated =
      await mongoose.connection.transaction(
        async (session) => {

          // Find Order and Verify Current Status

          const order = await Order.findById(id)
            .session(session);

          if (
            !order ||
            order.status !== expectedStatus
          ) {
            return false;
          }

          // Update Order Status

          order.status = status as typeof order.status;

          await order.save({ session });

          // Restore Stock when Order is Cancelled

          if (status === "cancelled") {

            const items = [...(order.items ?? [])].sort(
              (a, b) => a.productId - b.productId
            );

            if (items.length === 0) {
              throw new Error(
                "Order items not found."
              );
            }

            for (const item of items) {

              const result = await Product.updateOne(
                {
                  id: item.productId,
                },
                {
                  $inc: {
                    stock: item.quantity,
                  },
                },
                {
                  session,
                }
              );

              if (result.matchedCount !== 1) {
                throw new Error(
                  "Unable to restore product stock."
                );
              }

            }

          }

          return true;

        }
      );

    if (!updated) {
      res.status(409).json({
        message:
          "Order status has changed or the order was not found. Please refresh.",
      });
      return;
    }

    res.status(200).json({
      message: "Order status updated successfully.",
      orderId: id,
      status,
    });

  } catch {

    res.status(500).json({
      message: "Unable to update order status.",
    });

  }
});

export default router;