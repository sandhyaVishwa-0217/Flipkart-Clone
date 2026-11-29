import jwt from "jsonwebtoken";
import UserSchema from "../models/users.schema.js";

const token = async (req, res, next) => {
  try {
    const accessToken = req.cookies?.token;

    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);

    const user = await UserSchema.findOne({
      email: decoded.email,
    }).select("_id name email mobile gender dob role isApprovedByAdmin");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

export const roleValidator = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this route",
      });
    }

    next();
  };
};

export const approvedSeller = (req, res, next) => {
  if (req.user.role !== "seller" || !req.user.isApprovedByAdmin) {
    return res.status(403).json({
      success: false,
      message: "Only approved sellers can access this resource.",
    });
  }

  next();
};

export default token;
