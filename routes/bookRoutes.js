const express = require("express");
const router = express.Router();

const { uploadBookImage } = require('../config/cloudinaryConfig');

const {
  getAllBooks,
  availableBooks,
  addBook,
  updateBook,
  deleteBook,
  returnBook,
  returnedBooksHistory,
  getOverdueBooks,
  myBooks,
  collectFine,
  getFineHistory,
} = require("../controllers/bookController");

const {
  authMiddleware,
  adminMiddleware,
} = require("../middleware/authMiddleware");

// ── Public Routes ──────────────────────────────────────
router.get("/getbooks", getAllBooks);
router.get("/availablebooks", availableBooks);

// ── Admin Only Routes ──────────────────────────────────
// ✅ uploadBookImage.single('image') lagaya
router.post("/addbook", authMiddleware, adminMiddleware, uploadBookImage.single('image'), addBook);
router.put("/updatebook/:id", authMiddleware, adminMiddleware, uploadBookImage.single('image'), updateBook);
router.delete("/deletebook/:id", authMiddleware, adminMiddleware, deleteBook);
router.put("/returnBook/:id", authMiddleware, adminMiddleware, returnBook);
router.get("/returned", authMiddleware, adminMiddleware, returnedBooksHistory);
router.post("/due-books", authMiddleware, adminMiddleware, getOverdueBooks);

// ── Fine Routes ────────────────────────────────────────
router.put("/collect-fine/:id", authMiddleware, adminMiddleware, collectFine);
router.get("/fine-history", authMiddleware, adminMiddleware, getFineHistory);

// ── User Route ─────────────────────────────────────────
router.get("/mybooks/:userId", authMiddleware, myBooks);

module.exports = router;