
import { Schema, model } from "mongoose";

const productEditRequestSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "products",
      required: true,
    },

    seller: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    updatedData: {
      name: {
        type: String,
        required: true,
      },

      description: {
        type: String,
        required: true,
      },

      images: {
        type: [String],
        required: true,
      },

      category: {
        type: String,
        required: true,
      },

      gender: {
        type: String,
        enum: ["men", "women"],
        lowercase: true,
        trim: true,
      },

      price: {
        type: Number,
        required: true,
      },

      mfgCost: {
        type: Number,
        required: true,
      },
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

const ProductEditRequest = model(
  "productEditRequests",
  productEditRequestSchema,
);

export default ProductEditRequest;
