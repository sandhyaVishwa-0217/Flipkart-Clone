import { Router } from "express";
import token from "../middleware/authMiddlewares.js";
import {
  applyForSeller,
  getMySellerApplication,
} from "../controllers/sellerApplication.controllers.js";

const SellerApplicationRouter = Router();

SellerApplicationRouter.post("/apply", token, applyForSeller);
SellerApplicationRouter.get("/my-application", token, getMySellerApplication);

export default SellerApplicationRouter;
