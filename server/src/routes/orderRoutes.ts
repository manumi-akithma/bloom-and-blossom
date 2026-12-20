import { Router } from "express";
import mongoose from "mongoose";

import Order from "../models/Order.js";
import Product from "../models/Product.js";

import { requireAuth } from "../middleware/auth.js";

const router = Router();

class OrderError extends Error {}

type OrderItemInput = {
  productId: number;
  quantity: number;
};

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readText(
  value: unknown,
  maxLength: number
): string {
  if (typeof value !== "string") {
    return "";
  }

  const text = value.trim();

  if (text.length > maxLength) {
    throw new OrderError(
      "Delivery details are too long."
    );
  }

  return text;
}

// Create Order

router.post("/", requireAuth, async (req, res) => {
  try {
    const origin = req.get("origin");

    const allowedOrigin =
      process.env.APP_ORIGIN ||
      "http://localhost:5173";

    if (origin && origin !== allowedOrigin) {
      return res.status(403).json({
        message: "Request origin is not allowed.",
      });
    }

    if (!req.is("application/json")) {
      return res.status(415).json({
        message: "JSON request required.",
      });
    }

    const body: unknown = req.body;

    if (!isObject(body)) {
      throw new OrderError("Invalid order.");
    }

    const userId = res.locals.user.id;

    const requestId = readText(
      body.requestId, 100
    );

    const fullName = readText(
      body.fullName, 100
    );

    const email = readText(
      body.email, 254
    ).toLowerCase();

    const phone = readText(
      body.phone, 30
    );

    const address = readText(
      body.address, 500
    );

    const city = readText(
      body.city, 100
    );

    const notes = readText(
      body.notes, 1000
    );

    if (
      !fullName ||
      !email ||
      !phone ||
      !address ||
      !city
    ) {
      throw new OrderError(
        "Please complete all delivery details."
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new OrderError(
        "Please enter a valid email address."
      );
    }

    if (!/^[0-9+ ()-]{7,30}$/.test(phone)) {
      throw new OrderError(
        "Please enter a valid phone number."
      );
    }

    if (!/^[a-zA-Z0-9-]{16,100}$/.test(requestId)) {
      throw new OrderError(
        "Invalid order request ID."
      );
    }

    if (body.paymentMethod !== "cash-on-delivery") {
      throw new OrderError(
        "Unsupported payment method."
      );
    }

    if (
      !Array.isArray(body.items) ||
      body.items.length === 0 ||
      body.items.length > 100
    ) {
      throw new OrderError(
        "Invalid shopping bag."
      );
    }

    const items: OrderItemInput[] = [];
    const productIds = new Set<number>();

    for (const item of body.items) {

      if (!isObject(item)) {
        throw new OrderError(
          "Invalid order item."
        );
      }

      const { productId, quantity } = item;

      if (
        typeof productId !== "number" ||
        !Number.isSafeInteger(productId) ||
        productId < 1 ||
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 20 ||
        productIds.has(productId)
      ) {
        throw new OrderError(
          "Invalid product or quantity."
        );
      }

      productIds.add(productId);

      items.push({
        productId,
        quantity,
      });
    }

    items.sort(
      (a, b) => a.productId - b.productId
    );

    await Order.init();

    try {
      const result =
        await mongoose.connection.transaction(
          async (session) => {

            // Prevent Duplicate Orders

            const existingOrder =
              await Order.findOne({
                userId,
                requestId,
              }).session(session);

            if (existingOrder) {
              return {
                order: existingOrder,
                created: false,
              };
            }

            const orderItems = [];

            let subtotal = 0;

            for (const item of items) {

              // Check Active Product and Update Stock

              const product =
                await Product.findOneAndUpdate(
                  {
                    id: item.productId,

                    active: { $ne: false },

                    stock: {
                      $gte: item.quantity,
                    },
                  },
                  {
                    $inc: {
                      stock: -item.quantity,
                    },
                  },
                  {
                    session,
                    returnDocument: "before",
                  }
                );

              if (!product) {
                throw new OrderError(
                  "A product is unavailable or out of stock."
                );
              }

              // Use Database Price

              if (
                !Number.isSafeInteger(product.price) ||
                product.price < 0
              ) {
                throw new Error(
                  "Invalid database product price."
                );
              }

              subtotal +=
                product.price * item.quantity;

              if (!Number.isSafeInteger(subtotal)) {
                throw new OrderError(
                  "Order total is too large."
                );
              }

              orderItems.push({
                productId: product.id,
                name: product.name,
                image: product.image,
                price: product.price,
                quantity: item.quantity,
              });
            }

            const deliveryFee = 0;

            const total =
              subtotal + deliveryFee;

            const [order] = await Order.create(
              [
                {
                  userId,
                  requestId,
                  fullName,
                  email,
                  phone,
                  address,
                  city,
                  notes,
                  items: orderItems,
                  subtotal,
                  deliveryFee,
                  total,
                  paymentMethod: "cash-on-delivery",
                  paymentStatus: "unpaid",
                  status: "pending",
                },
              ],
              { session }
            );

            return {
              order,
              created: true,
            };
          }
        );

      return res
        .status(result.created ? 201 : 200)
        .json({
          message: "Order placed successfully",
          orderId: result.order._id.toString(),
          total: result.order.total,
          status: result.order.status,
        });

    } catch (error) {

      // Handle Duplicate Request Race

      if (
        isObject(error) &&
        error.code === 11000
      ) {

        const existingOrder =
          await Order.findOne({
            userId,
            requestId,
          });

        if (existingOrder) {

          return res.status(200).json({
            message: "Order placed successfully",
            orderId: existingOrder._id.toString(),
            total: existingOrder.total,
            status: existingOrder.status,
          });

        }
      }

      throw error;
    }

  } catch (error) {

    if (error instanceof OrderError) {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Order creation failed");

    return res.status(500).json({
      message: "Unable to place order.",
    });
  }
});

// Get Logged-in Customer Orders

router.get("/my-orders", requireAuth, async (_req, res) => {

  try {

    const userId = res.locals.user.id;

    const orders = await Order.find({
      userId,
    })
      .select("-requestId -__v")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json(orders);

  } catch {

    return res.status(500).json({
      message: "Unable to retrieve orders.",
    });

  }
});

export default router;