import { Router } from "express";
import {
  getUserProfile,
  updateUserProfile,
  updatePassword,
  getAllProducts,
  getProductDetails,
  addToCart,
  getCartProducts,
  removeFromCart,
  updateCartProduct,
  createAddress,
  getAddresses,
  placeOrder,
  getUserOrders,
  selectDefaultAddress,
} from "../controllers/user.controllers.js";
import token, { roleValidator } from "../middleware/authMiddlewares.js";

const UserRouter = Router();
const userAuth = [token, roleValidator("user", "seller", "admin")];
UserRouter.get("/products", getAllProducts);
UserRouter.get("/product-details/:productId", getProductDetails);
UserRouter.get("/profile", ...userAuth, getUserProfile);
UserRouter.put("/profile", ...userAuth, updateUserProfile);
UserRouter.put("/update-password", ...userAuth, updatePassword);
UserRouter.post("/add-to-cart/:productId", ...userAuth, addToCart);
UserRouter.get("/get-cart-products", ...userAuth, getCartProducts);
UserRouter.delete("/remove-from-cart/:productId", ...userAuth, removeFromCart);
UserRouter.put("/update-cart-product/:productId",...userAuth,updateCartProduct,);
UserRouter.post("/create-address", ...userAuth, createAddress);
UserRouter.get("/get-addresses", ...userAuth, getAddresses);
UserRouter.put("/select-address", ...userAuth, selectDefaultAddress);
UserRouter.post("/place-order", ...userAuth, placeOrder);
UserRouter.get("/get-orders", ...userAuth, getUserOrders);

export default UserRouter;
