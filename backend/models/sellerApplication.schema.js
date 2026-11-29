import { Schema, model } from "mongoose";

const sellerApplicationSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    ownerName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    mobile: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    hasShop: {
      type: String,
      enum: ["yes", "no"],
      required: true,
    },

    shopName: {
      type: String,
      default: "",
    },

    shopAddress: {
      type: String,
      default: "",
    },

    teamSize: {
      type: String,
      required: true,
    },

    pickupAddress: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      required: true,
    },

    state: {
      type: String,
      required: true,
    },

    pincode: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true },
);

const SellerApplication = model("sellerApplications", sellerApplicationSchema);

export default SellerApplication;
