import { Router } from "express";
import Product from "../models/Product.js";

const router = Router();

// GET All Active Products

router.get("/", async (_req, res) => {
  try {
    const products = await Product.find({
      active: { $ne: false },
    })
      .select("id name category price image stock -_id")
      .sort({ id: 1 })
      .lean();

    res.status(200).json(products);
  } catch {
    res.status(500).json({
      message: "Failed to fetch products",
    });
  }
});

// GET Single Active Product

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      res.status(400).json({
        message: "Invalid product ID",
      });

      return;
    }

    const product = await Product.findOne({
      id,
      active: { $ne: false },
    })
      .select("id name category price image stock -_id")
      .lean();

    if (!product) {
      res.status(404).json({
        message: "Product not found",
      });

      return;
    }

    res.status(200).json(product);
  } catch {
    res.status(500).json({
      message: "Failed to fetch product",
    });
  }
});

export default router;