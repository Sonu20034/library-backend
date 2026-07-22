const express = require("express");
const router = express.Router();

const { issueBook } = require("../controllers/issuedBookController");
const {
  authMiddleware,
  adminMiddleware,
} = require("../middleware/authMiddleware");

router.post("/issue", authMiddleware, adminMiddleware, issueBook);

module.exports = router;