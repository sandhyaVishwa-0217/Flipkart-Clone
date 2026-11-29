import UserSchema from "../models/users.schema.js";
import ProductSchema from "../models/product.schema.js";
import CartSchema from "../models/cart.schema.js";
import Address from "../models/address.schema.js";
import OrderSchema from "../models/orders.schema.js";
import SellerOrderSchema from "../models/sellerOrders.schema.js";
import bcrypt from "bcrypt";

export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await UserSchema.findById(userId).select(
      "name email mobile gender dob",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user profile.",
    });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const { firstName, lastName, gender, mobile, dob } = req.body;

    const user = await UserSchema.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (firstName !== undefined || lastName !== undefined) {
      const updatedFirstName = (firstName ?? user.name.split(" ")[0]).trim();
      const updatedLastName = (
        lastName ?? user.name.split(" ").slice(1).join(" ")
      ).trim();

      if (!updatedFirstName || !updatedLastName) {
        return res.status(400).json({
          success: false,
          message: "First name and last name are required.",
        });
      }

      user.name = `${updatedFirstName} ${updatedLastName}`;
    }

    if (gender !== undefined) {
      user.gender = gender;
    }

    if (mobile !== undefined) {
      const updatedMobile = mobile.trim();

      if (!/^[6-9]\d{9}$/.test(updatedMobile)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid 10-digit mobile number.",
        });
      }

      user.mobile = updatedMobile;
    }

    if (dob !== undefined) {
      user.dob = dob;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      profile: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        gender: user.gender,
        dob: user.dob,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This mobile number is already registered.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Please enter valid profile details.",
      });
    }

    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user profile.",
    });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const userId = req.user._id;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill all password fields.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and include uppercase, lowercase and a number.",
      });
    }

    const user = await UserSchema.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Update password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update password.",
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const products = await ProductSchema.find({
      approvedByAdmin: true,
      stock: { $gt: 0 },
    });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get all products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products.",
    });
  }
};

export const getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const product = await ProductSchema.findById(productId).populate(
      "sellerId",
      "name",
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details.",
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin is not allowed to add products to cart.",
      });
    }

    const { productId } = req.params;
    const { quantity = 1, selectedSize = "" } = req.body;
    const userId = req.user._id;

    const product = await ProductSchema.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const loggedInUserId = String(req.user._id);
    const productSellerId = String(product.sellerId);

    if (loggedInUserId === productSellerId) {
      return res.status(403).json({
        success: false,
        message: "You cannot add your own product to cart.",
      });
    }

    if (product.stock <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product is out of stock.",
      });
    }

    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 10
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 10.",
      });
    }

    if (parsedQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity is not available in stock.",
      });
    }

    if (product.category === "clothing") {
      const validSizes = ["S", "M", "L", "XL", "XXL"];

      if (!validSizes.includes(selectedSize)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid clothing size.",
        });
      }
    }

    if (product.category === "footwear") {
      const validSizes = ["6", "7", "8", "9", "10"];

      if (!validSizes.includes(selectedSize)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid footwear size.",
        });
      }
    }

    let cart = await CartSchema.findOne({ user: userId });

    if (!cart) {
      cart = new CartSchema({
        user: userId,
        products: [],
      });
    }

    const existingProduct = cart.products.find(
      (item) =>
        item.product.toString() === productId &&
        item.selectedSize === selectedSize,
    );

    if (existingProduct) {
      const newQuantity = existingProduct.quantity + parsedQuantity;

      if (newQuantity > 10) {
        return res.status(400).json({
          success: false,
          message: "Maximum cart quantity is 10.",
        });
      }

      if (newQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Requested quantity exceeds available stock.",
        });
      }

      existingProduct.quantity = newQuantity;
    } else {
      cart.products.push({
        product: productId,
        quantity: parsedQuantity,
        selectedSize,
      });
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully.",
    });
  } catch (error) {
    console.error("Add to cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart.",
    });
  }
};

export const getCartProducts = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await CartSchema.findOne({ user: userId }).populate({
      path: "products.product",
      populate: {
        path: "sellerId",
        select: "name",
      },
    });

    console.log("Cart products:", JSON.stringify(cart?.products, null, 2));

    if (!cart) {
      return res.status(200).json({
        success: true,
        products: [],
      });
    }

    const products = cart.products
      .filter((item) => item.product)
      .map((item) => ({
        ...item.product.toObject(),
        quantity: item.quantity,
        selectedSize: item.selectedSize,
      }));

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get cart products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart products.",
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    const cart = await CartSchema.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const getProductId = (item) => {
      if (item?.product?._id) {
        return item.product._id.toString();
      }

      if (item?.product) {
        return item.product.toString();
      }

      if (item?._id) {
        return item._id.toString();
      }

      return item?.toString();
    };

    const productExists = cart.products.some(
      (item) => getProductId(item) === productId,
    );

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart.",
      });
    }

    cart.products = cart.products.filter(
      (item) => getProductId(item) !== productId,
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Seller product removed from cart.",
    });
  } catch (error) {
    console.error("Remove from cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove product from cart.",
    });
  }
};

