import SellerApplication from "../models/sellerApplication.schema.js";

export const applyForSeller = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      ownerName,
      email,
      mobile,
      category,
      hasShop,
      shopName,
      shopAddress,
      teamSize,
      pickupAddress,
      city,
      state,
      pincode,
    } = req.body;

    const requiredFields = [
      ownerName,
      email,
      mobile,
      category,
      hasShop,
      teamSize,
      pickupAddress,
      city,
      state,
      pincode,
    ];
    

    if (requiredFields.some((field) => !field?.toString().trim())) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    if (!["yes", "no"].includes(hasShop)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shop selection.",
      });
    }

    if (hasShop === "yes" && (!shopName?.trim() || !shopAddress?.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter your shop name and address.",
      });
    }

    if (req.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Only regular users can apply for seller access.",
      });
    }

    const existingApplication = await SellerApplication.findOne({
      user: userId,
      status: { $in: ["pending", "approved"] },
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message:
          existingApplication.status === "pending"
            ? "Your application is already pending."
            : "Your application is already approved.",
      });
    }

    const application = await SellerApplication.create({
      user: userId,
      ownerName: ownerName.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      category,
      hasShop,
      shopName: hasShop === "yes" ? shopName.trim() : "",
      shopAddress: hasShop === "yes" ? shopAddress.trim() : "",
      teamSize,
      pickupAddress: pickupAddress.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Seller application submitted successfully.",
      application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMySellerApplication = async (req, res) => {
  try {
    const application = await SellerApplication.findOne({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch application status.",
    });
  }
};