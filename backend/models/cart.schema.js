import mongoose, { model, Schema } from "mongoose";

const cartSchema = Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  products: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "products",
      },
      quantity: {
        type: Number,
        default: 1,
        min: 1,
      },
      selectedSize: {
        type: String,
        default: "",
      },
    },
  ],
});

const CartSchema = model("carts", cartSchema);

export default CartSchema;
