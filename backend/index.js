import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mainRouter from "./routes/index.js";
import connectDB from "./config/db.js";
import SellerApplicationRouter from "./routes/sellerApplication.routes.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: "https://flipkart-clone-azure-eight.vercel.app",
    credentials: true,
  }),
);

app.use("/api", mainRouter);
app.use("/api/seller-application", SellerApplicationRouter);

app.get("/", (req, res) => {
  res.send("Hello from backend.");
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
