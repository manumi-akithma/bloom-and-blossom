import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["Roses", "Tulips", "Lilies", "Mixed"],
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    image: {
      type: String,
      required: true,
    },
active: {
  type: Boolean,
  default: true,
},
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 20,
    },
  },
  {
    timestamps: true,
    id: false,
  }
);

const Product = mongoose.model(
  "Product",
  productSchema
);

export default Product;