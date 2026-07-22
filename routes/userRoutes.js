const express = require("express");
const router = express.Router();

// ✅ Cloudinary wala import
const { uploadProfileImage } = require('../config/cloudinaryConfig');

const {
  addUser,
  loginUser,
  updateUser,
  searchUser,
  getAllUsers,
  deleteUser,
} = require("../controllers/userController");

const {
  authMiddleware,
  adminMiddleware,
} = require("../middleware/authMiddleware");

// ── Public Routes ──────────────────────────────────────
router.post("/addUser", addUser);
router.post("/login", loginUser);

// ── Admin Routes ───────────────────────────────────────
router.get("/search-user", authMiddleware, adminMiddleware, searchUser);
router.get("/getusers", authMiddleware, adminMiddleware, getAllUsers);
router.delete("/deleteuser/:id", authMiddleware, adminMiddleware, deleteUser);

// ✅ uploadProfileImage.single('profileImage') lagaya
router.put("/updateUser/:id", authMiddleware, uploadProfileImage.single('profileImage'), updateUser);

module.exports = router;