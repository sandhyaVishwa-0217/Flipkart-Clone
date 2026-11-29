import { Router } from "express";
import {
  getAllSellers,
  getAllUsers,
  getAllProducts,
  approveProduct,
  rejectProduct,
  getSellerApplications,
  approveSellerApplication,
  rejectSellerApplication,
  getProductEditRequests,
  approveProductEditRequest,
  rejectProductEditRequest,
} from "../controllers/admin.controllers.js";
import token, { roleValidator } from "../middleware/authMiddlewares.js";

const AdminRouter = Router();

AdminRouter.use(token, roleValidator("admin"));

AdminRouter.get("/get-all-sellers", getAllSellers);
AdminRouter.get("/get-all-users", getAllUsers);
AdminRouter.get("/get-all-products", getAllProducts);
AdminRouter.post("/approve-product", approveProduct);
AdminRouter.post("/reject-product", rejectProduct);
AdminRouter.get("/seller-applications", getSellerApplications);
AdminRouter.post("/approve-seller-application", approveSellerApplication);
AdminRouter.post("/reject-seller-application", rejectSellerApplication);
AdminRouter.get("/product-edit-requests", getProductEditRequests);
AdminRouter.put("/approve-product-edit/:requestId", approveProductEditRequest);
AdminRouter.put("/reject-product-edit/:requestId", rejectProductEditRequest);

export default AdminRouter;
