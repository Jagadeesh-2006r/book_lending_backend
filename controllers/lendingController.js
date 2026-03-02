const Lending = require("../models/Lending");
const Book = require("../models/Book");

exports.createLending = async (req, res) => {
  try {
    const { bookId, dueAt } = req.body;

    const book = await Book.findById(bookId);
    if (!book || book.copiesAvailable <= 0) {
      return res.status(400).json({ message: "Book not available" });
    }

    const lending = await Lending.create({
      user: req.user._id,
      book: bookId,
      dueAt
    });

    book.copiesAvailable -= 1;
    await book.save();

    res.status(201).json(lending);
  } catch {
    res.status(400).json({ message: "Could not create lending" });
  }
};

exports.returnLending = async (req, res) => {
  try {
    const lending = await Lending.findById(req.params.id).populate("book");
    if (!lending) {
      return res.status(404).json({ message: "Lending not found" });
    }

    if (lending.returnedAt) {
      return res.status(400).json({ message: "Already returned" });
    }

    lending.returnedAt = new Date();
    lending.status = "returned";
    lending.fineAmount = 0; // add logic if needed
    await lending.save();

    lending.book.copiesAvailable += 1;
    await lending.book.save();

    res.json(lending);
  } catch {
    res.status(400).json({ message: "Return failed" });
  }
};

exports.getMyLendings = async (req, res) => {
  try {
    const lendings = await Lending.find({ user: req.user._id })
      .populate("book")
      .sort({ createdAt: -1 });
    res.json(lendings);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllLendings = async (req, res) => {
  try {
    const lendings = await Lending.find()
      .populate("book")
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(lendings);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
