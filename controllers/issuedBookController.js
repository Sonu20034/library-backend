const IssuedBook = require("../models/issuedBook");
const Book = require("../models/book");

// ── Issue Book ─────────────────────────────────────────
const issueBook = async (req, res) => {
  try {
    const { userId, bookId, issueDate, dueDate } = req.body;

    if (!userId || !bookId || !issueDate || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check if book already issued
    const alreadyIssued = await IssuedBook.findOne({
      bookId,
      isReturn: false,
    });

    if (alreadyIssued) {
      return res.status(400).json({
        success: false,
        message: "Book already issued",
      });
    }

    // Create issue record
    const issueData = await IssuedBook.create({
      userId,
      bookId,
      issueDate,
      dueDate,
    });

    // ✅ Book ka status update karo "borrowed"
    await Book.findByIdAndUpdate(bookId, { status: "borrowed" });

    return res.status(200).json({
      success: true,
      data: issueData,
      message: "Book issued successfully",
    });
  } catch (err) {
    console.log("Issue book error:", err);
    return res.status(500).json({
      success: false,
      message: "Book not issued",
    });
  }
};

module.exports = { issueBook };