export const updateCartProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity, selectedSize } = req.body;
    const userId = req.user._id;

    const cart = await CartSchema.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const cartItem = cart.products.find((item) => {
      const existingProductId = item.product
        ? item.product.toString()
        : item.toString();

      return existingProductId === productId;
    });
    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart.",
      });
    }

    if (quantity !== undefined) {
      const parsedQuantity = Number(quantity);

      if (
        !Number.isInteger(parsedQuantity) ||
        parsedQuantity < 1 ||
        parsedQuantity > 10
      ) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be between 1 and 3.",
        });
      }

      cartItem.quantity = parsedQuantity;
    }

    if (selectedSize !== undefined) {
      const validSizes = ["S", "M", "L", "XL", "XXL"];

      if (!validSizes.includes(selectedSize)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product size.",
        });
      }

      cartItem.selectedSize = selectedSize;
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart product updated successfully.",
    });
  } catch (error) {
    console.error("Update cart product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update cart product.",
    });
  }
};

export const createAddress = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      name,
      mobile,
      pincode,
      locality,
      building,
      landmark,
      city,
      state,
      addressType,
      isDefault,
    } = req.body;

    if (
      !name?.trim() ||
      !mobile?.trim() ||
      !pincode?.trim() ||
      !locality?.trim() ||
      !building?.trim() ||
      !city?.trim() ||
      !state?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all address fields.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit pincode.",
      });
    }

    if (isDefault) {
      await Address.updateMany(
        { user: userId },
        { $set: { isDefault: false } },
      );
    }

    const address = new Address({
      user: userId,
      name: name.trim(),
      mobile: mobile.trim(),
      pincode: pincode.trim(),
      locality: locality.trim(),
      building: building.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: state.trim(),
      addressType: addressType || "Home",
      isDefault: Boolean(isDefault),
    });

    await address.save();

    return res.status(201).json({
      success: true,
      message: "Address saved successfully.",
      address,
    });
  } catch (error) {
    console.error("Create address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save address.",
    });
  }
};

export const getAddresses = async (req, res) => {
  try {
    const userId = req.user._id;

    const addresses = await Address.find({ user: userId })
      .populate("user", "name email mobile")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch addresses.",
    });
  }
};

