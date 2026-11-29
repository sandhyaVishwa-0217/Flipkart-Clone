import { Router } from "express";
import AuthRouter from "./auth.routes.js";
import AdminRouter from "./admin.routes.js";
import SellerRouter from "./seller.routes.js";
import UserRouter from "./userRouter.js";
import SellerApplicationRouter from "./sellerApplication.routes.js";

const MainRouter = Router();

MainRouter.use("/auth", AuthRouter);
MainRouter.use("/admin", AdminRouter);
MainRouter.use("/seller", SellerRouter);
MainRouter.use("/user", UserRouter);
MainRouter.use("/seller-application", SellerApplicationRouter);

export default MainRouter;