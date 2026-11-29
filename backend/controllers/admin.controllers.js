import UserSchema from "../models/users.schema.js";
import ProductSchema from "../models/product.schema.js";
import SellerApplication from "../models/sellerApplication.schema.js";
import ProductEditRequest from "../models/productEditRequest.schema.js";

export const getAllSellers = async (req, res) => {
  try {
    const sellers = await UserSchema.find({
      role: "seller",
    })
      .select("name email mobile isApprovedByAdmin")
      .sort({ _id: -1 })
      .lean();

    const sellerIds = sellers.map((seller) => seller._id);

    const applications = await SellerApplication.find({
      user: { $in: sellerIds },
    }).lean();

    const sellerMap = new Map(
      applications.map((application) => [
        application.user.toString(),
        application,
      ]),
    );

    const finalSellers = sellers.map((seller) => ({
      ...seller,
      application: sellerMap.get(seller._id.toString()) || null,
      status: seller.isApprovedByAdmin ? "Approved" : "Pending",
    }));

    return res.status(200).json({
      success: true,
      sellers: finalSellers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await UserSchema.find({
      role: "user",
    }).select("name email");

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const products = await ProductSchema.find({})
      .populate("sellerId", "name email mobile")
      .sort({ _id: -1 });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

export const approveProduct = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const product = await ProductSchema.findByIdAndUpdate(
      productId,
      {
        approvedByAdmin: true,
        status: "Approved",
      },
      { returnDocument:"after",runValidators: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product approved.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to approve product.",
    });
  }
};

export const rejectProduct = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const product = await ProductSchema.findByIdAndUpdate(
      productId,
      {
        approvedByAdmin: false,
        status: "Rejected",
      },
      { returnDocument: "after", runValidators: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product rejected.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reject product.",
    });
  }
};

export const getSellerApplications = async (req, res) => {
  try {
    const applications = await SellerApplication.find({
      status: "pending",
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const approveSellerApplication = async (req, res) => {
  try {
    const { applicationId } = req.body;

    if (!applicationId) {
      return res.status(400).json({
        success: false,
        message: "Application ID is required.",
      });
    }

    const application = await SellerApplication.findOne({
      _id: applicationId,
      status: "pending",
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Pending application not found.",
      });
    }

    const user = await UserSchema.findByIdAndUpdate(
      application.user,
      {
        role: "seller",
        isApprovedByAdmin: true,
      },
      { returnDocument: "after" }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Applicant user not found.",
      });
    }

    application.status = "approved";
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Seller application approved successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const rejectSellerApplication = async (req, res) => {
  try {
    const { applicationId } = req.body;

    if (!applicationId) {
      return res.status(400).json({
        success: false,
        message: "Application ID is required.",
      });
    }

    const application = await SellerApplication.findOneAndUpdate(
      {
        _id: applicationId,
        status: "pending",
      },
      {
        status: "rejected",
      },
      { returnDocument: "after" }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Pending application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seller application rejected.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProductEditRequests = async (req, res) => {
  try {
    const requests = await ProductEditRequest.find({
      status: "Pending",
    })
      .populate("product")
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch edit requests.",
    });
  }
};


export const approveProductEditRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await ProductEditRequest.findOne({
      _id: requestId,
      status: "Pending",
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found.",
      });
    }

    const product = await ProductSchema.findOneAndUpdate(
      {
        _id: request.product,
        sellerId: request.seller,
      },
      {
        $set: request.updatedData,
      },
      { returnDocument:"after",runValidators: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    request.status = "Approved";
    await request.save();

    return res.status(200).json({
      success: true,
      message: "Product edit approved successfully.",
      product,
    });
  } catch (error) {
    console.error("Approve product edit error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve edit request.",
    });
  }
};


export const rejectProductEditRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await ProductEditRequest.findOneAndUpdate(
      {
        _id: requestId,
        status: "Pending",
      },
      {
        status: "Rejected",
      },
      {
        new: true,
      }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product edit rejected.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reject edit request.",
    });
  }
};