export const selectDefaultAddress = async (req, res) => {
  try {
    const userId = req.user._id;
    const { addressId } = req.body;

    const address = await Address.findOne({
      _id: addressId,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    await Address.updateMany({ user: userId }, { $set: { isDefault: false } });

    address.isDefault = true;
    await address.save();

    return res.status(200).json({
      success: true,
      message: "Delivery address selected.",
      address,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const placeOrder = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin is not allowed to place orders.",
      });
    }

    const userId = req.user._id;
    const {
      addressId,
      paymentMode = "COD",
      buyNow = false,
      products = [],
    } = req.body;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Please select a delivery address.",
      });
    }

    if (!["COD", "UPI", "CARD"].includes(paymentMode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    const address = await Address.findOne({
      _id: addressId,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Delivery address not found.",
      });
    }

    let cart = null;
    let itemsToOrder = [];

    if (buyNow) {
      if (!Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select a product.",
        });
      }

      for (const item of products) {
        if (
          !item.productId ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid product details.",
          });
        }

        const product = await ProductSchema.findById(item.productId);

        if (!product || !product.approvedByAdmin) {
          return res.status(404).json({
            success: false,
            message: "Product not found or not available.",
          });
        }

        if (String(product.sellerId) === String(userId)) {
          return res.status(403).json({
            success: false,
            message: `You cannot purchase your own product: ${product.name}.`,
          });
        }

        if (product.stock < Number(item.quantity)) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}.`,
          });
        }

        itemsToOrder.push({
          product,
          quantity: Number(item.quantity),
          selectedSize: item.selectedSize || "",
        });
      }
    } else {
      cart = await CartSchema.findOne({ user: userId }).populate(
        "products.product"
      );

      if (!cart || cart.products.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Your cart is empty.",
        });
      }

      for (const item of cart.products) {
        const product = item.product;

        if (!product) {
          return res.status(400).json({
            success: false,
            message: "A product in your cart is no longer available.",
          });
        }

        if (String(product.sellerId) === String(userId)) {
          return res.status(403).json({
            success: false,
            message: `You cannot purchase your own product: ${product.name}.`,
          });
        }

        if (!product.approvedByAdmin || product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Product ${product.name} is not available in the requested quantity.`,
          });
        }

        itemsToOrder.push({
          product,
          quantity: item.quantity,
          selectedSize: item.selectedSize || "",
        });
      }
    }

    const orderProducts = [];
    let totalPrice = 0;

    for (const item of itemsToOrder) {
      const product = item.product;
      const productImage = product.images?.[0] || product.image;

      if (!productImage) {
        return res.status(400).json({
          success: false,
          message: `Image not found for ${product.name}.`,
        });
      }

      orderProducts.push({
        productId: product._id,
        name: product.name,
        image: productImage,
        category: product.category || "",
        price: product.price,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
      });

      totalPrice += Number(product.price) * item.quantity;
    }

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);

    const formattedDeliveryDate =
      deliveryDate.toLocaleDateString("en-GB");

    const order = await OrderSchema.create({
      user: userId,
      deliveryDate: formattedDeliveryDate,
      paymentMode,
      products: orderProducts,
      address: {
        name: address.name,
        mobile: address.mobile,
        pincode: address.pincode,
        locality: address.locality,
        building: address.building,
        landmark: address.landmark || "",
        city: address.city,
        state: address.state,
        addressType: address.addressType,
        addressId: address._id.toString(),
      },
      total_price: totalPrice + 23,
      payment_status: "unpaid",
    });

    const deliveryCost = Number(process.env.DELIVERY_COST) || 5;
    const serviceCost = Number(process.env.SERVICE_COST) || 10;

    for (const item of itemsToOrder) {
      const product = item.product;

      if (!product.sellerId) {
        throw new Error(`Seller ID not found for ${product.name}`);
      }

      const serviceCostAmount =
        (product.price * serviceCost) / 100;

      const deliveryCostAmount =
        (product.price * deliveryCost) / 100;

      const calculatedPrice =
        product.price - serviceCostAmount - deliveryCostAmount;

      const calculatedProfit =
        (calculatedPrice - (product.mfgCost || 0)) * item.quantity;

      await SellerOrderSchema.create({
        order: order._id,
        user: userId,
        seller: product.sellerId,
        product: product._id,
        price: product.price,
        mfgCost: product.mfgCost || 0,
        finalCost: calculatedPrice,
        serviceCost: serviceCostAmount,
        deliveryCost: deliveryCostAmount,
        profit: calculatedProfit,
        quantity: item.quantity,
        address: {
          name: address.name,
          mobile: address.mobile,
          pincode: address.pincode,
          locality: address.locality,
          building: address.building,
          landmark: address.landmark || "",
          city: address.city,
          state: address.state,
          addressType: address.addressType,
          addressId: address._id.toString(),
        },
      });

      await ProductSchema.findByIdAndUpdate(product._id, {
        $inc: {
          stock: -item.quantity,
        },
      });
    }

    if (!buyNow && cart) {
      cart.products = [];
      await cart.save();
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });
  } catch (error) {
    console.error("Place order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to place order.",
    });
  }
};


export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await OrderSchema.find({
      user: userId,
    })
      .populate({
        path: "products.productId",
        select: "name category image",
      })
      .sort({ createdAt: -1 });

    const formattedOrders = orders.map((order) => ({
      orderId: order._id.toString(),
      orderDate: order.createdAt
        ? new Date(order.createdAt).toLocaleDateString("en-GB")
        : "",
      deliveryDate: order.deliveryDate,
      paymentMode: order.paymentMode,
      delivery_status: order.delivery_status,
      payment_status: order.payment_status,
      status:
        order.delivery_status === "delivered"
          ? "Delivered"
          : order.delivery_status === "dispatched"
            ? "Dispatched"
            : "Confirmed",
      totalAmount: order.total_price,
      address: order.address,

      products: order.products.map((item) => ({
        id: item.productId?._id?.toString() || item.normalProductId,
        name: item.productId?.name || item.name,
        image: item.productId?.image || item.image,
        category: item.productId?.category || item.category || "",
        price: `₹${item.price}`,
        quantity: item.quantity,
        selectedSize: item.selectedSize || "",
      })),
    }));

    return res.status(200).json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Get user orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders.",
    });
  }
};
