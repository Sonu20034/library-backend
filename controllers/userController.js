const bcrypt = require("bcrypt");
const User = require("../models/user");
const generateToken = require("../utils/generateToken");

// ── Register / Add User ────────────────────────────────
const addUser = async (req, res) => {
  try {
    const { name, age, email, password, gender, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json("already exist");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      age,
      email,
      password: hashedPassword,
      gender,
      phone,
      role: "user",
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: newUser,
    });
  } catch (error) {
    console.log("Register error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ── Login User ─────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    const result = await User.findOne({ email });
    if (!result) {
      return res.status(404).json("user not found");
    }

    const isMatch = await bcrypt.compare(password, result.password);
    if (!isMatch) {
      return res.status(401).json("wrong password");
    }

    const tokenPayload = {
      id: result._id,
      email: result.email,
      role: result.role,
    };

    const token = generateToken(tokenPayload);

    const userData = result.toObject();
    delete userData.password;

    return res.status(200).json({
      success: true,
      message: "Login successfully",
      data: {
        token,
        result: userData,
      },
    });
  } catch (error) {
    console.log("Login error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ── Update User ────────────────────────────────────────
// ✅ Dono ka kaam ek function me — profile image bhi handle karega
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    // ✅ Agar password aaya to hash karo
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    // ✅ Agar profile image upload ki hai
    if (req.file) {
      updateData.profileImage = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: updatedUser,
      message: "User updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ── Search User (admin) ────────────────────────────────
const searchUser = async (req, res) => {
  try {
    const { search } = req.query;

    if (!search) {
      return res.status(400).json({
        success: false,
        message: "Search query required",
      });
    }

    const foundUser = await User.findOne({
      $or: [
        { email: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
      ],
    }).select("-password");

    if (!foundUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: foundUser,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Search failed",
    });
  }
};

// ── Get All Users (admin) ──────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ── Delete User (admin) ────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  addUser,
  loginUser,
  updateUser,
  searchUser,
  getAllUsers,
  deleteUser,
};