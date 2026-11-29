import ProductSchema from "../models/product.schema.js";
import SellerOrderSchema from "../models/sellerOrders.schema.js";
import OrderSchema from "../models/orders.schema.js";
import ProductEditRequest from "../models/productEditRequest.schema.js";


export const getProducts = async (req, res) => {
  try {
    const products = await ProductSchema.find({
      sellerId: req.user._id,
    });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      error,
      success: false,
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      category,
      gender,
      description,
      images,
      name,
      price,
      mfgCost,
      stock,
      brand,
      color,
      material,
    } = req.body;

    const updatedGender = gender?.trim().toLowerCase();

    if (
      !category ||
      !description ||
      !Array.isArray(images) ||
      images.length === 0 ||
      images.length > 5 ||
      images.some((image) => typeof image !== "string" || !image.trim()) ||
      !name ||
      price == null ||
      mfgCost == null ||
      stock == null ||
      !brand ||
      !color ||
      (category === "clothing" && !material) ||
      (
        ["clothing", "footwear"].includes(category) &&
        !["men", "women"].includes(updatedGender)
      ) ||
      (
        updatedGender &&
        !["men", "women"].includes(updatedGender)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields and valid product details.",
      });
    }

    if (req.user.role !== "seller") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    if (!req.user.isApprovedByAdmin) {
      return res.status(403).json({
        success: false,
        message: "Seller is not approved by admin.",
      });
    }

    const sellerId = req.user._id;

    const product = await ProductSchema.create({
      category,
      gender: updatedGender || undefined,
      description,
      images: images.map((image) => image.trim()),
      name: name.trim(),
      price,
      mfgCost,
      stock,
      brand: brand.trim(),
      color: color.trim(),
      material: category === "clothing" ? material.trim() : "",
      sellerId,
    });

    return res.status(201).json({
      success: true,
      product,
      message: "Product created successfully.",
    });
  } catch (error) {
    console.error("Create product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create product.",
    });
  }
};


export const getOrders = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const orders = await SellerOrderSchema.find({
      seller: sellerId,
    }).populate("user product seller");

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      error,
      success: false,
    });
  }
};

export const changePaymentStatus = async (req, res) => {
  try {
    const { orderId, newStatus } = req.body;

    if (!orderId || !["paid", "unpaid"].includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or payment status.",
      });
    }

    const sellerId = req.user._id;

    const updatedOrder = await SellerOrderSchema.findOneAndUpdate(
      {
        _id: orderId,
        seller: sellerId,
      },
      {
        payment_status: newStatus,
      },
      {
        returnDocument: "after" ,
        runValidators: true,
      },
    );

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const orders = await SellerOrderSchema.find({
      seller: sellerId,
    }).populate("user product");

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

export const changeDeliveryStatus = async (req, res) => {
  try {
    const { orderId, newStatus } = req.body;

    if (
      !orderId ||
      !["booked", "dispatched", "delivered"].includes(newStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or delivery status.",
      });
    }

    const sellerId = req.user._id;

    const updatedOrder = await SellerOrderSchema.findOneAndUpdate(
      {
        _id: orderId,
        seller: sellerId,
      },
      {
        delivery_status: newStatus,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const sellerOrders = await SellerOrderSchema.find({
      order: updatedOrder.order,
    });

    const allDelivered = sellerOrders.every(
      (item) => item.delivery_status === "delivered",
    );

    const anyDispatched = sellerOrders.some(
      (item) =>
        item.delivery_status === "dispatched" ||
        item.delivery_status === "delivered",
    );

    let mainOrderStatus = "booked";

    if (allDelivered) {
      mainOrderStatus = "delivered";
    } else if (anyDispatched) {
      mainOrderStatus = "dispatched";
    }

    await OrderSchema.findByIdAndUpdate(updatedOrder.order, {
      delivery_status: mainOrderStatus,
    });

    const orders = await SellerOrderSchema.find({
      seller: sellerId,
    }).populate("user product order");

    return res.status(200).json({
      success: true,
      message: "Delivery status updated successfully.",
      orders,
    });
  } catch (error) {
    console.error("Change delivery status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status.",
    });
  }
};

