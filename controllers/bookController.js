const Book = require("../models/book");
const IssuedBook = require("../models/issuedBook");

// ── Get All Books ──────────────────────────────────────
const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find();
    return res.status(200).json({
      success: true,
      data: books,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ── Get Available Books ────────────────────────────────
const availableBooks = async (req, res) => {
  try {
    const books = await Book.find({ status: "available" });
    return res.status(200).json({
      success: true,
      data: books,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ── Add New Book ───────────────────────────────────────
const addBook = async (req, res) => {
  try {
    const { title, author, category, price, description, rating, type, status } = req.body;

    
    const image = req.file 
      ? req.file.path  
      : req.body.image || '';

    const newBook = new Book({
      title,
      author,
      category,
      price,
      description,
      rating,
      type,
      image,
      status: status || 'available'
    });

    await newBook.save();

    return res.status(201).json({
      success: true,
      message: 'Book added successfully',
      data: newBook
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ── Update Book ────────────────────────────────────────
const updateBook = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // ✅ Nayi image agar upload ki hai
      if (req.file) {
      updateData.profileImage = req.file.path;
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: updatedBook
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ── Delete Book ────────────────────────────────────────
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedBook = await Book.findByIdAndDelete(id);

    if (!deletedBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Book deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ── Return Book ────────────────────────────────────────
const returnBook = async (req, res) => {
  try {
    const bookId = req.params.id;

    const issueRecord = await IssuedBook.findOneAndUpdate(
      { bookId: bookId, isReturn: false },
      { isReturn: true, returnDate: new Date() },
      { new: true }
    );

    if (!issueRecord) {
      return res.status(404).json({
        success: false,
        message: "Issued record not found",
      });
    }

    await Book.findByIdAndUpdate(bookId, { status: "available" });

    return res.status(200).json({
      success: true,
      data: issueRecord,
      message: "Book returned successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Book return failed",
    });
  }
};

// ── Returned Books History ─────────────────────────────
const returnedBooksHistory = async (req, res) => {
  try {
    const books = await IssuedBook.find({ isReturn: true })
      .populate("userId", "name email phone")
      .populate("bookId", "title author image");

    return res.status(200).json({
      success: true,
      data: books,
      message: "Returned books fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Data not fetched",
    });
  }
};

// ── Overdue Books ──────────────────────────────────────
const getOverdueBooks = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueBooks = await IssuedBook.find({
      isReturn: false,
      dueDate: { $lt: today },
    })
      .populate("userId", "name email phone")
      .populate("bookId", "title author image status");

    return res.status(200).json({
      success: true,
      count: overdueBooks.length,
      data: overdueBooks,
      message: "Overdue books fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Overdue books fetch failed",
    });
  }
};

// ── My Borrowed Books ──────────────────────────────────
const myBooks = async (req, res) => {
  try {
    const { userId } = req.params;

    const books = await IssuedBook.find({
      userId: userId,
      isReturn: false,
    }).populate("bookId");

    return res.status(200).json({
      success: true,
      data: books,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ── Collect Fine ───────────────────────────────────────
const collectFine = async (req, res) => {
  try {
    const { id } = req.params;

    const issueRecord = await IssuedBook.findById(id);

    if (!issueRecord) {
      return res.status(404).json({
        success: false,
        message: "Issue record not found",
      });
    }

    if (issueRecord.finePaid) {
      return res.status(400).json({
        success: false,
        message: "Fine already paid",
      });
    }

    const today = new Date();
    const dueDate = new Date(issueRecord.dueDate);
    const diffInMs = today - dueDate;
    const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

    let fineAmount = 0;
    if (diffInDays > 0) {
      fineAmount = Math.ceil(diffInDays) * 10;
    }

    const updated = await IssuedBook.findByIdAndUpdate(
      id,
      {
        fineAmount: fineAmount,
        finePaid: true,
        finePaidDate: new Date(),
      },
      { new: true }
    )
      .populate("userId", "name email")
      .populate("bookId", "title author");

    return res.status(200).json({
      success: true,
      data: updated,
      message: `Fine ₹${fineAmount} collected successfully!`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Fine collection failed",
    });
  }
};

// ── Fine History ───────────────────────────────────────
const getFineHistory = async (req, res) => {
  try {
    const paidFines = await IssuedBook.find({ finePaid: true })
      .populate("userId", "name email")
      .populate("bookId", "title author")
      .sort({ finePaidDate: -1 });

    const totalCollected = paidFines.reduce(
      (sum, item) => sum + item.fineAmount,
      0
    );

    return res.status(200).json({
      success: true,
      data: paidFines,
      totalCollected,
      count: paidFines.length,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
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
};