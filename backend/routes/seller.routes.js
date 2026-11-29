import { Router } from "express";

import token, {
  roleValidator,
  approvedSeller,
} from "../middleware/authMiddlewares.js";

import {
  getProducts,
  createProduct,
  getOrders,
  changePaymentStatus,
  changeDeliveryStatus,
  getDashboardData,
  deleteProduct,
  requestProductEdit,
  updateProductStock,
} from "../controllers/seller.controllers.js";

const SellerRouter = Router();

SellerRouter.use(token, roleValidator("seller"), approvedSeller);

SellerRouter.get("/get-products", getProducts);
SellerRouter.post("/create-product", createProduct);
SellerRouter.get("/get-orders", getOrders);
SellerRouter.put("/change-payment-status", changePaymentStatus);
SellerRouter.put("/change-delivery-status", changeDeliveryStatus);
SellerRouter.get("/get-dashboard-data", getDashboardData);
SellerRouter.delete("/delete-product/:id", deleteProduct);
SellerRouter.put("/request-product-edit/:id", requestProductEdit);
SellerRouter.put("/update-stock/:id", updateProductStock);

export default SellerRouter;