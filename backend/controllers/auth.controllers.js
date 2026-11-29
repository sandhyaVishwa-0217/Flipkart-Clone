import UserSchema from "../models/users.schema.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const registerController = async (req, res) => {
  try {
    const { name, email, password, mobile, gender } = req.body;

    if (!name || !email || !password || !mobile || !gender) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const updatedName = String(name).trim();
    const updatedEmail = String(email).trim().toLowerCase();
    const updatedMobile = String(mobile).trim();
    const updatedGender = String(gender).trim().toLowerCase();

    if (updatedName.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 3 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updatedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(updatedMobile)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid Indian mobile number starting with 6, 7, 8 or 9.",
      });
    }

    const allowedGenders = ["male", "female", "other"];

    if (!allowedGenders.includes(updatedGender)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid gender.",
      });
    }

    const isEmailExists = await UserSchema.findOne({
      email: updatedEmail,
    });

    if (isEmailExists) {
      return res.status(409).json({
        success: false,
        message: "Email already exists. Please login.",
      });
    }

    const isMobileExists = await UserSchema.findOne({
      mobile: updatedMobile,
    });

    if (isMobileExists) {
      return res.status(409).json({
        success: false,
        message: "Mobile number already exists. Please login.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await UserSchema.create({
      name: updatedName,
      email: updatedEmail,
      password: hashedPassword,
      mobile: updatedMobile,
      gender: updatedGender,
      role: "user",
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        mobile: newUser.mobile,
        gender: newUser.gender,
        role: newUser.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or mobile number already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Please enter valid registration details.",
      });
    }

    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during registration.",
    });
  }
};

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await UserSchema.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please register.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        gender: user.gender,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error, "error");

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

export const logoutController = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};