export const getDashboardData = async (req, res) => {
  try {
    const sellerId = req.user._id;
    
    const totalOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
    });

   const totalProfit = await SellerOrderSchema.aggregate([
  {
    $match: {
      seller: sellerId,
      delivery_status: "delivered",
      payment_status: "paid",
    },
  },
  {
    $group: {
      _id: null,
      totalProfit: {
        $sum: "$profit",
      },
    },
  },
]);


    const totalProducts = await ProductSchema.countDocuments({
      sellerId,
    });

  
    const totalStock = await ProductSchema.aggregate([
      {
        $match: {
          sellerId,
        },
      },
      {
        $group: {
          _id: null,
          totalStock: {
            $sum: "$stock",
          },
        },
      },
    ]);


    const totalPendingOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
      delivery_status: "booked",
    });

  
    const totalDispatchedOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
      delivery_status: "dispatched",
    });

  
    const totalDeliveredOrders = await SellerOrderSchema.countDocuments({
      seller: sellerId,
      delivery_status: "delivered",
    });

    return res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalProfit: totalProfit[0]?.totalProfit || 0,
        totalProducts,
        totalStock: totalStock[0]?.totalStock || 0,
        totalPendingOrders,
        totalDispatchedOrders,
        totalDeliveredOrders,
      },
    });
  } catch (error) {
    console.error("Get dashboard data error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data.",
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await ProductSchema.findOneAndDelete({
      _id: id,
      sellerId: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or you are not allowed to delete it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
};


export const requestProductEdit = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      images,
      category,
      gender,
      price,
      mfgCost,
    } = req.body;

    const updatedGender = gender?.trim().toLowerCase();

    if (
      !name?.trim() ||
      !description?.trim() ||
      !category ||
      !Array.isArray(images) ||
      images.length < 1 ||
      images.length > 5 ||
      images.some((image) => typeof image !== "string" || !image.trim()) ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isFinite(Number(mfgCost)) ||
      Number(mfgCost) < 0 ||
      (
        ["clothing", "footwear"].includes(category) &&
        !["men", "women"].includes(updatedGender)
      ) ||
      (
        updatedGender &&
        !["men", "women"].includes(updatedGender)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid product details.",
      });
    }

    const product = await ProductSchema.findOne({
      _id: id,
      sellerId: req.user._id,
      approvedByAdmin: true,
      status: "Approved",
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Approved product not found.",
      });
    }

    const pendingRequest = await ProductEditRequest.findOne({
      product: id,
      status: "Pending",
    });

    if (pendingRequest) {
      return res.status(400).json({
        success: false,
        message: "An edit request is already pending for this product.",
      });
    }

    const updatedData = {
      name: name.trim(),
      description: description.trim(),
      images: images.map((image) => image.trim()),
      category,
      gender: updatedGender || undefined,
      price: Number(price),
      mfgCost: Number(mfgCost),
    };

    const request = await ProductEditRequest.create({
      product: id,
      seller: req.user._id,
      updatedData,
    });

    return res.status(201).json({
      success: true,
      message: "Product edit request submitted for admin approval.",
      request,
    });
  } catch (error) {
    console.error("Product edit request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit product edit request.",
    });
  }
};


export const updateProductStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    if (
      stock === undefined ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid stock quantity.",
      });
    }

    const product = await ProductSchema.findOneAndUpdate(
      {
        _id: id,
        sellerId: req.user._id,
        approvedByAdmin: true,
        status: "Approved",
      },
      {
        stock: Number(stock),
      },
      { returnDocument:"after",runValidators: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Approved product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stock updated successfully.",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update stock.",
    });
  }
};

