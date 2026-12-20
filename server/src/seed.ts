import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/Product.js";
import { products } from "./data/products.js";

dotenv.config();

async function seedProducts() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(uri, {
      dbName: "bloom_and_blossom",
    });

    console.log("MongoDB connected successfully");

    await Product.init();

    for (const product of products) {
      await Product.updateOne(
        { id: product.id },
        {
          $setOnInsert: {
            ...product,
            stock: 20,
          },
        },
        {
          upsert: true,
          runValidators: true,
        }
      );
    }

    const count = await Product.countDocuments();

    console.log("Products seeded successfully");
    console.log(`Total products: ${count}`);
  } catch (error) {
    console.error("Product seeding failed");

    if (error instanceof Error) {
      console.error("Error type:", error.name);
    }

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedProducts();