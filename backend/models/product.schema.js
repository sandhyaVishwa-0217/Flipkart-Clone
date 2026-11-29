
import { Schema, model } from "mongoose";

const productSchema = new Schema({
  name: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    default: "",
  },

  images: {
    type: [String],
    required: true,
    validate: {
      validator: function (images) {
        return images.length >= 1 && images.length <= 5;
      },
      message: "Product must have 1 to 5 images.",
    },
  },

  category: {
    type: String,
    required: true,
    enum: [
      "clothing",
      "footwear",
      "electronics",
      "kitchen",
      "Beauty",
      "Bags & Backpacks",
    ],
  },

  gender: {
    type: String,
    enum: ["men", "women"],
    lowercase: true,
    trim: true,
    required: function () {
      return ["clothing", "footwear"].includes(
        this.category?.toLowerCase()
      );
    },
  },

  brand: {
    type: String,
    default: "",
    trim: true,
  },

  color: {
    type: String,
    default: "",
    trim: true,
  },

  material: {
    type: String,
    default: "",
    trim: true,
    required: function () {
      return this.category === "clothing";
    },
  },

  price: {
    type: Number,
    required: true,
  },

  mfgCost: {
    type: Number,
    required: true,
  },

  stock: {
    type: Number,
    default: 0,
  },

  sellerId: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: true,
  },

  approvedByAdmin: {
    type: Boolean,
    default: false,
  },

  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
});

const ProductSchema = model("products", productSchema);

export default ProductSchema;
